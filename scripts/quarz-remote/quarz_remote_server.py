#!/usr/bin/env python3
"""
QUARZ REMOTE v1.0 — Servidor Puente Wi-Fi para PC (Windows) & Android TV (ADB)
Cero dependencias externas: usa librería estándar de Python + Windows user32.dll.
Puerto WebSocket por defecto: 8765
"""

import asyncio
import base64
import ctypes
import hashlib
import json
import os
import socket
import struct
import subprocess
import sys

PORT = int(os.environ.get("QUARZ_REMOTE_PORT", "8765"))
TV_IP = os.environ.get("QUARZ_TV_IP", "")

# ---------------------------------------------------------------------------
# Windows Native Input (user32.dll — Zero external dependencies)
# ---------------------------------------------------------------------------
IS_WINDOWS = sys.platform == "win32"

if IS_WINDOWS:
    user32 = ctypes.windll.user32

    MOUSEEVENTF_MOVE = 0x0001
    MOUSEEVENTF_LEFTDOWN = 0x0002
    MOUSEEVENTF_LEFTUP = 0x0004
    MOUSEEVENTF_RIGHTDOWN = 0x0008
    MOUSEEVENTF_RIGHTUP = 0x0010
    MOUSEEVENTF_MIDDLEDOWN = 0x0020
    MOUSEEVENTF_MIDDLEUP = 0x0040
    MOUSEEVENTF_WHEEL = 0x0800
    KEYEVENTF_KEYUP = 0x0002
    KEYEVENTF_UNICODE = 0x0004

    VK_MAP = {
        "Enter": 0x0D,
        "Backspace": 0x08,
        "Tab": 0x09,
        "Escape": 0x1B,
        "Space": 0x20,
        "ArrowLeft": 0x25,
        "ArrowUp": 0x26,
        "ArrowRight": 0x27,
        "ArrowDown": 0x28,
        "Delete": 0x2E,
        "Home": 0x24,
        "End": 0x23,
        "PageUp": 0x21,
        "PageDown": 0x22,
        "VolumeMute": 0xAD,
        "VolumeDown": 0xAE,
        "VolumeUp": 0xAF,
        "MediaNext": 0xB0,
        "MediaPrev": 0xB1,
        "MediaPlayPause": 0xB3,
        "Win": 0x5B,
        "Alt": 0x12,
        "Control": 0x11,
        "Shift": 0x10,
        "F2": 0x71,
        "F4": 0x73,
        "F11": 0x7A,
        "F12": 0x7B,
    }

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [
            ("wVk", ctypes.c_ushort),
            ("wScan", ctypes.c_ushort),
            ("dwFlags", ctypes.c_ulong),
            ("time", ctypes.c_ulong),
            ("dwExtraInfo", ctypes.POINTER(ctypes.c_ulong)),
        ]

    class INPUT_UNION(ctypes.Union):
        _fields_ = [("ki", KEYBDINPUT)]

    class INPUT(ctypes.Structure):
        _fields_ = [("type", ctypes.c_ulong), ("union", INPUT_UNION)]

    def pc_move(dx: int, dy: int):
        user32.mouse_event(MOUSEEVENTF_MOVE, int(dx), int(dy), 0, 0)

    def pc_click(button: str = "left", double: bool = False):
        down = MOUSEEVENTF_LEFTDOWN if button == "left" else MOUSEEVENTF_RIGHTDOWN
        up = MOUSEEVENTF_LEFTUP if button == "left" else MOUSEEVENTF_RIGHTUP
        count = 2 if double else 1
        for _ in range(count):
            user32.mouse_event(down, 0, 0, 0, 0)
            user32.mouse_event(up, 0, 0, 0, 0)

    def pc_mouse_down(button: str = "left"):
        flag = MOUSEEVENTF_LEFTDOWN if button == "left" else MOUSEEVENTF_RIGHTDOWN
        user32.mouse_event(flag, 0, 0, 0, 0)

    def pc_mouse_up(button: str = "left"):
        flag = MOUSEEVENTF_LEFTUP if button == "left" else MOUSEEVENTF_RIGHTUP
        user32.mouse_event(flag, 0, 0, 0, 0)

    def pc_scroll(dy: int):
        # Windows wheel delta: 120 per notch
        user32.mouse_event(MOUSEEVENTF_WHEEL, 0, 0, int(dy), 0)

    def pc_key(key_name: str):
        vk = VK_MAP.get(key_name)
        if vk:
            user32.keybd_event(vk, 0, 0, 0)
            user32.keybd_event(vk, 0, KEYEVENTF_KEYUP, 0)

    def pc_combo(keys: list):
        vks = [VK_MAP[k] for k in keys if k in VK_MAP]
        for vk in vks:
            user32.keybd_event(vk, 0, 0, 0)
        for vk in reversed(vks):
            user32.keybd_event(vk, 0, KEYEVENTF_KEYUP, 0)

    def pc_type_text(text: str):
        extra = ctypes.c_ulong(0)
        for ch in text:
            code = ord(ch)
            inp_down = INPUT(1, INPUT_UNION(ki=KEYBDINPUT(0, code, KEYEVENTF_UNICODE, 0, ctypes.pointer(extra))))
            inp_up = INPUT(1, INPUT_UNION(ki=KEYBDINPUT(0, code, KEYEVENTF_UNICODE | KEYEVENTF_KEYUP, 0, ctypes.pointer(extra))))
            user32.SendInput(1, ctypes.byref(inp_down), ctypes.sizeof(INPUT))
            user32.SendInput(1, ctypes.byref(inp_up), ctypes.sizeof(INPUT))
else:
    def pc_move(dx, dy): pass
    def pc_click(button="left", double=False): pass
    def pc_mouse_down(button="left"): pass
    def pc_mouse_up(button="left"): pass
    def pc_scroll(dy): pass
    def pc_key(key_name): pass
    def pc_combo(keys): pass
    def pc_type_text(text): pass


# ---------------------------------------------------------------------------
# Android TV Bridge via ADB over Wi-Fi
# ---------------------------------------------------------------------------
TV_KEYEVENTS = {
    "up": "19",
    "down": "20",
    "left": "21",
    "right": "22",
    "ok": "23",
    "back": "4",
    "home": "3",
    "vol_up": "24",
    "vol_down": "25",
    "mute": "164",
    "play_pause": "85",
    "power": "26",
    "menu": "82",
}

current_tv_ip = TV_IP


def run_adb(args: list) -> tuple[bool, str]:
    try:
        res = subprocess.run(
            ["adb"] + args,
            capture_output=True,
            text=True,
            timeout=4,
            creationflags=subprocess.CREATE_NO_WINDOW if IS_WINDOWS else 0,
        )
        out = (res.stdout + " " + res.stderr).strip()
        return res.returncode == 0, out
    except FileNotFoundError:
        return False, "ADB no está instalado en esta PC (instala Android Platform Tools para controlar la TV)."
    except Exception as exc:
        return False, str(exc)


def tv_connect(ip: str) -> tuple[bool, str]:
    global current_tv_ip
    target = ip.strip()
    if ":" not in target:
        target = f"{target}:5555"
    current_tv_ip = target
    return run_adb(["connect", target])


def tv_key(action: str) -> tuple[bool, str]:
    code = TV_KEYEVENTS.get(action)
    if not code:
        return False, f"Tecla TV desconocida: {action}"
    args = ["-s", current_tv_ip, "shell", "input", "keyevent", code] if current_tv_ip else ["shell", "input", "keyevent", code]
    return run_adb(args)


def tv_text(text: str) -> tuple[bool, str]:
    safe = text.replace(" ", "%s").replace("'", "").replace('"', "")
    args = ["-s", current_tv_ip, "shell", "input", "text", safe] if current_tv_ip else ["shell", "input", "text", safe]
    return run_adb(args)


# ---------------------------------------------------------------------------
# Minimal RFC 6455 WebSocket Server (Pure Python asyncio)
# ---------------------------------------------------------------------------
WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"


async def ws_send(writer: asyncio.StreamWriter, message: str):
    payload = message.encode("utf-8")
    length = len(payload)
    header = bytearray([0x81])
    if length < 126:
        header.append(length)
    elif length < 65536:
        header.append(126)
        header.extend(struct.pack("!H", length))
    else:
        header.append(127)
        header.extend(struct.pack("!Q", length))
    writer.write(bytes(header) + payload)
    await writer.drain()


async def ws_recv(reader: asyncio.StreamReader):
    header = await reader.readexactly(2)
    b1, b2 = header[0], header[1]
    opcode = b1 & 0x0F
    if opcode == 0x8:  # Close
        return None
    masked = (b2 & 0x80) != 0
    length = b2 & 0x7F
    if length == 126:
        length = struct.unpack("!H", await reader.readexactly(2))[0]
    elif length == 127:
        length = struct.unpack("!Q", await reader.readexactly(8))[0]
    mask_key = await reader.readexactly(4) if masked else b""
    data = await reader.readexactly(length)
    if masked:
        data = bytes(b ^ mask_key[i % 4] for i, b in enumerate(data))
    if opcode == 0x9:  # Ping
        return "__PING__"
    return data.decode("utf-8", errors="ignore")


LOCAL_UI_HTML = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<title>QUARZ REMOTE</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;width:100vw;height:100dvh;overflow:hidden;background:radial-gradient(circle at 18% 12%,#fff 0%,#f4f6f9 55%,#e9edf3 100%);color:#0f172a;font-family:system-ui,-apple-system,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none}
.app{display:flex;flex-direction:column;width:100%;height:100dvh}
.bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:rgba(255,255,255,.9);border-bottom:1px solid rgba(184,156,80,.38);min-height:46px}
.grp{display:flex;align-items:center;gap:6px}
.brand{font-weight:800;letter-spacing:.1em;font-size:.9rem;color:#0f172a}
.pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#f8fafc;border:1px solid rgba(15,23,42,.12);font-family:monospace;font-size:.72rem}
.dot{width:8px;height:8px;border-radius:50%;background:#ef4444}
.dot.ok{background:#16a34a;box-shadow:0 0 8px rgba(22,163,74,.65)}
.tabs{display:inline-flex;background:#eef2f6;border:1px solid rgba(184,156,80,.4);border-radius:9px;padding:2px;gap:2px}
.tab{padding:5px 12px;border-radius:7px;border:none;background:transparent;color:#475569;font-weight:700;font-size:.78rem;cursor:pointer}
.tab.active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff}
.btn{padding:6px 10px;border-radius:8px;border:1px solid rgba(15,23,42,.14);background:#fff;color:#0f172a;font-family:monospace;font-size:.72rem;font-weight:600;cursor:pointer}
.btn.gold{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50}
.split{flex:1;display:grid;grid-template-columns:2.05fr 1fr;gap:10px;padding:10px;min-height:0}
.kbd{display:flex;flex-direction:column;gap:6px;padding:10px;background:rgba(255,255,255,.85);border:1px solid rgba(184,156,80,.38);border-radius:16px;min-height:0}
.macros{display:flex;gap:5px}
.mbtn{flex:1;padding:6px 4px;border-radius:8px;border:1px solid rgba(15,23,42,.1);background:#f8fafc;color:#334155;font-family:monospace;font-size:.68rem;font-weight:700}
.mbtn:active{background:#d4af37;color:#fff}
.rows{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0}
.row{flex:1;display:flex;gap:5px;min-height:0}
.k{flex:1;display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid rgba(15,23,42,.12);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-size:.98rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.14);padding:0;min-width:0}
.k.wide{flex:1.5;font-family:monospace;font-size:.76rem;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#334155}
.k.space{flex:3.4;font-family:monospace;font-size:.7rem;letter-spacing:.12em;color:#64748b}
.k.win{flex:1.15;font-family:monospace;font-size:.7rem;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);border-color:rgba(184,156,80,.42)}
.k.fn{flex:.95;font-family:monospace;font-size:.7rem;background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.5);color:#8a6d1f}
.k.enter{flex:1.75;background:linear-gradient(135deg,rgba(184,156,80,.24),rgba(212,175,55,.3));border-color:rgba(184,156,80,.65)}
.k.on,.k:active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50;transform:translateY(1px)}
.right{display:flex;flex-direction:column;gap:8px;min-height:0}
.numpad{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:6px;padding:8px;background:rgba(255,255,255,.85);border:1px solid rgba(184,156,80,.38);border-radius:16px;flex:.92;min-height:0}
.nk{display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid rgba(15,23,42,.12);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-size:1.1rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.14)}
.nk.s{background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.45);color:#8a6d1f}
.nk:active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;transform:translateY(1px)}
.pad{flex:1.15;background:radial-gradient(circle at 50% 35%,#fff 0%,#f1f5f9 65%,#e2e8f0 100%);border:1.5px solid rgba(184,156,80,.55);border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;box-shadow:inset 0 2px 16px rgba(15,23,42,.06)}
.hint{pointer-events:none;text-align:center;opacity:.55;padding:10px}
.hint b{display:block;letter-spacing:.14em;color:#9a7d2e;margin-bottom:4px}
.hint small{color:#475569;font-size:.72rem}
.clicks{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cbtn{padding:14px 8px;border-radius:12px;border:1px solid rgba(184,156,80,.45);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-family:monospace;font-size:.76rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.12)}
.cbtn:active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff}
.tv{flex:1;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(255,255,255,.88);border:1.5px solid rgba(184,156,80,.45);border-radius:18px;padding:12px}
.dpad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,64px);gap:8px}
.dbtn{border-radius:14px;border:1px solid rgba(184,156,80,.45);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);font-size:1.1rem;font-weight:700;color:#0f172a}
.dbtn.ok{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;font-size:.95rem}
.tvbar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
</style>
</head>
<body>
<div class="app">
  <div class="bar">
    <div class="grp">
      <span class="brand">QUARZ REMOTE</span>
      <span class="pill"><span id="dot" class="dot"></span><span id="st">Conectando...</span></span>
    </div>
    <div class="grp">
      <div class="tabs">
        <button class="tab active" id="t-pc">💻 PC</button>
        <button class="tab" id="t-tv">📺 TV</button>
      </div>
      <button class="btn" id="fs">⛶</button>
    </div>
  </div>
  <div class="split">
    <div class="kbd">
      <div class="macros">
        <button class="mbtn" data-combo="Alt,Tab">Alt+Tab</button>
        <button class="mbtn" data-pk="VolumeDown">🔉</button>
        <button class="mbtn" data-pk="VolumeMute">🔇</button>
        <button class="mbtn" data-pk="VolumeUp">🔊</button>
        <button class="mbtn" data-pk="MediaPlayPause">⏯</button>
        <button class="mbtn" data-pk="ArrowLeft">◀</button>
        <button class="mbtn" data-pk="ArrowUp">▲</button>
        <button class="mbtn" data-pk="ArrowDown">▼</button>
        <button class="mbtn" data-pk="ArrowRight">▶</button>
      </div>
      <div class="rows" id="rows"></div>
    </div>
    <div class="right">
      <div id="pc-r" style="display:flex;flex-direction:column;gap:8px;flex:1;min-height:0">
        <div class="numpad">
          <button class="nk" data-nc="1">1</button><button class="nk" data-nc="2">2</button><button class="nk" data-nc="3">3</button>
          <button class="nk" data-nc="4">4</button><button class="nk" data-nc="5">5</button><button class="nk" data-nc="6">6</button>
          <button class="nk" data-nc="7">7</button><button class="nk" data-nc="8">8</button><button class="nk" data-nc="9">9</button>
          <button class="nk s" data-nc="#">#</button><button class="nk" data-nc="0">0</button><button class="nk s" data-nc="*">*</button>
        </div>
        <div class="pad" id="pad"><div class="hint"><b>QUARZ TRACKPAD</b><small>1 dedo: mover / tap clic izq • 2 dedos: scroll / clic der</small></div></div>
        <div class="clicks">
          <button class="cbtn" id="lc">CLIC IZQ</button>
          <button class="cbtn" id="rc">CLIC DER</button>
        </div>
      </div>
      <div class="tv" id="tv-r">
        <div class="dpad">
          <div></div><button class="dbtn" data-tk="up">▲</button><div></div>
          <button class="dbtn" data-tk="left">◀</button><button class="dbtn ok" data-tk="ok">OK</button><button class="dbtn" data-tk="right">▶</button>
          <div></div><button class="dbtn" data-tk="down">▼</button><div></div>
        </div>
        <div class="tvbar">
          <button class="btn" data-tk="back">↩ Atrás</button>
          <button class="btn" data-tk="home">🏠 Home</button>
          <button class="btn" data-tk="vol_down">🔉</button>
          <button class="btn" data-tk="vol_up">🔊</button>
          <button class="btn" data-tk="mute">🔇</button>
          <button class="btn" data-tk="play_pause">⏯</button>
          <button class="btn" data-tk="power">⏻</button>
        </div>
      </div>
    </div>
  </div>
</div>
<script>
let ws, wsOk=false, httpOk=false, mode='pc', shift=false, sym=false, sens=1.8;
const R1=[['q','w','e','r','t','y','u','i','o','p','BS'],['a','s','d','f','g','h','j','k','l','ñ','ENT'],['SH','z','x','c','v','b','n','m',',','.','SYM'],['ESC','CTRL','WIN','ALT','SP','F2','F4','F11','F12']];
const R2=[['!','@','#','$','%','^','&','*','(',')','BS'],['-','_','=','+','[',']','{','}','/','\\\\','ENT'],['SH',':',';','"',"'",'<','>','?','¿','¡','SYM'],['ESC','CTRL','WIN','ALT','SP','F2','F4','F11','F12']];
const WM={ESC:'Escape',CTRL:'Control',WIN:'Win',ALT:'Alt',F2:'F2',F4:'F4',F11:'F11',F12:'F12'};
function updateUi(){
  const dot=document.getElementById('dot'), st=document.getElementById('st');
  if(wsOk){dot.classList.add('ok');st.textContent='Conectado (WS)';}
  else if(httpOk){dot.classList.add('ok');st.textContent='Conectado (Wi-Fi)';}
  else{dot.classList.remove('ok');st.textContent='Reconectando...';}
}
let moveDx=0, moveDy=0, moveTimer=null;
function sendHttp(o){fetch('/cmd',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).catch(()=>{});}
function send(o){
  if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return;}
  if(o.action==='move'){
    moveDx+=o.dx; moveDy+=o.dy;
    if(!moveTimer){moveTimer=setTimeout(()=>{const d={target:'pc',action:'move',dx:moveDx,dy:moveDy};moveDx=0;moveDy=0;moveTimer=null;sendHttp(d);},28);}
  } else {
    sendHttp(o);
  }
}
function checkPing(){fetch('/ping').then(r=>{if(r.ok){httpOk=true;updateUi();}}).catch(()=>{httpOk=false;updateUi();});}
checkPing(); setInterval(checkPing,5000);
function connect(){
  try{
    ws=new WebSocket('ws://'+location.host+'/ws');
    ws.onopen=()=>{wsOk=true;updateUi();};
    ws.onerror=()=>{wsOk=false;updateUi();};
    ws.onclose=()=>{wsOk=false;updateUi();setTimeout(connect,2500);};
  }catch(_){wsOk=false;updateUi();}
}
connect();
function drawKbd(){
  const r=sym?R2:R1;
  const el=document.getElementById('rows');
  el.innerHTML=r.map(row=>'<div class="row">'+row.map(k=>{
    if(k==='SH')return `<button class="k wide ${shift?'on':''}" data-s="SH">⇧</button>`;
    if(k==='BS')return `<button class="k wide" data-s="BS">⌫</button>`;
    if(k==='SYM')return `<button class="k wide ${sym?'on':''}" data-s="SYM">${sym?'ABC':'123'}</button>`;
    if(k==='SP')return `<button class="k space" data-s="SP">ESPACIO</button>`;
    if(k==='ENT')return `<button class="k enter" data-s="ENT">↵</button>`;
    if(k==='TAB')return `<button class="k wide" data-s="TAB">⇥</button>`;
    if(k==='ESC'||k==='CTRL'||k==='WIN'||k==='ALT')return `<button class="k win" data-s="${k}">${k==='WIN'?'⊞ Win':k}</button>`;
    if(k==='F2'||k==='F4'||k==='F11'||k==='F12')return `<button class="k fn" data-s="${k}">${k}</button>`;
    const d=(!sym&&shift)?k.toUpperCase():k;
    return `<button class="k" data-c="${d.replace(/"/g,'&quot;')}">${d}</button>`;
  }).join('')+'</div>').join('');
  el.querySelectorAll('.k').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();
    const s=b.dataset.s, c=b.dataset.c;
    if(s==='SH'){shift=!shift;drawKbd();return}
    if(s==='SYM'){sym=!sym;drawKbd();return}
    if(s==='BS'){send({target:'pc',action:'key',key:'Backspace'});return}
    if(s==='ENT'){send(mode==='tv'?{target:'tv',action:'key',key:'ok'}:{target:'pc',action:'key',key:'Enter'});return}
    if(s==='SP'){send(mode==='tv'?{target:'tv',action:'text',text:' '}:{target:'pc',action:'key',key:'Space'});return}
    if(s==='TAB'){send({target:'pc',action:'key',key:'Tab'});return}
    if(s&&WM[s]){send({target:'pc',action:'key',key:WM[s]});return}
    if(c){send({target:mode,action:'text',text:c});if(shift&&!sym){shift=false;drawKbd()}}
  }));
}
drawKbd();
document.getElementById('t-pc').onclick=()=>{mode='pc';document.getElementById('t-pc').classList.add('active');document.getElementById('t-tv').classList.remove('active');document.getElementById('pc-r').style.display='flex';document.getElementById('tv-r').style.display='none'};
document.getElementById('t-tv').onclick=()=>{mode='tv';document.getElementById('t-tv').classList.add('active');document.getElementById('t-pc').classList.remove('active');document.getElementById('pc-r').style.display='none';document.getElementById('tv-r').style.display='flex'};
document.getElementById('fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})};
document.body.addEventListener('pointerdown',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})},{once:true});
document.querySelectorAll('[data-nc]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();send({target:mode,action:'text',text:b.dataset.nc})}));
document.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();send({target:'pc',action:'key',key:b.dataset.pk})}));
document.querySelectorAll('[data-combo]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();send({target:'pc',action:'combo',keys:b.dataset.combo.split(',')})}));
document.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();send({target:'tv',action:'key',key:b.dataset.tk})}));
document.getElementById('lc').addEventListener('pointerdown',e=>{e.preventDefault();send({target:'pc',action:'click',button:'left'})});
document.getElementById('rc').addEventListener('pointerdown',e=>{e.preventDefault();send({target:'pc',action:'click',button:'right'})});
const pad=document.getElementById('pad');
let lx=0,ly=0,st=0,mv=false,mt=0,lt=0;
pad.addEventListener('touchstart',e=>{e.preventDefault();st=Date.now();mv=false;mt=Math.max(mt,e.touches.length);lx=e.touches[0].clientX;ly=e.touches[0].clientY},{passive:false});
pad.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0],dx=t.clientX-lx,dy=t.clientY-ly;lx=t.clientX;ly=t.clientY;if(Math.abs(dx)>1.5||Math.abs(dy)>1.5)mv=true;if(e.touches.length===1)send({target:'pc',action:'move',dx:Math.round(dx*sens),dy:Math.round(dy*sens)});else send({target:'pc',action:'scroll',dy:Math.round(-dy*4)})},{passive:false});
pad.addEventListener('touchend',e=>{e.preventDefault();if(e.touches.length===0){if(!mv&&Date.now()-st<240){if(mt>=2)send({target:'pc',action:'click',button:'right'});else{const n=Date.now(),d=n-lt<280;lt=n;send({target:'pc',action:'click',button:'left',double:d})}}mt=0}},{passive:false});
</script>
</body>
</html>"""


def dispatch_command(msg: dict):
    target = msg.get("target", "pc")
    action = msg.get("action", "")
    if target == "pc":
        if action == "move":
            pc_move(msg.get("dx", 0), msg.get("dy", 0))
        elif action == "click":
            pc_click(msg.get("button", "left"), msg.get("double", False))
        elif action == "down":
            pc_mouse_down(msg.get("button", "left"))
        elif action == "up":
            pc_mouse_up(msg.get("button", "left"))
        elif action == "scroll":
            pc_scroll(msg.get("dy", 0))
        elif action == "key":
            pc_key(msg.get("key", ""))
        elif action == "combo":
            pc_combo(msg.get("keys", []))
        elif action == "text":
            pc_type_text(msg.get("text", ""))
        return None
    elif target == "tv":
        if action == "connect":
            ok, out = tv_connect(msg.get("ip", ""))
            return {"type": "tv_status", "ok": ok, "message": out, "tv_ip": current_tv_ip}
        elif action == "key":
            ok, out = tv_key(msg.get("key", ""))
            if not ok:
                return {"type": "tv_error", "message": out}
        elif action == "text":
            ok, out = tv_text(msg.get("text", ""))
            if not ok:
                return {"type": "tv_error", "message": out}
    return None


async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    peer = writer.get_extra_info("peername")
    try:
        request = await reader.readuntil(b"\r\n\r\n")
        lines = request.decode("utf-8", errors="ignore").split("\r\n")
        req_line = lines[0].split(" ") if lines else ["GET", "/"]
        method = req_line[0].upper() if len(req_line) > 0 else "GET"
        path = req_line[1] if len(req_line) > 1 else "/"
        headers = {}
        for line in lines[1:]:
            if ":" in line:
                k, v = line.split(":", 1)
                headers[k.strip().lower()] = v.strip()

        ws_key = headers.get("sec-websocket-key")
        if not ws_key:
            if method == "POST" and path.startswith("/cmd"):
                cl = int(headers.get("content-length", "0") or "0")
                raw_body = await reader.readexactly(cl) if cl > 0 else b"{}"
                try:
                    msg = json.loads(raw_body.decode("utf-8", errors="ignore"))
                    dispatch_command(msg)
                except Exception:
                    pass
                body = b'{"ok":true}'
                resp = (
                    b"HTTP/1.1 200 OK\r\n"
                    b"Content-Type: application/json\r\n"
                    b"Connection: close\r\n"
                    + f"Content-Length: {len(body)}\r\n\r\n".encode()
                    + body
                )
                writer.write(resp)
                await writer.drain()
                writer.close()
                return

            if path.startswith("/ping"):
                body = b'{"ok":true}'
                resp = (
                    b"HTTP/1.1 200 OK\r\n"
                    b"Content-Type: application/json\r\n"
                    b"Cache-Control: no-store\r\n"
                    b"Connection: close\r\n"
                    + f"Content-Length: {len(body)}\r\n\r\n".encode()
                    + body
                )
                writer.write(resp)
                await writer.drain()
                writer.close()
                return

            body = LOCAL_UI_HTML.encode("utf-8")
            resp = (
                b"HTTP/1.1 200 OK\r\n"
                b"Content-Type: text/html; charset=utf-8\r\n"
                b"Cache-Control: no-store\r\n"
                b"Connection: close\r\n"
                + f"Content-Length: {len(body)}\r\n\r\n".encode()
                + body
            )
            writer.write(resp)
            await writer.drain()
            writer.close()
            return

        accept = base64.b64encode(hashlib.sha1((ws_key + WS_GUID).encode()).digest()).decode()
        handshake = (
            "HTTP/1.1 101 Switching Protocols\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
        )
        writer.write(handshake.encode())
        await writer.drain()
        print(f"[+] Tablet conectada desde {peer[0]}:{peer[1]}")
        await ws_send(writer, json.dumps({"type": "hello", "status": "connected", "tv_ip": current_tv_ip}))

        while True:
            raw = await ws_recv(reader)
            if raw is None:
                break
            if raw == "__PING__":
                continue
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue

            reply = dispatch_command(msg)
            if reply:
                await ws_send(writer, json.dumps(reply))

    except (asyncio.IncompleteReadError, ConnectionResetError, BrokenPipeError):
        pass
    except Exception as exc:
        print(f"[!] Error cliente {peer}: {exc}")
    finally:
        print(f"[-] Tablet desconectada: {peer[0] if peer else '?'}")
        try:
            writer.close()
        except Exception:
            pass


def get_local_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


async def main():
    ip = get_local_ip()
    server = await asyncio.start_server(handle_client, "0.0.0.0", PORT)
    print("=" * 56)
    print("   QUARZ REMOTE v1.0 — PUENTE PC & ANDROID TV (WI-FI)")
    print("=" * 56)
    print(f"  IP Local Wi-Fi :  {ip}")
    print(f"  Puerto         :  {PORT}")
    print(f"  Conecta desde  :  https://qzhub.web.app/#remote")
    print("=" * 56)
    print("  Esperando conexión de tu tablet... (Ctrl+C para salir)")
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[QUARZ REMOTE] Servidor detenido.")
