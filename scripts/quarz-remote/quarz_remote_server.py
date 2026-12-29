#!/usr/bin/env python3
"""
QUARZ REMOTE v2.5 — Precision Trackpad Multiventana + Teclado Pro (PC & Android TV)
- Windows x64 SendInput exacto (sizeof(INPUT)=40)
- Gestos Precision Touchpad: 1/2/3/4 dedos, scroll H/V, pinch zoom, tap-and-drag,
  Win+Tab (Multiventana), Win+D (Escritorio), Alt+Tab, Win+Ctrl+Arrows (Escritorios Virtuales),
  Win+Up/Down (Snap/Maximizar), clic central (3 dedos)
- Combos reales con Ctrl/Alt/Win + cualquier letra o tecla F (Ctrl+C, Ctrl+V, Alt+F4, etc.)
- TCP_NODELAY + Heartbeat Ping/Pong + QuickEdit anti-freeze + Wake Lock
"""

import asyncio
import base64
import ctypes
import ctypes.wintypes
import hashlib
import io
import json
import os
import socket
import struct
import subprocess
import sys
import time
import traceback
from urllib.parse import urlparse, parse_qs

try:
    from PIL import Image, ImageGrab
    HAS_PIL = True
except Exception:
    Image = None
    ImageGrab = None
    HAS_PIL = False

PORT = int(os.environ.get("QUARZ_REMOTE_PORT", "8765"))
TV_IP = os.environ.get("QUARZ_TV_IP", "")
LOG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "server.log")


def safe_log(msg: str):
    try:
        print(msg, flush=True)
    except Exception:
        pass
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(msg + "\n")
    except Exception:
        pass


# ---------------------------------------------------------------------------
# Windows Native Input (user32.dll — Exact x64/x86 SendInput structs)
# ---------------------------------------------------------------------------
IS_WINDOWS = sys.platform == "win32"

if IS_WINDOWS:
    user32 = ctypes.windll.user32
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)
    except Exception:
        try:
            user32.SetProcessDPIAware()
        except Exception:
            pass
    ULONG_PTR = ctypes.c_uint64 if ctypes.sizeof(ctypes.c_void_p) == 8 else ctypes.c_uint32

    INPUT_MOUSE = 0
    INPUT_KEYBOARD = 1

    MOUSEEVENTF_MOVE = 0x0001
    MOUSEEVENTF_LEFTDOWN = 0x0002
    MOUSEEVENTF_LEFTUP = 0x0004
    MOUSEEVENTF_RIGHTDOWN = 0x0008
    MOUSEEVENTF_RIGHTUP = 0x0010
    MOUSEEVENTF_MIDDLEDOWN = 0x0020
    MOUSEEVENTF_MIDDLEUP = 0x0040
    MOUSEEVENTF_WHEEL = 0x0800
    MOUSEEVENTF_HWHEEL = 0x01000

    KEYEVENTF_EXTENDEDKEY = 0x0001
    KEYEVENTF_KEYUP = 0x0002
    KEYEVENTF_UNICODE = 0x0004

    class MOUSEINPUT(ctypes.Structure):
        _fields_ = [
            ("dx", ctypes.c_long),
            ("dy", ctypes.c_long),
            ("mouseData", ctypes.c_ulong),
            ("dwFlags", ctypes.c_ulong),
            ("time", ctypes.c_ulong),
            ("dwExtraInfo", ULONG_PTR),
        ]

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [
            ("wVk", ctypes.c_ushort),
            ("wScan", ctypes.c_ushort),
            ("dwFlags", ctypes.c_ulong),
            ("time", ctypes.c_ulong),
            ("dwExtraInfo", ULONG_PTR),
        ]

    class HARDWAREINPUT(ctypes.Structure):
        _fields_ = [
            ("uMsg", ctypes.c_ulong),
            ("wParamL", ctypes.c_ushort),
            ("wParamH", ctypes.c_ushort),
        ]

    class INPUT_UNION(ctypes.Union):
        _fields_ = [
            ("mi", MOUSEINPUT),
            ("ki", KEYBDINPUT),
            ("hi", HARDWAREINPUT),
        ]

    class INPUT(ctypes.Structure):
        _fields_ = [
            ("type", ctypes.c_ulong),
            ("union", INPUT_UNION),
        ]

    user32.SendInput.argtypes = [ctypes.c_uint, ctypes.POINTER(INPUT), ctypes.c_int]
    user32.SendInput.restype = ctypes.c_uint
    user32.MapVirtualKeyW.argtypes = [ctypes.c_uint, ctypes.c_uint]
    user32.MapVirtualKeyW.restype = ctypes.c_uint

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
        "F1": 0x70,
        "F2": 0x71,
        "F3": 0x72,
        "F4": 0x73,
        "F5": 0x74,
        "F11": 0x7A,
        "F12": 0x7B,
        "Plus": 0xBB,
        "Minus": 0xBD,
    }

    EXTENDED_VKS = {0x25, 0x26, 0x27, 0x28, 0x2E, 0x24, 0x23, 0x21, 0x22, 0x5B}

    def _resolve_vk(key_name: str):
        if key_name in VK_MAP:
            return VK_MAP[key_name]
        if len(key_name) == 1:
            up = key_name.upper()
            if ("A" <= up <= "Z") or ("0" <= up <= "9"):
                return ord(up)
        return None

    def _send_inputs(inputs: list):
        if not inputs:
            return 0
        arr = (INPUT * len(inputs))(*inputs)
        return user32.SendInput(len(inputs), arr, ctypes.sizeof(INPUT))

    def pc_move(dx: int, dy: int):
        inp = INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(int(dx), int(dy), 0, MOUSEEVENTF_MOVE, 0, 0)))
        _send_inputs([inp])

    def _mouse_flags(button: str):
        if button == "right":
            return MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP
        if button == "middle":
            return MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP
        return MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP

    def pc_click(button: str = "left", double: bool = False, mods: list | None = None):
        down, up = _mouse_flags(button)
        mod_vks = [_resolve_vk(m) for m in (mods or [])]
        mod_vks = [vk for vk in mod_vks if vk]
        for vk in mod_vks:
            _send_inputs([_kb_input(vk, False)])
        if mod_vks:
            time.sleep(0.02)
        for _ in range(2 if double else 1):
            _send_inputs([INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, 0, down, 0, 0)))])
            if mod_vks:
                time.sleep(0.015)
            _send_inputs([INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, 0, up, 0, 0)))])
        if mod_vks:
            time.sleep(0.015)
            for vk in reversed(mod_vks):
                _send_inputs([_kb_input(vk, True)])

    def pc_mouse_down(button: str = "left"):
        down, _ = _mouse_flags(button)
        _send_inputs([INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, 0, down, 0, 0)))])

    def pc_mouse_up(button: str = "left"):
        _, up = _mouse_flags(button)
        _send_inputs([INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, 0, up, 0, 0)))])

    def pc_scroll(dy: int = 0, dx: int = 0):
        seq = []
        if dy:
            delta_y = ctypes.c_ulong(int(dy) & 0xFFFFFFFF).value
            seq.append(INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, delta_y, MOUSEEVENTF_WHEEL, 0, 0))))
        if dx:
            delta_x = ctypes.c_ulong(int(dx) & 0xFFFFFFFF).value
            seq.append(INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, delta_x, MOUSEEVENTF_HWHEEL, 0, 0))))
        _send_inputs(seq)

    def _kb_input(vk: int, key_up: bool = False):
        scan = user32.MapVirtualKeyW(vk, 0)
        flags = (KEYEVENTF_EXTENDEDKEY if vk in EXTENDED_VKS else 0) | (KEYEVENTF_KEYUP if key_up else 0)
        return INPUT(type=INPUT_KEYBOARD, union=INPUT_UNION(ki=KEYBDINPUT(vk, scan, flags, 0, 0)))

    def pc_zoom(delta: int):
        if not delta:
            return
        d = ctypes.c_ulong(int(delta) & 0xFFFFFFFF).value
        vk_ctrl = VK_MAP["Control"]
        _send_inputs([_kb_input(vk_ctrl, False)])
        time.sleep(0.01)
        _send_inputs([INPUT(type=INPUT_MOUSE, union=INPUT_UNION(mi=MOUSEINPUT(0, 0, d, MOUSEEVENTF_WHEEL, 0, 0)))])
        time.sleep(0.01)
        _send_inputs([_kb_input(vk_ctrl, True)])

    def pc_key(key_name: str):
        vk = _resolve_vk(key_name)
        if not vk:
            return
        _send_inputs([_kb_input(vk, False), _kb_input(vk, True)])

    def pc_combo(keys: list):
        vks = [_resolve_vk(k) for k in keys]
        vks = [vk for vk in vks if vk]
        if not vks:
            return
        # Press modifiers first, pause briefly so Windows registers modifier state,
        # then press & release target key, then release modifiers.
        mods = vks[:-1]
        target = vks[-1]
        for vk in mods:
            _send_inputs([_kb_input(vk, False)])
        if mods:
            time.sleep(0.015)
        _send_inputs([_kb_input(target, False)])
        time.sleep(0.015)
        _send_inputs([_kb_input(target, True)])
        if mods:
            time.sleep(0.01)
            for vk in reversed(mods):
                _send_inputs([_kb_input(vk, True)])

    def pc_type_text(text: str):
        if not text:
            return
        seq = []
        # Encode as UTF-16LE code units so emojis (surrogate pairs) work 100% natively in Windows SendInput
        raw = text.encode("utf-16-le")
        units = struct.unpack(f"<{len(raw) // 2}H", raw)
        for code in units:
            seq.append(INPUT(type=INPUT_KEYBOARD, union=INPUT_UNION(ki=KEYBDINPUT(0, code, KEYEVENTF_UNICODE, 0, 0))))
            seq.append(INPUT(type=INPUT_KEYBOARD, union=INPUT_UNION(ki=KEYBDINPUT(0, code, KEYEVENTF_UNICODE | KEYEVENTF_KEYUP, 0, 0))))
        _send_inputs(seq)

    def get_cursor_info() -> dict:
        pt = ctypes.wintypes.POINT()
        user32.GetCursorPos(ctypes.byref(pt))
        sw = max(1, int(user32.GetSystemMetrics(0)))
        sh = max(1, int(user32.GetSystemMetrics(1)))
        nx = max(0.0, min(1.0, pt.x / float(sw)))
        ny = max(0.0, min(1.0, pt.y / float(sh)))
        return {"x": int(pt.x), "y": int(pt.y), "w": sw, "h": sh, "nx": round(nx, 4), "ny": round(ny, 4)}

    def get_mouse_buttons_mask() -> int:
        mask = 0
        if user32.GetAsyncKeyState(0x01) & 0x8000:
            mask |= 1
        if user32.GetAsyncKeyState(0x02) & 0x8000:
            mask |= 2
        if user32.GetAsyncKeyState(0x04) & 0x8000:
            mask |= 4
        return mask
else:
    def pc_move(dx, dy): pass
    def pc_click(button="left", double=False): pass
    def pc_mouse_down(button="left"): pass
    def pc_mouse_up(button="left"): pass
    def pc_scroll(dy=0, dx=0): pass
    def pc_zoom(delta): pass
    def pc_key(key_name): pass
    def pc_combo(keys): pass
    def pc_type_text(text): pass
    def get_cursor_info() -> dict:
        return {"x": 0, "y": 0, "w": 1920, "h": 1080, "nx": 0.5, "ny": 0.5}
    def get_mouse_buttons_mask() -> int:
        return 0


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
        return False, "ADB no está instalado en esta PC."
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


def dispatch_command(msg: dict):
    target = msg.get("target", "pc")
    action = msg.get("action", "")
    if action == "ping":
        return {"type": "pong", "ts": msg.get("ts", 0)}

    if target == "pc":
        if action == "move":
            pc_move(msg.get("dx", 0), msg.get("dy", 0))
        elif action == "click":
            pc_click(msg.get("button", "left"), msg.get("double", False), msg.get("mods"))
        elif action == "down":
            pc_mouse_down(msg.get("button", "left"))
        elif action == "up":
            pc_mouse_up(msg.get("button", "left"))
        elif action == "scroll":
            pc_scroll(msg.get("dy", 0), msg.get("dx", 0))
        elif action == "zoom":
            pc_zoom(msg.get("delta", 0))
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


# ---------------------------------------------------------------------------
# Robust RFC 6455 WebSocket Server (TCP_NODELAY + Ping/Pong + Timeout)
# ---------------------------------------------------------------------------
WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"


async def ws_send_frame(writer: asyncio.StreamWriter, opcode: int, payload: bytes):
    length = len(payload)
    header = bytearray([0x80 | opcode])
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


async def ws_send(writer: asyncio.StreamWriter, message: str):
    await ws_send_frame(writer, 0x1, message.encode("utf-8"))


async def ws_recv(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    while True:
        header = await asyncio.wait_for(reader.readexactly(2), timeout=15.0)
        b1, b2 = header[0], header[1]
        opcode = b1 & 0x0F
        masked = (b2 & 0x80) != 0
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack("!H", await asyncio.wait_for(reader.readexactly(2), timeout=5.0))[0]
        elif length == 127:
            length = struct.unpack("!Q", await asyncio.wait_for(reader.readexactly(8), timeout=5.0))[0]
        mask_key = await asyncio.wait_for(reader.readexactly(4), timeout=5.0) if masked else b""
        data = await asyncio.wait_for(reader.readexactly(length), timeout=5.0) if length > 0 else b""
        if masked and length > 0:
            data = bytes(b ^ mask_key[i % 4] for i, b in enumerate(data))

        if opcode == 0x8:
            return None
        if opcode == 0x9:
            await ws_send_frame(writer, 0xA, data)
            continue
        if opcode == 0xA:
            continue
        if opcode in (0x1, 0x2, 0x0):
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
html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none;background:radial-gradient(circle at 18% 12%,#fff 0%,#f4f6f9 55%,#e9edf3 100%);color:#0f172a;font-family:system-ui,-apple-system,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none}
.app{position:fixed;inset:0;display:flex;flex-direction:column;width:100%;height:100%;overscroll-behavior:none;padding-bottom:env(safe-area-inset-bottom,0px)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(255,255,255,.92);border-bottom:1px solid rgba(184,156,80,.38);min-height:44px}
.grp{display:flex;align-items:center;gap:6px}
.brand{font-weight:800;letter-spacing:.1em;font-size:.88rem;color:#0f172a}
.pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#f8fafc;border:1px solid rgba(15,23,42,.12);font-family:monospace;font-size:.72rem;cursor:pointer}
.dot{width:8px;height:8px;border-radius:50%;background:#ef4444}
.dot.ok{background:#16a34a;box-shadow:0 0 8px rgba(22,163,74,.65)}
.tabs{display:inline-flex;background:#eef2f6;border:1px solid rgba(184,156,80,.4);border-radius:9px;padding:2px;gap:2px}
.tab{padding:4px 11px;border-radius:7px;border:none;background:transparent;color:#475569;font-weight:700;font-size:.76rem;cursor:pointer}
.tab.active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff}
.btn{padding:5px 9px;border-radius:8px;border:1px solid rgba(15,23,42,.14);background:#fff;color:#0f172a;font-family:monospace;font-size:.72rem;font-weight:600;cursor:pointer}
.btn.gold{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50}
.split{position:relative;flex:1;display:flex;flex-direction:row;gap:0;padding:10px;min-height:0}
.kbd{position:relative;display:flex;flex-direction:column;gap:6px;padding:10px;background:rgba(255,255,255,.85);border:1px solid rgba(184,156,80,.38);border-radius:16px;min-height:0;min-width:0;overflow:hidden}
.kbd.collapsed{display:none}
.rows{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0}
.row{flex:1;display:flex;gap:5px;min-height:0}
.k{flex:1;display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid rgba(15,23,42,.12);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-size:1.05rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.14);padding:0;min-width:0;touch-action:none}
.k.wide{flex:1.5;font-family:monospace;font-size:.78rem;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#334155}
.k-bs-wrap{position:relative;flex:1.5;display:flex;min-width:0}
.k-bs-wrap .k{flex:1}
.k-f12-wrap{position:relative;flex:.95;display:flex;min-width:0}
.k-f12-wrap .k{flex:1}
.k-mic-corner,.k-emoji-corner{position:absolute;width:24px;height:24px;border-radius:50%;border:1px solid rgba(184,156,80,.65);background:rgba(255,255,255,.94);color:#8a6d1f;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;z-index:6;box-shadow:0 1px 4px rgba(15,23,42,.15);touch-action:manipulation}
.k-mic-corner{top:3px;right:3px}
.k-emoji-corner{bottom:3px;right:3px}
.k-emoji-corner.on{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50}
.emoji-pop{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:min(90vw,540px);max-height:70vh;background:rgba(255,255,255,.98);backdrop-filter:blur(16px);border:1.5px solid rgba(184,156,80,.72);border-radius:18px;padding:12px;box-shadow:0 20px 54px rgba(15,23,42,.28);display:none;flex-direction:column;gap:10px;z-index:80}
.emoji-pop.open{display:flex}
.emoji-hdr{display:flex;align-items:center;justify-content:space-between;font-family:monospace;font-size:.76rem;font-weight:700;color:#8a6d1f;flex-shrink:0}
.emoji-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-right:2px;flex:1;min-height:0}
.em-btn{border:1px solid rgba(15,23,42,.08);background:#f8fafc;border-radius:10px;font-size:1.35rem;padding:8px 0;cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:pan-y}
.em-btn:active{background:linear-gradient(135deg,#b89c50,#d4af37);transform:scale(.92)}
.k-mic-corner.rec{background:#ef4444;color:#fff;border-color:#dc2626;animation:micPulse 1s infinite}
@keyframes micPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55)}50%{box-shadow:0 0 0 6px rgba(239,68,68,0)}}
.dict-paste{display:none;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;border:1px solid rgba(184,156,80,.6);background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);color:#8a6d1f;font-family:monospace;font-size:.7rem;font-weight:700;cursor:pointer;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dict-paste.show{display:inline-flex}
.k.space{flex:3.4;font-family:monospace;font-size:.72rem;letter-spacing:.12em;color:#64748b}
.k.win{flex:1.15;font-family:monospace;font-size:.72rem;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);border-color:rgba(184,156,80,.42)}
.k.fn{flex:.95;font-family:monospace;font-size:.72rem;background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.5);color:#8a6d1f}
.k.arr-big{flex:1.85;font-size:1.25rem;background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.6);color:#8a6d1f}
.k-stack{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}
.k-stack .k-top{flex:.38;font-family:monospace;font-size:.66rem;border-radius:8px;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);border-color:rgba(184,156,80,.42)}
.k-stack .k-bot{flex:.62;border-radius:9px}
/* 123 Mode: Unified 8-col Grid with Center-Overlaid Circular Arrow Wheel */
.sym-grid{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0}
.sym-mid{flex:2.15;position:relative;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(2,1fr);gap:5px;min-height:0}
.sym-mid .k.hub-tl{justify-content:flex-start;align-items:flex-start;padding:10px 14px}
.sym-mid .k.hub-tr{justify-content:flex-end;align-items:flex-start;padding:10px 14px}
.sym-mid .k.hub-bl{justify-content:flex-start;align-items:flex-end;padding:10px 14px}
.sym-mid .k.hub-br{justify-content:flex-end;align-items:flex-end;padding:10px 14px}
.sym-center-hub{position:absolute;top:50%;left:12.5%;transform:translate(-50%,-50%);height:84%;max-height:178px;aspect-ratio:1/1;z-index:6;pointer-events:auto;display:flex;align-items:center;justify-content:center}
.arrow-wheel{position:relative;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 45%,#fff 0%,#f1f5f9 70%,#e2e8f0 100%);border:2px solid rgba(184,156,80,.72);box-shadow:0 0 0 6px #f4f6f9,inset 0 2px 14px rgba(15,23,42,.06),0 6px 18px rgba(15,23,42,.12);display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr 1fr;padding:8px;gap:5px}
.aw-btn{border-radius:50%;border:1px solid rgba(184,156,80,.55);background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);color:#8a6d1f;font-size:1.2rem;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(15,23,42,.12);padding:0;cursor:pointer;touch-action:manipulation}
.aw-btn.hit,.aw-center.hit{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50;transform:scale(.94);transition:none}
.aw-center{border-radius:50%;border:1px solid rgba(15,23,42,.12);background:#fff;color:#64748b;font-family:monospace;font-size:.72rem;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}
.k.enter{flex:1.75;background:linear-gradient(135deg,rgba(184,156,80,.24),rgba(212,175,55,.3));border-color:rgba(184,156,80,.65)}
.k.on,.k.hit{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50;transform:translateY(1px);transition:none}
.k.locked{background:linear-gradient(135deg,#0f172a,#1e293b);color:#d4af37;border:2px solid #d4af37;box-shadow:0 0 10px rgba(212,175,55,.45)}
.right{position:relative;display:flex;flex-direction:column;gap:0;min-height:0;min-width:0;overflow:hidden}
.right.collapsed{display:none}
.top-block{position:relative;min-height:0;background:rgba(255,255,255,.85);border:1px solid rgba(184,156,80,.38);border-radius:16px;padding:8px;display:flex;overflow:hidden}
.top-block.collapsed{display:none}
.numpad{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:6px}
.utilpad{flex:1;display:none;flex-direction:column;gap:6px;min-height:0}
.screenpad{flex:1;display:none;position:relative;align-items:center;justify-content:center;background:#0b0f19;border-radius:10px;overflow:hidden;min-height:0;touch-action:none}
.scr-viewport{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}
.scr-panzoom{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;transform-origin:center center;will-change:transform}
.scr-stage{position:relative;display:block;max-width:100%;max-height:100%;aspect-ratio:16/9;overflow:visible}
.scr-stage img{width:100%;height:100%;object-fit:fill;display:block;pointer-events:none;border-radius:4px}
.scr-cursor{position:absolute;left:50%;top:50%;width:18px;height:18px;pointer-events:none;z-index:8;transform-origin:0 0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.85));transition:opacity .12s ease}
.scr-fx-layer{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}
.scr-ripple{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:2.5px solid #d4af37;background:rgba(212,175,55,.22);animation:scrPop .42s cubic-bezier(.16,1,.3,1) forwards}
.scr-ripple.right{border-color:#f43f5e;background:rgba(244,63,94,.22)}
.scr-ripple.middle{border-color:#38bdf8;background:rgba(56,189,248,.22)}
@keyframes scrPop{0%{transform:scale(.25);opacity:1}100%{transform:scale(1.85);opacity:0}}
.scr-badge{position:absolute;top:6px;right:6px;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:rgba(15,23,42,.78);color:#f8fafc;border:1px solid rgba(212,175,55,.55);font-family:monospace;font-size:.62rem;font-weight:700;pointer-events:none;z-index:10}
.scr-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px rgba(34,197,94,.7)}
.scr-zctrl{position:absolute;bottom:6px;left:6px;display:inline-flex;align-items:center;gap:3px;padding:2px;border-radius:9px;background:rgba(15,23,42,.82);border:1px solid rgba(212,175,55,.55);z-index:10}
.scr-zbtn{min-width:24px;height:24px;padding:0 6px;border:none;border-radius:6px;background:transparent;color:#f8fafc;font-family:monospace;font-size:.68rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.scr-zbtn:active,.scr-zbtn.on{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff}
.scr-close{position:absolute;bottom:6px;right:6px;padding:4px 9px;border-radius:8px;border:1px solid rgba(212,175,55,.7);background:rgba(15,23,42,.82);color:#fff;font-family:monospace;font-size:.66rem;font-weight:700;cursor:pointer;z-index:10}
.top-block.utils .numpad{display:none}
.top-block.utils .utilpad{display:flex}
.top-block.screen{padding:4px}
.top-block.screen .numpad,.top-block.screen .utilpad{display:none}
.top-block.screen .screenpad{display:flex}
.util-row-4{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;min-height:0}
.util-row-5{flex:1;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;min-height:0}
.uk.preview-btn{grid-column:span 3;font-size:.82rem;letter-spacing:.04em}
.nk{display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid rgba(15,23,42,.12);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-size:1.1rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.14);padding:0}
.nk.s{background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.45);color:#8a6d1f}
.uk{display:flex;align-items:center;justify-content:center;border-radius:9px;border:1px solid rgba(15,23,42,.12);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-family:monospace;font-size:.7rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.12);padding:2px}
.uk.g{background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.45);color:#8a6d1f}
.nk.hit,.uk.hit,.cbtn.hit{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50;transform:translateY(1px);transition:none}
/* Resizable Split Lines (Touch-Friendly Drag Handles) */
.resizer-v{width:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:col-resize;touch-action:none;z-index:15}
.resizer-v::after{content:'';width:4px;height:52px;border-radius:999px;background:rgba(184,156,80,.48);transition:background .12s,height .12s}
.resizer-v.dragging::after{background:#d4af37;height:96px;box-shadow:0 0 10px rgba(212,175,55,.6)}
.resizer-h{height:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:row-resize;touch-action:none;z-index:15}
.resizer-h::after{content:'';height:4px;width:52px;border-radius:999px;background:rgba(184,156,80,.48);transition:background .12s,width .12s}
.resizer-h.dragging::after{background:#d4af37;width:96px;box-shadow:0 0 10px rgba(212,175,55,.6)}
.pad-section{display:flex;flex-direction:column;gap:8px;min-height:0;overflow:hidden}
.pad-section.collapsed{display:none}
/* Numpad <-> Utils Corner Toggle */
.fab-tog{position:absolute;z-index:12;width:30px;height:30px;border-radius:50%;border:1.5px solid rgba(184,156,80,.78);background:rgba(255,255,255,.94);color:#8a6d1f;font-size:.78rem;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(15,23,42,.15);cursor:pointer;padding:0}
.fab-tog.active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50}
.fab-num{top:6px;left:6px}
.pad-wrap{flex:1.22;display:flex;gap:6px;min-height:0}
.pad{position:relative;flex:1;background:radial-gradient(circle at 50% 35%,#fff 0%,#f1f5f9 65%,#e2e8f0 100%);border:1.5px solid rgba(184,156,80,.55);border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;overflow:hidden;box-shadow:inset 0 2px 16px rgba(15,23,42,.06)}
.scroller{width:34px;flex-shrink:0;border-radius:14px;border:1.5px solid rgba(184,156,80,.5);background:linear-gradient(180deg,#fdfaf0 0%,#f1f5f9 50%,#fdfaf0 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;touch-action:none;box-shadow:inset 0 2px 10px rgba(15,23,42,.06)}
.scroller span{width:14px;height:2px;border-radius:2px;background:rgba(184,156,80,.65);pointer-events:none}
.scroller.active{border-color:#d4af37;background:linear-gradient(180deg,#f5ebd0 0%,#fdfaf0 50%,#f5ebd0 100%)}
.pad.dragging{border-color:#d4af37;box-shadow:inset 0 0 0 2px rgba(212,175,55,.45)}
.hint{pointer-events:none;text-align:center;opacity:.48;padding:10px}
.hint b{display:block;letter-spacing:.14em;color:#9a7d2e;margin-bottom:3px;font-size:.82rem}
.hint small{color:#475569;font-size:.66rem;line-height:1.35;display:block}
.hud{position:absolute;top:10px;left:50%;transform:translateX(-50%) scale(.92);padding:5px 12px;border-radius:999px;background:rgba(15,23,42,.88);color:#f8fafc;border:1px solid rgba(212,175,55,.65);font-family:monospace;font-size:.72rem;font-weight:700;opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;white-space:nowrap;z-index:5}
.hud.show{opacity:1;transform:translateX(-50%) scale(1)}
.finger{position:absolute;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;background:radial-gradient(circle,rgba(212,175,55,.42) 0%,rgba(184,156,80,.08) 70%);border:1.5px solid rgba(184,156,80,.75);pointer-events:none;z-index:4}
.clicks{display:grid;grid-template-columns:1fr .55fr 1fr;gap:6px}
.cbtn{display:flex;align-items:center;justify-content:center;padding:12px 6px;border-radius:12px;border:1px solid rgba(184,156,80,.45);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);color:#0f172a;font-family:monospace;font-size:.72rem;font-weight:700;box-shadow:0 2px 0 rgba(15,23,42,.12)}
.cbtn.drag-svg{color:#8a6d1f;background:linear-gradient(180deg,#fdfaf0 0%,#f5ebd0 100%);border-color:rgba(184,156,80,.55)}
.cbtn.on{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;border-color:#b89c50}
.cbtn.on,.cbtn:active{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff}
.tv{flex:1;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(255,255,255,.88);border:1.5px solid rgba(184,156,80,.45);border-radius:18px;padding:12px}
.dpad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,64px);gap:8px}
.dbtn{border-radius:14px;border:1px solid rgba(184,156,80,.45);background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);font-size:1.1rem;font-weight:700;color:#0f172a}
.dbtn.ok{background:linear-gradient(135deg,#b89c50,#d4af37);color:#fff;font-size:.95rem}
.tvbar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.45);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:16px;z-index:50}
.modal-bg.open{display:flex}
.modal{width:100%;max-width:440px;background:#fff;border:1px solid rgba(184,156,80,.55);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 50px rgba(15,23,42,.22)}
.modal h3{margin:0;font-size:1rem;color:#0f172a}
.glist{font-size:.76rem;color:#334155;line-height:1.55;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px}
.glist b{color:#8a6d1f}
.srow{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:.78rem;color:#334155}
</style>
</head>
<body>
<div class="app">
  <div class="bar">
    <div class="grp">
      <span class="brand">QUARZ REMOTE</span>
      <span class="pill" id="reconn" title="Tocar para reconectar"><span id="dot" class="dot"></span><span id="st">Conectando...</span></span>
      <button type="button" class="dict-paste" id="dict-paste" title="Volver a escribir/pegar último dictado">📋 Pegar voz</button>
    </div>
    <div class="grp">
      <div class="tabs">
        <button class="tab active" id="t-pc">💻 PC</button>
        <button class="tab" id="t-tv">📺 TV</button>
      </div>
      <button class="btn" id="cfg-btn" title="Gestos y sensibilidad">⚙️</button>
      <button class="btn" id="fs" title="Pantalla completa">⛶</button>
    </div>
  </div>
  <div class="split" id="split">
    <div class="kbd" id="kbd-col">
      <div class="rows" id="rows"></div>
    </div>
    <div class="resizer-v" id="resizer-v" title="Desliza para redimensionar Teclado / Panel Derecho (doble toque para restablecer)"></div>
    <div class="right" id="right-col">
      <div id="pc-r" style="display:flex;flex-direction:column;flex:1;min-height:0">
        <div class="top-block" id="top-block">
          <button class="fab-tog fab-num" id="tog-num" title="Alternar Números / Utilidades (Vista, Flechas, Audio, Zoom)">▶</button>
          <div class="numpad">
            <button class="nk" data-nc="1">1</button><button class="nk" data-nc="2">2</button><button class="nk" data-nc="3">3</button>
            <button class="nk" data-nc="4">4</button><button class="nk" data-nc="5">5</button><button class="nk" data-nc="6">6</button>
            <button class="nk" data-nc="7">7</button><button class="nk" data-nc="8">8</button><button class="nk" data-nc="9">9</button>
            <button class="nk s" data-nc="#">#</button><button class="nk" data-nc="0">0</button><button class="nk s" data-nc="*">*</button>
          </div>
          <div class="utilpad">
            <div class="util-row-4">
              <button class="uk g" data-combo="Win,D">🖥 Desk</button>
              <button class="uk" data-pk="Tab">⇥ Tab</button>
              <button class="uk" data-pk="Delete">Supr</button>
              <button class="uk" data-pk="MediaPlayPause">⏯</button>
            </div>
            <div class="util-row-4">
              <button class="uk" data-zoom="-120">🔍-</button>
              <button class="uk" data-combo="Control,0">100%</button>
              <button class="uk" data-zoom="120">🔍+</button>
              <button class="uk" data-pk="VolumeMute">🔇</button>
            </div>
            <div class="util-row-5">
              <button class="uk" data-pk="VolumeDown">🔉</button>
              <button class="uk" data-pk="VolumeUp">🔊</button>
              <button class="uk g preview-btn" id="tog-scr" title="Ver pantalla PC en preview">🖥 Vista Previa</button>
            </div>
          </div>
          <div class="screenpad" id="screenpad">
            <div class="scr-viewport" id="scr-viewport">
              <div class="scr-panzoom" id="scr-panzoom">
                <div class="scr-stage" id="scr-stage">
                  <img id="scr-img" alt="PC Screen Preview" />
                  <div class="scr-fx-layer" id="scr-fx-layer"></div>
                  <div class="scr-cursor" id="scr-cursor" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18"><path d="M3 2 L3 19 L8 14.5 L11.2 21 L13.8 19.7 L10.6 13.2 L17.5 13.2 Z" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/></svg>
                  </div>
                </div>
              </div>
            </div>
            <button type="button" class="scr-close" id="scr-close">✕ Cerrar</button>
          </div>
        </div>
        <div class="resizer-h" id="resizer-h" title="Desliza para redimensionar Números / Trackpad (doble toque para restablecer)"></div>
        <div class="pad-section" id="pad-section">
          <div class="pad-wrap">
            <div class="pad" id="pad">
              <div id="hud" class="hud"></div>
              <div class="hint">
                <b>PRECISION TRACKPAD</b>
                <small>1 dedo: mover / tap / doble tap+arrastrar<br>2 dedos: pellizcar zoom / tap clic der • Barra der: scroll<br>3 dedos: multiventana / cambiar app / escritorio<br>4 dedos: escritorios virtuales / maximizar</small>
              </div>
            </div>
            <div class="scroller" id="scroller" title="Desliza 1 dedo para Scroll">
              <span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <div class="clicks">
            <button class="cbtn" id="lc">CLIC IZQ</button>
            <button class="cbtn drag-svg" id="drag-lock" title="Arrastrar (Drag)" aria-label="Arrastrar"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V7a2 2 0 0 0-4 0v4"/><path d="M14 10V6a2 2 0 0 0-4 0v5"/><path d="M10 10.5V7a2 2 0 0 0-4 0v7"/><path d="M18 11a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-1a2 2 0 0 1 2-2h2"/></svg></button>
            <button class="cbtn" id="rc">CLIC DER</button>
          </div>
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

<div id="emoji-pop" class="emoji-pop">
  <div class="emoji-hdr">
    <span>EMOJIS (Toca para escribir en tu PC)</span>
    <button type="button" class="btn" id="emoji-close">✕</button>
  </div>
  <div class="emoji-grid" id="emoji-grid"></div>
</div>

<div id="cfg-modal" class="modal-bg">
  <div class="modal">
    <h3>⚙️ Trackpad Precision & Gestos</h3>
    <div class="srow">
      <span>Sensibilidad cursor: <b id="sv">1.9x</b></span>
      <input id="s-sens" type="range" min="0.8" max="4.0" step="0.1" value="1.9">
    </div>
    <div class="srow">
      <span>Velocidad scroll: <b id="scv">4x</b></span>
      <input id="s-scroll" type="range" min="1" max="10" step="1" value="4">
    </div>
    <div class="glist">
      <b>1 dedo:</b> Mover, Tap (clic izq), Doble tap, Doble tap + arrastrar.<br>
      <b>2 dedos:</b> Scroll vertical/horizontal, Pellizcar (Zoom), Tap (clic der).<br>
      <b>3 dedos:</b> ↑ Multiventana (Win+Tab), ↓ Escritorio (Win+D), ←/→ Cambiar app (Alt+Tab), Tap (clic central).<br>
      <b>4 dedos:</b> ←/→ Cambiar Escritorio Virtual, ↑ Maximizar, ↓ Restaurar.<br>
      <b>Teclado:</b> Toca <b>Ctrl</b> o <b>Alt</b> para activar combo (ej. Ctrl+C, Ctrl+V, Alt+F4).
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button class="btn gold" id="cfg-close">Listo</button>
    </div>
  </div>
</div>

<script>
let ws=null, wsOk=false, lastPong=0, rttMs=0, mode='pc', shift=false, sym=false;
// Termius-style modifiers: 0 = off, 1 = armed (one-shot), 2 = locked (double-tap)
const modState={Control:0, Alt:0, Win:0, Shift:0};
const modLastTap={Control:0, Alt:0, Win:0, Shift:0};
let dragLocked=false;
let sens=parseFloat(localStorage.getItem('qz_sens')||'1.9');
let scrollSpd=parseInt(localStorage.getItem('qz_scroll')||'4',10);
const naturalScroll=true;

const R1=[['ESC_Q','w','e','r','t','y','u','i','o','p','BS'],['a','s','d','f','g','h','j','k','l','ñ','ENT'],['SH','z','x','c','v','b','n','m',',','.','SYM'],['CTRL','WIN','ALT','SP','F2','F4','F5','F11','F12']];
const R2=[['1','2','3','4','5','6','7','8','9','0','BS'],['!','@','#','$','%','&','/','(',')','=','ENT'],['SH','-','_','+','*',':',';','?','¿',',','.'],['CTRL','WIN','ALT','SP','SYM']];
const WM={ESC:'Escape',F2:'F2',F4:'F4',F5:'F5',F11:'F11',F12:'F12',UP:'ArrowUp',DOWN:'ArrowDown',LEFT:'ArrowLeft',RIGHT:'ArrowRight'};

// Sync exact visible viewport height so keyboard NEVER clips when browser bars are visible (non-fullscreen)
const appEl=document.querySelector('.app');
function syncVh(){
  const h=(window.visualViewport?window.visualViewport.height:window.innerHeight);
  if(appEl&&h>100)appEl.style.height=h+'px';
}
syncVh();
window.addEventListener('resize',syncVh);
window.visualViewport?.addEventListener('resize',syncVh);

// Block Safari pinch-zoom gestures without adding any non-passive touch listeners that slow down rapid typing
['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));

// Emoji Picker Popover (triggered from F12 corner SVG button)
const EMOJIS=[
  '😀','😂','🥹','😍','🤩','😎','🤔','🤯','😭','😡','🥳','🤝','🙏','👍','👎','👏','🙌','💪','🫡','👀',
  '💻','🖥️','📱','⌨️','🖱️','🖨️','💾','💿','🔋','🔌','📡','📺','📷','🎥','🎙️','🎧','🔊','📢','🔦','💡',
  '📝','📄','📑','📊','📈','📉','📋','📌','📍','📎','📏','📐','✂️','🗂️','📁','📂','📅','📆','⏰','⏱️',
  '🔑','🗝️','🔒','🔓','🛠️','🔧','🔨','🪛','⚙️','🧲','🧪','🔬','🔭','🧭','🗺️','🧰','🧱','📦','📫','✉️',
  '💰','💵','💳','🪙','💎','🏆','🥇','🎯','🎲','🎮','🎨','🎬','🎵','🎸','📚','📖','🎓','💼','🧳','⌚',
  '🚗','🚕','🚌','✈️','🚀','🛸','🛵','🚲','🏠','🏢','🏗️','🌍','☀️','🌙','⭐','⚡','🔥','💧','🌈','🌱',
  '☕','🍵','🥤','🍕','🍔','🌮','🥩','🍎','🥑','🍰','🎉','🎁','🎈','❤️','🧡','💛','💚','💙','💜','🖤',
  '✅','❌','⚠️','❓','❗','✨','💯','🔥','👉','👈','👆','👇','➡️','⬅️','⬆️','⬇️','🔄','➕','➖','♾️'
];
const emojiPop=document.getElementById('emoji-pop');
const emojiGrid=document.getElementById('emoji-grid');
if(emojiGrid){
  emojiGrid.innerHTML=EMOJIS.map(em=>`<button type="button" class="em-btn" data-em="${em}">${em}</button>`).join('');
  emojiGrid.querySelectorAll('.em-btn').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();
    send({target:mode,action:'text',text:b.dataset.em});
    showHud(b.dataset.em);
  }));
}
document.getElementById('emoji-close')?.addEventListener('pointerdown',e=>{e.preventDefault();emojiPop?.classList.remove('open');});

// Wake Lock to keep tablet screen awake
async function keepAwake(){try{if(navigator.wakeLock)await navigator.wakeLock.request('screen');}catch(_){}}
keepAwake();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){keepAwake();if(!ws||ws.readyState!==1)connect();}});

let hudTimer=null;
function showHud(text){
  const h=document.getElementById('hud');
  if(!h)return;
  h.textContent=text;
  h.classList.add('show');
  clearTimeout(hudTimer);
  hudTimer=setTimeout(()=>h.classList.remove('show'),700);
}

function updateUi(label){
  const dot=document.getElementById('dot'), st=document.getElementById('st');
  if(wsOk){dot.classList.add('ok');st.textContent=label||(rttMs?`Conectado ${rttMs}ms`:'Conectado');}
  else{dot.classList.remove('ok');st.textContent=label||'Reconectando...';}
}

function sendHttp(o){fetch('/cmd',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(()=>{});}
function send(o){
  if(ws&&ws.readyState===1){try{ws.send(JSON.stringify(o));return;}catch(_){}}
  sendHttp(o);
}

let reconnTimer=null;
function connect(){
  clearTimeout(reconnTimer);
  if(ws){try{ws.onclose=null;ws.onerror=null;ws.close();}catch(_){}}
  try{
    ws=new WebSocket('ws://'+location.host+'/ws');
    ws.onopen=()=>{wsOk=true;lastPong=Date.now();updateUi('Conectado');ws.send(JSON.stringify({action:'ping',ts:Date.now()}));if(typeof scrOn!=='undefined'&&scrOn){ws.send(JSON.stringify({action:'cursor_stream',enabled:true}));}};
    ws.onmessage=(ev)=>{try{const d=JSON.parse(ev.data);if(d.type==='pong'){lastPong=Date.now();if(d.ts)rttMs=Math.max(1,Date.now()-d.ts);updateUi();}else if(d.type==='cursor'){if(typeof onRemoteCursor==='function')onRemoteCursor(d);}else if(d.type==='click_fx'){if(typeof onRemoteClickFx==='function')onRemoteClickFx(d);}}catch(_){}};
    ws.onerror=()=>{wsOk=false;updateUi();};
    ws.onclose=()=>{wsOk=false;updateUi();reconnTimer=setTimeout(connect,1200);};
  }catch(_){wsOk=false;updateUi();reconnTimer=setTimeout(connect,1500);}
}
connect();

setInterval(()=>{
  if(ws&&ws.readyState===1){
    if(Date.now()-lastPong>7000){wsOk=false;updateUi('Reconectando...');connect();return;}
    try{ws.send(JSON.stringify({action:'ping',ts:Date.now()}));}catch(_){connect();}
  }else if(!wsOk){connect();}
},2500);

document.getElementById('reconn').onclick=()=>{wsOk=false;updateUi('Reconectando...');connect();};

// Resizable Split Lines (Live Fluid Drag + Edge Collapse + Double-Tap Reset + Saved in localStorage)
const splitEl=document.getElementById('split');
const kbdCol=document.getElementById('kbd-col');
const rightCol=document.getElementById('right-col');
const pcRight=document.getElementById('pc-r');
const topBlock=document.getElementById('top-block');
const padSection=document.getElementById('pad-section');
const togNum=document.getElementById('tog-num');
const resV=document.getElementById('resizer-v');
const resH=document.getElementById('resizer-h');

togNum.addEventListener('pointerdown',e=>{
  e.preventDefault(); e.stopPropagation();
  if(typeof scrOn!=='undefined' && scrOn){
    setScreenPreview(false);
    showHud('🔢 Números');
    return;
  }
  const isUtils=topBlock.classList.toggle('utils');
  togNum.classList.toggle('active',isUtils);
  togNum.textContent=isUtils?'◀':'▶';
  showHud(isUtils?'⚡ Panel Utilidades':'🔢 Bloque Numérico');
});

let splitRatioX=parseFloat(localStorage.getItem('qz_split_x')||'0.67');
let splitRatioY=parseFloat(localStorage.getItem('qz_split_y')||'0.44');

function applySplitX(r){
  splitRatioX=Math.max(0,Math.min(1,r));
  if(splitRatioX>0.90){
    kbdCol.classList.remove('collapsed'); kbdCol.style.flex='1 1 100%';
    rightCol.classList.add('collapsed');
  } else if(splitRatioX<0.10){
    kbdCol.classList.add('collapsed');
    rightCol.classList.remove('collapsed'); rightCol.style.flex='1 1 100%';
  } else {
    kbdCol.classList.remove('collapsed'); rightCol.classList.remove('collapsed');
    kbdCol.style.flex=`0 0 calc(${(splitRatioX*100).toFixed(2)}% - 8px)`;
    rightCol.style.flex=`1 1 0%`;
  }
  localStorage.setItem('qz_split_x',splitRatioX.toFixed(3));
}

function applySplitY(r){
  splitRatioY=Math.max(0,Math.min(1,r));
  if(splitRatioY<0.10){
    topBlock.classList.add('collapsed');
    padSection.classList.remove('collapsed'); padSection.style.flex='1 1 100%';
  } else if(splitRatioY>0.90){
    topBlock.classList.remove('collapsed'); topBlock.style.flex='1 1 100%';
    padSection.classList.add('collapsed');
  } else {
    topBlock.classList.remove('collapsed'); padSection.classList.remove('collapsed');
    topBlock.style.flex=`0 0 calc(${(splitRatioY*100).toFixed(2)}% - 8px)`;
    padSection.style.flex=`1 1 0%`;
  }
  localStorage.setItem('qz_split_y',splitRatioY.toFixed(3));
}

applySplitX(splitRatioX);
applySplitY(splitRatioY);

let lastTapV=0;
resV.addEventListener('pointerdown',e=>{
  e.preventDefault();
  const now=Date.now();
  if(now-lastTapV<300){applySplitX(0.67);showHud('↔ División restablecida');lastTapV=0;return;}
  lastTapV=now;
  resV.classList.add('dragging');
  resV.setPointerCapture(e.pointerId);
});
resV.addEventListener('pointermove',e=>{
  if(!resV.classList.contains('dragging'))return;
  const rect=splitEl.getBoundingClientRect();
  applySplitX((e.clientX-rect.left)/rect.width);
});
const stopV=()=>{resV.classList.remove('dragging');};
resV.addEventListener('pointerup',stopV);
resV.addEventListener('pointercancel',stopV);

let lastTapH=0;
resH.addEventListener('pointerdown',e=>{
  e.preventDefault();
  const now=Date.now();
  if(now-lastTapH<300){applySplitY(0.44);showHud('↕ División restablecida');lastTapH=0;return;}
  lastTapH=now;
  resH.classList.add('dragging');
  resH.setPointerCapture(e.pointerId);
});
resH.addEventListener('pointermove',e=>{
  if(!resH.classList.contains('dragging'))return;
  const rect=pcRight.getBoundingClientRect();
  applySplitY((e.clientY-rect.top)/rect.height);
});
const stopH=()=>{resH.classList.remove('dragging');};
resH.addEventListener('pointerup',stopH);
resH.addEventListener('pointercancel',stopH);

// Config modal
document.getElementById('s-sens').value=sens; document.getElementById('sv').textContent=sens+'x';
document.getElementById('s-scroll').value=scrollSpd; document.getElementById('scv').textContent=scrollSpd+'x';
document.getElementById('s-sens').oninput=(e)=>{sens=parseFloat(e.target.value);localStorage.setItem('qz_sens',sens);document.getElementById('sv').textContent=sens+'x';};
document.getElementById('s-scroll').oninput=(e)=>{scrollSpd=parseInt(e.target.value,10);localStorage.setItem('qz_scroll',scrollSpd);document.getElementById('scv').textContent=scrollSpd+'x';};
document.getElementById('cfg-btn').onclick=()=>document.getElementById('cfg-modal').classList.add('open');
document.getElementById('cfg-close').onclick=()=>document.getElementById('cfg-modal').classList.remove('open');

// Coalesced 60fps cursor movement with subtle pointer acceleration
let qDx=0, qDy=0, rafId=null;
function queueMove(dx,dy){
  qDx+=dx; qDy+=dy;
  if(!rafId){
    rafId=requestAnimationFrame(()=>{
      rafId=null;
      if(qDx!==0||qDy!==0){
        const spd=Math.hypot(qDx,qDy);
        const accel=spd>14?1.35:(spd>6?1.15:1.0);
        send({target:'pc',action:'move',dx:Math.round(qDx*accel),dy:Math.round(qDy*accel)});
        qDx=0; qDy=0;
      }
    });
  }
}

function activeMods(includeShift=true){
  const m=[];
  if(modState.Control>0)m.push('Control');
  if(modState.Alt>0)m.push('Alt');
  if(modState.Win>0)m.push('Win');
  if(includeShift&&modState.Shift>0)m.push('Shift');
  return m;
}
function consumeOneShotMods(){
  let changed=false;
  for(const k of ['Control','Alt','Win','Shift']){
    if(modState[k]===1){modState[k]=0;changed=true;}
  }
  if(changed)drawKbd();
}
function toggleMod(name){
  const now=Date.now();
  const isDouble=(now-modLastTap[name])<320;
  modLastTap[name]=now;
  if(modState[name]===0){
    modState[name]=1;
    showHud(`⌨ ${name} activo`);
  } else if(modState[name]===1 && isDouble){
    modState[name]=2;
    showHud(`🔒 ${name} bloqueado`);
  } else {
    // If single Win tapped off without combo, optionally open Start menu on double-click? No: clean off.
    if(name==='Win' && modState[name]===1 && !isDouble){
      modState[name]=0;
      send({target:'pc',action:'key',key:'Win'});
      showHud('⊞ Inicio');
    } else {
      modState[name]=0;
    }
  }
  drawKbd();
}
function sendWithMods(keyName, label){
  const mods=activeMods(true);
  if(mods.length){
    const full=[...mods, keyName];
    send({target:'pc',action:'combo',keys:full});
    showHud('⌨ '+full.map(x=>x==='Control'?'Ctrl':x).join(' + '));
    consumeOneShotMods();
  } else {
    send({target:'pc',action:'key',key:keyName});
    if(label)showHud(label);
  }
}

let bsTimer=null;
function stopBs(){if(bsTimer){clearInterval(bsTimer);clearTimeout(bsTimer);bsTimer=null;}}

// Live Voice-to-Keyboard Dictation (Web Speech API, 100% free, types directly via keyboard + saves to clipboard)
let speechRec=null, isDictating=false, lastDictText='';
const dictPasteBtn=document.getElementById('dict-paste');
if(dictPasteBtn){
  dictPasteBtn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(lastDictText){
      send({target:mode,action:'text',text:lastDictText});
      showHud('📋 Pegado dictado');
    }
  });
}
function toggleDictation(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){
    showHud('⚠️ Tu navegador no soporta dictado');
    return;
  }
  if(isDictating && speechRec){
    isDictating=false;
    try{speechRec.stop();}catch(_){}
    document.querySelectorAll('.k-mic-corner').forEach(b=>b.classList.remove('rec'));
    showHud('🎤 Dictado detenido');
    return;
  }
  try{
    speechRec=new SR();
    speechRec.lang='es-PE';
    speechRec.continuous=true;
    speechRec.interimResults=false;
    speechRec.onstart=()=>{
      isDictating=true;
      document.querySelectorAll('.k-mic-corner').forEach(b=>b.classList.add('rec'));
      showHud('🎤 Habla ahora...');
    };
    speechRec.onresult=(ev)=>{
      for(let i=ev.resultIndex;i<ev.results.length;i++){
        if(ev.results[i].isFinal){
          const txt=(ev.results[i][0].transcript||'').trim();
          if(txt){
            lastDictText=txt+' ';
            send({target:mode,action:'text',text:lastDictText});
            try{navigator.clipboard?.writeText(txt);}catch(_){}
            if(dictPasteBtn){dictPasteBtn.classList.add('show');dictPasteBtn.textContent='📋 '+txt.slice(0,18);}
            showHud('⌨ '+txt.slice(0,26));
          }
        }
      }
    };
    speechRec.onerror=(ev)=>{
      isDictating=false;
      document.querySelectorAll('.k-mic-corner').forEach(b=>b.classList.remove('rec'));
      if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){
        showHud('⚠️ Mic requiere HTTPS o permiso');
      }else{
        showHud('⚠️ Mic: '+ev.error);
      }
    };
    speechRec.onend=()=>{
      if(isDictating){
        try{speechRec.start();}catch(_){isDictating=false;document.querySelectorAll('.k-mic-corner').forEach(b=>b.classList.remove('rec'));}
      }
    };
    speechRec.start();
  }catch(_){
    showHud('⚠️ No se pudo iniciar el micrófono');
  }
}

function modClass(v){return v===2?'locked':(v===1?'on':'');}
function flashKey(el){
  if(!el)return;
  el.classList.add('hit');
  clearTimeout(el._ft);
  el._ft=setTimeout(()=>el.classList.remove('hit'),85);
}

function drawKbd(){
  const r=sym?R2:R1;
  const el=document.getElementById('rows');
  const shiftOn=modState.Shift>0;
  const rowsHtml=r.map(row=>'<div class="row">'+row.map(k=>{
    if(k==='SH')return `<button class="k wide ${modClass(modState.Shift)}" data-s="SH">${modState.Shift===2?'⇪':'⇧'}</button>`;
    if(k==='BS')return `<div class="k-bs-wrap"><button class="k wide" data-s="BS">⌫</button><button type="button" class="k-mic-corner ${isDictating?'rec':''}" data-mic="1" title="Dictar por voz (escribe solo)"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg></button></div>`;
    if(k==='SYM')return `<button class="k wide ${sym?'on':''}" data-s="SYM">${sym?'ABC':'123'}</button>`;
    if(k==='SP')return `<button class="k space" data-s="SP">ESPACIO</button>`;
    if(k==='ENT')return `<button class="k enter" data-s="ENT">↵</button>`;
    if(k==='CTRL')return `<button class="k win ${modClass(modState.Control)}" data-s="CTRL">${modState.Control===2?'Ctrl🔒':'Ctrl'}</button>`;
    if(k==='ALT')return `<button class="k win ${modClass(modState.Alt)}" data-s="ALT">${modState.Alt===2?'Alt🔒':'Alt'}</button>`;
    if(k==='WIN')return `<button class="k win ${modClass(modState.Win)}" data-s="WIN">${modState.Win===2?'⊞🔒':'⊞ Win'}</button>`;
    if(k==='ESC_Q'){
      const qChar=shiftOn?'Q':'q';
      return `<div class="k-stack"><button class="k k-top" data-s="ESC">Esc</button><button class="k k-bot" data-c="${qChar}">${qChar}</button></div>`;
    }
    if(k==='ESC')return `<button class="k win" data-s="ESC">Esc</button>`;
    if(k==='F12')return `<div class="k-f12-wrap"><button class="k fn" data-s="F12">F12</button><button type="button" class="k-emoji-corner" data-emoji="1" title="Abrir Emojis"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="9.5" x2="9.01" y2="9.5"/><line x1="15" y1="9.5" x2="15.01" y2="9.5"/></svg></button></div>`;
    if(k==='F2'||k==='F4'||k==='F5'||k==='F11')return `<button class="k fn" data-s="${k}">${k}</button>`;
    const d=(!sym&&shiftOn)?k.toUpperCase():k;
    return `<button class="k" data-c="${d.replace(/"/g,'&quot;')}">${d}</button>`;
  }).join('')+'</div>').join('');

  if(sym){
    const topRow=['1','2','3','4','5','6','7','8','9','0','BS'].map(k=>k==='BS'?'<button class="k wide" data-s="BS">⌫</button>':`<button class="k" data-c="${k}">${k}</button>`).join('');
    const midKeys=[
      {c:'!',cls:'hub-tl'},{c:'@',cls:'hub-tr'},{c:'#'},{c:'$'},{c:'%'},{c:'&'},{c:'/'},{s:'ENT',lbl:'↵',cls:'enter'},
      {s:'SH',lbl:modState.Shift===2?'⇪':'⇧',cls:'wide hub-bl '+modClass(modState.Shift)},{c:'-',cls:'hub-br'},{c:'_'},{c:'+'},{c:'*'},{c:':'},{c:'?'},{c:'.'}
    ].map(x=>x.s?`<button class="k ${x.cls||''}" data-s="${x.s}">${x.lbl}</button>`:`<button class="k ${x.cls||''}" data-c="${x.c}">${x.c}</button>`).join('');
    const botRow=[
      `<button class="k win ${modClass(modState.Control)}" data-s="CTRL">${modState.Control===2?'Ctrl🔒':'Ctrl'}</button>`,
      `<button class="k win ${modClass(modState.Win)}" data-s="WIN">${modState.Win===2?'⊞🔒':'⊞ Win'}</button>`,
      `<button class="k win ${modClass(modState.Alt)}" data-s="ALT">${modState.Alt===2?'Alt🔒':'Alt'}</button>`,
      `<button class="k space" data-s="SP">ESPACIO</button>`,
      `<button class="k" data-c="(">(</button>`,
      `<button class="k" data-c=")">)</button>`,
      `<button class="k" data-c="=">=</button>`,
      `<button class="k wide on" data-s="SYM">ABC</button>`
    ].join('');
    el.innerHTML=`<div class="sym-grid"><div class="row">${topRow}</div><div class="sym-mid">${midKeys}<div class="sym-center-hub"><div class="arrow-wheel"><div></div><button class="aw-btn" data-s="UP">▲</button><div></div><button class="aw-btn" data-s="LEFT">◀</button><button class="aw-center" data-s="ENT">↵</button><button class="aw-btn" data-s="RIGHT">▶</button><div></div><button class="aw-btn" data-s="DOWN">▼</button><div></div></div></div></div><div class="row">${botRow}</div></div>`;
  } else {
    el.innerHTML=rowsHtml;
  }
}

// Native-grade delegated multi-touch keyboard handler (handles 2+ simultaneous thumbs + snaps gap taps to nearest key)
function findNearestKey(x,y){
  const el=document.getElementById('rows');
  if(!el)return null;
  let best=null, bestD=16;
  const keys=el.querySelectorAll('.k,.aw-btn,.aw-center');
  for(let i=0;i<keys.length;i++){
    const r=keys[i].getBoundingClientRect();
    const dx=Math.max(r.left-x,0,x-r.right);
    const dy=Math.max(r.top-y,0,y-r.bottom);
    const d=Math.hypot(dx,dy);
    if(d<bestD){bestD=d;best=keys[i];}
  }
  return best;
}

function triggerKey(b){
  if(!b)return;
  if(b.dataset.mic){toggleDictation();return;}
  if(b.dataset.emoji){
    const open=emojiPop?.classList.toggle('open');
    b.classList.toggle('on',!!open);
    return;
  }
  flashKey(b);
  const s=b.dataset.s, c=b.dataset.c;
  if(s==='SH'){toggleMod('Shift');return}
  if(s==='SYM'){sym=!sym;drawKbd();return}
  if(s==='CTRL'){toggleMod('Control');return}
  if(s==='ALT'){toggleMod('Alt');return}
  if(s==='WIN'){toggleMod('Win');return}
  if(s==='BS'){
    sendWithMods('Backspace');
    stopBs();
    bsTimer=setTimeout(()=>{bsTimer=setInterval(()=>send({target:'pc',action:'key',key:'Backspace'}),65);},360);
    return;
  }
  if(s==='ENT'){
    if(mode==='tv')send({target:'tv',action:'key',key:'ok'});
    else sendWithMods('Enter');
    return;
  }
  if(s==='SP'){
    if(mode==='tv')send({target:'tv',action:'text',text:' '});
    else sendWithMods('Space');
    return;
  }
  if(s&&WM[s]){
    sendWithMods(WM[s]);
    return;
  }
  if(c){
    const sysMods=activeMods(false);
    if(mode==='pc'&&sysMods.length){
      const full=[...activeMods(true), c.toUpperCase()];
      send({target:'pc',action:'combo',keys:full});
      showHud('⌨ '+full.map(x=>x==='Control'?'Ctrl':x).join(' + '));
      consumeOneShotMods();
    } else {
      send({target:mode,action:'text',text:c});
      if(modState.Shift===1){modState.Shift=0;drawKbd();}
    }
  }
}

const kbdRowsEl=document.getElementById('rows');
if(kbdRowsEl){
  kbdRowsEl.addEventListener('touchstart',e=>{
    e.preventDefault();
    for(let i=0;i<e.changedTouches.length;i++){
      const t=e.changedTouches[i];
      const hit=document.elementFromPoint(t.clientX,t.clientY);
      const btn=hit?.closest('[data-mic],[data-emoji],.k,.aw-btn,.aw-center') || findNearestKey(t.clientX,t.clientY);
      if(btn)triggerKey(btn);
    }
  },{passive:false});
  kbdRowsEl.addEventListener('touchend',e=>{if(e.touches.length===0)stopBs();},{passive:true});
  kbdRowsEl.addEventListener('touchcancel',stopBs,{passive:true});
  kbdRowsEl.addEventListener('mousedown',e=>{
    if(e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)return;
    e.preventDefault();
    const btn=e.target.closest('[data-mic],[data-emoji],.k,.aw-btn,.aw-center');
    if(btn)triggerKey(btn);
  });
  kbdRowsEl.addEventListener('mouseup',stopBs);
}
drawKbd();

document.getElementById('t-pc').onclick=()=>{mode='pc';document.getElementById('t-pc').classList.add('active');document.getElementById('t-tv').classList.remove('active');document.getElementById('pc-r').style.display='flex';document.getElementById('tv-r').style.display='none'};
document.getElementById('t-tv').onclick=()=>{mode='tv';document.getElementById('t-tv').classList.add('active');document.getElementById('t-pc').classList.remove('active');document.getElementById('pc-r').style.display='none';document.getElementById('tv-r').style.display='flex'};
document.getElementById('fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})};
document.body.addEventListener('pointerdown',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})},{once:true});
document.querySelectorAll('[data-nc]').forEach(b=>b.addEventListener('pointerdown',e=>{
  e.preventDefault();
  flashKey(b);
  const sysMods=activeMods(false);
  if(mode==='pc'&&sysMods.length){
    const full=[...activeMods(true), b.dataset.nc];
    send({target:'pc',action:'combo',keys:full});
    showHud('⌨ '+full.map(x=>x==='Control'?'Ctrl':x).join(' + '));
    consumeOneShotMods();
  } else {
    send({target:mode,action:'text',text:b.dataset.nc});
  }
}));
document.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();flashKey(b);sendWithMods(b.dataset.pk);}));
document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();flashKey(b);const d=parseInt(b.dataset.zoom,10);send({target:'pc',action:'zoom',delta:d});}));
document.querySelectorAll('[data-combo]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();flashKey(b);send({target:'pc',action:'combo',keys:b.dataset.combo.split(',')})}));
document.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();flashKey(b);send({target:'tv',action:'key',key:b.dataset.tk})}));

// PC Screen Preview (proportional compressed MJPEG + real-time 60fps cursor/click overlay + pinch/pan zoom)
const scrPad=document.getElementById('screenpad');
const scrViewport=document.getElementById('scr-viewport');
const scrPanZoom=document.getElementById('scr-panzoom');
const scrStage=document.getElementById('scr-stage');
const scrImg=document.getElementById('scr-img');
const scrCursor=document.getElementById('scr-cursor');
const scrFxLayer=document.getElementById('scr-fx-layer');
const scrZReset=document.getElementById('scr-zreset');
const scrZFollowBtn=document.getElementById('scr-zfollow');

let scrOn=false, scrPollTimer=null, scrUsePoll=false;
let scrAspect=16/9, scrZoom=1, scrPanX=0, scrPanY=0, scrFollow=true;
let curNx=0.5, curNy=0.5;

function fitScrStage(){
  if(!scrViewport||!scrStage)return;
  const vw=scrViewport.clientWidth, vh=scrViewport.clientHeight;
  if(vw<2||vh<2)return;
  const ar=scrAspect||16/9;
  let w=vw, h=vw/ar;
  if(h>vh){h=vh; w=vh*ar;}
  scrStage.style.width=Math.max(1,Math.floor(w))+'px';
  scrStage.style.height=Math.max(1,Math.floor(h))+'px';
  clampScrPan();
  applyScrTransform();
}

function clampScrPan(){
  if(!scrViewport||!scrStage)return;
  const vw=scrViewport.clientWidth, vh=scrViewport.clientHeight;
  const sw=scrStage.offsetWidth*scrZoom, sh=scrStage.offsetHeight*scrZoom;
  const maxX=Math.max(0,(sw-vw)/2);
  const maxY=Math.max(0,(sh-vh)/2);
  scrPanX=Math.max(-maxX,Math.min(maxX,scrPanX));
  scrPanY=Math.max(-maxY,Math.min(maxY,scrPanY));
}

function applyScrTransform(){
  if(scrPanZoom){
    scrPanZoom.style.transform=`translate3d(${scrPanX.toFixed(1)}px,${scrPanY.toFixed(1)}px,0) scale(${scrZoom.toFixed(3)})`;
  }
  if(scrCursor){
    const inv=1/Math.sqrt(Math.max(1,scrZoom));
    scrCursor.style.left=(curNx*100).toFixed(3)+'%';
    scrCursor.style.top=(curNy*100).toFixed(3)+'%';
    scrCursor.style.transform=`scale(${inv.toFixed(3)})`;
  }
  if(scrZReset){
    scrZReset.textContent=scrZoom.toFixed(1)+'x';
  }
}

function centerOnCursor(){
  if(scrZoom<=1.01||!scrStage)return;
  const sw=scrStage.offsetWidth, sh=scrStage.offsetHeight;
  scrPanX=(0.5-curNx)*sw*scrZoom;
  scrPanY=(0.5-curNy)*sh*scrZoom;
  clampScrPan();
}

function setScrZoom(z, focalClientX, focalClientY){
  const prev=scrZoom;
  scrZoom=Math.max(1,Math.min(5,z));
  if(scrZoom<=1.01){
    scrZoom=1; scrPanX=0; scrPanY=0;
  } else if(typeof focalClientX==='number'&&typeof focalClientY==='number'&&scrViewport){
    const r=scrViewport.getBoundingClientRect();
    const dx=focalClientX-(r.left+r.width/2);
    const dy=focalClientY-(r.top+r.height/2);
    const ratio=scrZoom/prev;
    scrPanX=dx-(dx-scrPanX)*ratio;
    scrPanY=dy-(dy-scrPanY)*ratio;
    clampScrPan();
  } else if(scrFollow){
    centerOnCursor();
  } else {
    clampScrPan();
  }
  applyScrTransform();
}

function onRemoteCursor(d){
  if(d.w&&d.h&&d.w>0&&d.h>0){
    const ar=d.w/d.h;
    if(Math.abs(ar-scrAspect)>0.01){scrAspect=ar; fitScrStage();}
  }
  if(typeof d.nx==='number'&&typeof d.ny==='number'){
    curNx=d.nx; curNy=d.ny;
    if(scrOn&&scrFollow&&scrZoom>1.01){centerOnCursor();}
    applyScrTransform();
  }
}

function spawnClickRipple(nx, ny, button, isDouble){
  if(!scrFxLayer)return;
  const mk=(delay)=>{
    setTimeout(()=>{
      const el=document.createElement('span');
      el.className='scr-ripple '+(button||'left');
      el.style.left=(nx*100).toFixed(3)+'%';
      el.style.top=(ny*100).toFixed(3)+'%';
      scrFxLayer.appendChild(el);
      setTimeout(()=>el.remove(),460);
    },delay);
  };
  mk(0);
  if(isDouble)mk(110);
}

function onRemoteClickFx(d){
  if(typeof d.nx==='number'&&typeof d.ny==='number'){
    curNx=d.nx; curNy=d.ny;
    if(scrOn&&scrFollow&&scrZoom>1.01){centerOnCursor();}
    applyScrTransform();
    if(scrOn)spawnClickRipple(d.nx,d.ny,d.button,d.double);
  }
}

scrImg.onload=()=>{
  if(scrImg.naturalWidth>0&&scrImg.naturalHeight>0){
    const ar=scrImg.naturalWidth/scrImg.naturalHeight;
    if(Math.abs(ar-scrAspect)>0.01){scrAspect=ar;}
    fitScrStage();
  }
};

if(typeof ResizeObserver!=='undefined'&&scrViewport){
  new ResizeObserver(()=>fitScrStage()).observe(scrViewport);
}

function pollScreenFrame(){
  if(!scrOn||!scrUsePoll)return;
  const loader=new Image();
  loader.onload=()=>{
    if(!scrOn)return;
    scrImg.src=loader.src;
    scrPollTimer=setTimeout(pollScreenFrame,140);
  };
  loader.onerror=()=>{
    if(!scrOn)return;
    scrPollTimer=setTimeout(pollScreenFrame,700);
  };
  loader.src='/screen.jpg?w=1280&q=60&t='+Date.now();
}
scrImg.onerror=()=>{
  if(!scrOn||scrUsePoll)return;
  scrUsePoll=true;
  pollScreenFrame();
};

function setScreenPreview(on){
  scrOn=Boolean(on);
  clearTimeout(scrPollTimer);
  scrPollTimer=null;
  scrUsePoll=false;
  topBlock.classList.toggle('screen',scrOn);
  send({action:'cursor_stream',enabled:scrOn});
  if(scrOn){
    topBlock.classList.remove('utils');
    togNum.classList.add('active');
    togNum.textContent='◀';
    scrZoom=1; scrPanX=0; scrPanY=0;
    scrImg.src='/screen.mjpeg?w=1280&q=60&fps=8&t='+Date.now();
    requestAnimationFrame(fitScrStage);
    showHud('🖥 Preview PC activo');
  } else {
    togNum.classList.remove('active');
    togNum.textContent='▶';
    scrImg.removeAttribute('src');
    scrImg.src='';
  }
}

// Zoom toolbar buttons
document.getElementById('scr-zin')?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setScrZoom(scrZoom+0.6);});
document.getElementById('scr-zout')?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setScrZoom(scrZoom-0.6);});
scrZReset?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setScrZoom(1);showHud('🔍 Preview 1.0x');});
scrZFollowBtn?.addEventListener('pointerdown',e=>{
  e.preventDefault();e.stopPropagation();
  scrFollow=!scrFollow;
  scrZFollowBtn.classList.toggle('on',scrFollow);
  if(scrFollow&&scrZoom>1.01){centerOnCursor();applyScrTransform();}
  showHud(scrFollow?'🎯 Seguir cursor ON':'✋ Pan libre');
});

// Touch pinch-to-zoom, 1-finger pan & double-tap inside preview viewport
const scrPts=new Map();
let scrPinchStartDist=0, scrPinchStartZoom=1, scrLastTap=0, scrLastPanX=0, scrLastPanY=0;
if(scrViewport){
  scrViewport.addEventListener('pointerdown',e=>{
    e.preventDefault(); e.stopPropagation();
    scrViewport.setPointerCapture(e.pointerId);
    scrPts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(scrPts.size===1){
      scrLastPanX=e.clientX; scrLastPanY=e.clientY;
      const now=Date.now();
      if(now-scrLastTap<280){
        scrLastTap=0;
        if(scrZoom>1.15){setScrZoom(1);}
        else{scrFollow=false;scrZFollowBtn?.classList.remove('on');setScrZoom(2.5,e.clientX,e.clientY);}
      } else {
        scrLastTap=now;
      }
    } else if(scrPts.size===2){
      const arr=[...scrPts.values()];
      scrPinchStartDist=Math.hypot(arr[1].x-arr[0].x,arr[1].y-arr[0].y)||1;
      scrPinchStartZoom=scrZoom;
    }
  });
  scrViewport.addEventListener('pointermove',e=>{
    if(!scrPts.has(e.pointerId))return;
    e.preventDefault(); e.stopPropagation();
    scrPts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(scrPts.size===2){
      const arr=[...scrPts.values()];
      const dist=Math.hypot(arr[1].x-arr[0].x,arr[1].y-arr[0].y)||1;
      const mx=(arr[0].x+arr[1].x)/2, my=(arr[0].y+arr[1].y)/2;
      scrFollow=false; scrZFollowBtn?.classList.remove('on');
      setScrZoom(scrPinchStartZoom*(dist/scrPinchStartDist),mx,my);
    } else if(scrPts.size===1&&scrZoom>1.01){
      const dx=e.clientX-scrLastPanX, dy=e.clientY-scrLastPanY;
      scrLastPanX=e.clientX; scrLastPanY=e.clientY;
      if(Math.abs(dx)>0.5||Math.abs(dy)>0.5){
        scrFollow=false; scrZFollowBtn?.classList.remove('on');
        scrPanX+=dx; scrPanY+=dy;
        clampScrPan();
        applyScrTransform();
      }
    }
  });
  const endScrPtr=(e)=>{
    scrPts.delete(e.pointerId);
    if(scrPts.size===1){
      const p=[...scrPts.values()][0];
      scrLastPanX=p.x; scrLastPanY=p.y;
    }
  };
  scrViewport.addEventListener('pointerup',endScrPtr);
  scrViewport.addEventListener('pointercancel',endScrPtr);
  scrViewport.addEventListener('wheel',e=>{
    e.preventDefault(); e.stopPropagation();
    scrFollow=false; scrZFollowBtn?.classList.remove('on');
    setScrZoom(scrZoom+(e.deltaY<0?0.35:-0.35),e.clientX,e.clientY);
  },{passive:false});
}

const togScrBtn=document.getElementById('tog-scr');
if(togScrBtn){
  togScrBtn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    e.stopPropagation();
    flashKey(togScrBtn);
    setScreenPreview(!scrOn);
  });
}
const scrCloseBtn=document.getElementById('scr-close');
if(scrCloseBtn){
  scrCloseBtn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    e.stopPropagation();
    setScreenPreview(false);
    showHud('🔢 Números');
  });
}
window.addEventListener('pagehide',()=>setScreenPreview(false));

// Click & Drag Lock buttons
const pad=document.getElementById('pad');
const dragBtn=document.getElementById('drag-lock');
function setDragLock(on){
  dragLocked=on;
  if(dragBtn)dragBtn.classList.toggle('on',on);
  pad.classList.toggle('dragging',on);
  send({target:'pc',action:on?'down':'up',button:'left'});
  showHud(on?'Arrastrando...':'Soltado');
}
if(dragBtn){
  dragBtn.addEventListener('pointerdown',e=>{e.preventDefault();setDragLock(!dragLocked);});
}
function sendLeftClickWithMods(){
  const mods=activeMods(true);
  if(mods.length){
    send({target:'pc',action:'click',button:'left',mods});
    showHud('⌨ '+mods.map(x=>x==='Control'?'Ctrl':x).join(' + ')+' + Clic');
    consumeOneShotMods();
    return true;
  }
  return false;
}
document.getElementById('lc').addEventListener('pointerdown',e=>{
  e.preventDefault();flashKey(e.currentTarget);
  if(dragLocked){setDragLock(false);return;}
  if(sendLeftClickWithMods()){e.currentTarget._modClicked=true;return;}
  e.currentTarget._modClicked=false;
  send({target:'pc',action:'down',button:'left'});
});
document.getElementById('lc').addEventListener('pointerup',e=>{
  e.preventDefault();
  if(e.currentTarget._modClicked){e.currentTarget._modClicked=false;return;}
  if(!dragLocked)send({target:'pc',action:'up',button:'left'});
});
document.getElementById('rc').addEventListener('pointerdown',e=>{e.preventDefault();flashKey(e.currentTarget);send({target:'pc',action:'click',button:'right'});});

// Full Windows Precision Multitouch Gesture Engine (1, 2, 3, 4 fingers + pinch + tap-and-drag)
const fingerDots=new Map();
function syncDots(touches){
  const rect=pad.getBoundingClientRect();
  const active=new Set();
  for(let i=0;i<touches.length;i++){
    const t=touches[i]; active.add(t.identifier);
    let d=fingerDots.get(t.identifier);
    if(!d){d=document.createElement('div');d.className='finger';pad.appendChild(d);fingerDots.set(t.identifier,d);}
    d.style.left=(t.clientX-rect.left)+'px';
    d.style.top=(t.clientY-rect.top)+'px';
  }
  for(const [id,d] of fingerDots.entries()){
    if(!active.has(id)){d.remove();fingerDots.delete(id);}
  }
}

let st=0, mv=false, maxT=0, lastTap=0;
let lastX=0, lastY=0, startX=0, startY=0;
let pinchDist=0, multiFired=false, tapDragging=false;

function centroid(touches){
  let x=0,y=0;
  for(let i=0;i<touches.length;i++){x+=touches[i].clientX;y+=touches[i].clientY;}
  return {x:x/touches.length, y:y/touches.length};
}

pad.addEventListener('touchstart',e=>{
  e.preventDefault();
  syncDots(e.touches);
  const c=centroid(e.touches);
  if(e.touches.length===1){
    const now=Date.now();
    if(now-lastTap<260 && !dragLocked){
      tapDragging=true;
      pad.classList.add('dragging');
      send({target:'pc',action:'down',button:'left'});
      showHud('✊ Arrastrar');
    }
    st=now; mv=false; maxT=1; multiFired=false;
  } else {
    if(tapDragging){tapDragging=false;pad.classList.remove('dragging');send({target:'pc',action:'up',button:'left'});}
    maxT=Math.max(maxT,e.touches.length);
    multiFired=false;
    if(e.touches.length===2){
      pinchDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
    }
  }
  startX=lastX=c.x; startY=lastY=c.y;
},{passive:false});

pad.addEventListener('touchmove',e=>{
  e.preventDefault();
  syncDots(e.touches);
  const n=e.touches.length;
  const c=centroid(e.touches);
  const dx=c.x-lastX, dy=c.y-lastY;
  lastX=c.x; lastY=c.y;
  const totX=c.x-startX, totY=c.y-startY;
  if(Math.hypot(totX,totY)>6)mv=true;

  if(n===1){
    queueMove(dx*sens, dy*sens);
  } else if(n===2){
    const curDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
    const dPinch=curDist-pinchDist;
    if(Math.abs(dPinch)>12){
      send({target:'pc',action:'zoom',delta:dPinch>0?120:-120});
      pinchDist=curDist;
      mv=true;
    }
  } else if(n===3 && !multiFired){
    if(Math.hypot(totX,totY)>52){
      multiFired=true;
      if(Math.abs(totY)>Math.abs(totX)){
        if(totY<0){send({target:'pc',action:'combo',keys:['Win','Tab']});showHud('⊞ Multiventana');}
        else{send({target:'pc',action:'combo',keys:['Win','D']});showHud('🖥 Mostrar Escritorio');}
      } else {
        if(totX>0){send({target:'pc',action:'combo',keys:['Alt','Tab']});showHud('⇄ Siguiente App');}
        else{send({target:'pc',action:'combo',keys:['Alt','Shift','Tab']});showHud('⇄ App Anterior');}
      }
    }
  } else if(n>=4 && !multiFired){
    if(Math.hypot(totX,totY)>52){
      multiFired=true;
      if(Math.abs(totX)>Math.abs(totY)){
        if(totX>0){send({target:'pc',action:'combo',keys:['Win','Control','ArrowLeft']});showHud('🖥 Escritorio ←');}
        else{send({target:'pc',action:'combo',keys:['Win','Control','ArrowRight']});showHud('🖥 Escritorio →');}
      } else {
        if(totY<0){send({target:'pc',action:'combo',keys:['Win','ArrowUp']});showHud('⬆ Maximizar');}
        else{send({target:'pc',action:'combo',keys:['Win','ArrowDown']});showHud('⬇ Restaurar');}
      }
    }
  }
},{passive:false});

pad.addEventListener('touchend',e=>{
  e.preventDefault();
  syncDots(e.touches);
  if(e.touches.length===0){
    if(tapDragging){
      tapDragging=false;
      pad.classList.remove('dragging');
      send({target:'pc',action:'up',button:'left'});
      lastTap=0; maxT=0; return;
    }
    const dt=Date.now()-st;
    if(!mv && dt<250){
      if(maxT===1){
        const now=Date.now();
        if(dragLocked){setDragLock(false);}
        else if(!sendLeftClickWithMods()){
          send({target:'pc',action:'click',button:'left'});
          lastTap=now;
        }
      } else if(maxT===2){
        send({target:'pc',action:'click',button:'right'});
        showHud('Clic Derecho');
      } else if(maxT===3){
        send({target:'pc',action:'key',key:'Win'});
        showHud('⊞ Menú Windows');
      }
    }
    maxT=0; multiFired=false;
  }
},{passive:false});

pad.addEventListener('touchcancel',()=>{
  syncDots([]);
  if(tapDragging){tapDragging=false;pad.classList.remove('dragging');send({target:'pc',action:'up',button:'left'});}
  maxT=0; multiFired=false;
});

// Dedicated Right-Side Vertical Scroller (1 finger = pure smooth scroll, zero zoom conflict)
const scroller=document.getElementById('scroller');
let scY=0;
scroller.addEventListener('touchstart',e=>{
  e.preventDefault();
  scroller.classList.add('active');
  scY=e.touches[0].clientY;
},{passive:false});
scroller.addEventListener('touchmove',e=>{
  e.preventDefault();
  const y=e.touches[0].clientY;
  const dy=y-scY;
  scY=y;
  const dir=naturalScroll?1:-1;
  if(Math.abs(dy)>0.5){
    send({target:'pc',action:'scroll',dy:Math.round(dy*dir*scrollSpd*2.4),dx:0});
  }
},{passive:false});
scroller.addEventListener('touchend',e=>{e.preventDefault();scroller.classList.remove('active');},{passive:false});
scroller.addEventListener('touchcancel',()=>scroller.classList.remove('active'));
</script>
</body>
</html>"""


def capture_screen_jpeg(max_w: int = 960, quality: int = 55) -> tuple[bytes, int, int]:
    if not HAS_PIL or ImageGrab is None:
        raise RuntimeError("Pillow no instalado (pip install pillow)")
    img = ImageGrab.grab(all_screens=False)
    orig_w, orig_h = img.size
    if img.mode != "RGB":
        img = img.convert("RGB")
    max_w = max(240, min(1920, int(max_w)))
    quality = max(20, min(90, int(quality)))
    if orig_w > max_w:
        target_h = max(1, int(round(orig_h * (max_w / float(orig_w)))))
        resample = Image.Resampling.BILINEAR if hasattr(Image, "Resampling") else Image.BILINEAR
        img = img.resize((max_w, target_h), resample)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=quality, optimize=False)
    return buf.getvalue(), orig_w, orig_h


async def stream_mjpeg(writer: asyncio.StreamWriter, max_w: int = 960, quality: int = 55, fps: float = 6.0):
    interval = 1.0 / max(1.0, min(15.0, float(fps)))
    header = (
        b"HTTP/1.1 200 OK\r\n"
        b"Content-Type: multipart/x-mixed-replace; boundary=frame\r\n"
        b"Cache-Control: no-store, no-cache, must-revalidate\r\n"
        b"Pragma: no-cache\r\n"
        b"Access-Control-Allow-Origin: *\r\n"
        b"Connection: close\r\n\r\n"
    )
    writer.write(header)
    await writer.drain()
    while True:
        t0 = time.monotonic()
        try:
            jpg, _, _ = await asyncio.to_thread(capture_screen_jpeg, max_w, quality)
        except Exception:
            break
        part = (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n"
            + f"Content-Length: {len(jpg)}\r\n\r\n".encode()
            + jpg
            + b"\r\n"
        )
        try:
            writer.write(part)
            await writer.drain()
        except (ConnectionResetError, BrokenPipeError, OSError):
            break
        elapsed = time.monotonic() - t0
        sleep_s = interval - elapsed
        if sleep_s > 0:
            await asyncio.sleep(sleep_s)


async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    peer = writer.get_extra_info("peername")
    sock = writer.get_extra_info("socket")
    if sock is not None:
        try:
            sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_KEEPALIVE, 1)
        except Exception:
            pass

    try:
        request = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), timeout=5.0)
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
                raw_body = await asyncio.wait_for(reader.readexactly(cl), timeout=5.0) if cl > 0 else b"{}"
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
                return

            if path.startswith("/cursor"):
                body = json.dumps(get_cursor_info()).encode("utf-8")
                resp = (
                    b"HTTP/1.1 200 OK\r\n"
                    b"Content-Type: application/json\r\n"
                    b"Cache-Control: no-store\r\n"
                    b"Access-Control-Allow-Origin: *\r\n"
                    b"Connection: close\r\n"
                    + f"Content-Length: {len(body)}\r\n\r\n".encode()
                    + body
                )
                writer.write(resp)
                await writer.drain()
                return

            if path.startswith("/screen.jpg"):
                qs = parse_qs(urlparse(path).query)
                max_w = int(qs.get("w", ["960"])[0] or "960")
                quality = int(qs.get("q", ["55"])[0] or "55")
                try:
                    jpg, ow, oh = await asyncio.to_thread(capture_screen_jpeg, max_w, quality)
                    resp = (
                        b"HTTP/1.1 200 OK\r\n"
                        b"Content-Type: image/jpeg\r\n"
                        b"Cache-Control: no-store\r\n"
                        b"Access-Control-Allow-Origin: *\r\n"
                        + f"X-Screen-Width: {ow}\r\nX-Screen-Height: {oh}\r\n".encode()
                        + f"Content-Length: {len(jpg)}\r\nConnection: close\r\n\r\n".encode()
                        + jpg
                    )
                except Exception as exc:
                    err_body = json.dumps({"ok": False, "error": str(exc)}).encode("utf-8")
                    resp = (
                        b"HTTP/1.1 503 Service Unavailable\r\n"
                        b"Content-Type: application/json\r\n"
                        b"Access-Control-Allow-Origin: *\r\n"
                        + f"Content-Length: {len(err_body)}\r\nConnection: close\r\n\r\n".encode()
                        + err_body
                    )
                writer.write(resp)
                await writer.drain()
                return

            if path.startswith("/screen.mjpeg"):
                qs = parse_qs(urlparse(path).query)
                max_w = int(qs.get("w", ["960"])[0] or "960")
                quality = int(qs.get("q", ["55"])[0] or "55")
                fps = float(qs.get("fps", ["6"])[0] or "6")
                if not HAS_PIL:
                    err_body = b'{"ok":false,"error":"Pillow no instalado"}'
                    writer.write(
                        b"HTTP/1.1 503 Service Unavailable\r\n"
                        b"Content-Type: application/json\r\n"
                        b"Access-Control-Allow-Origin: *\r\n"
                        + f"Content-Length: {len(err_body)}\r\nConnection: close\r\n\r\n".encode()
                        + err_body
                    )
                    await writer.drain()
                    return
                await stream_mjpeg(writer, max_w=max_w, quality=quality, fps=fps)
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
        safe_log(f"[+] Tablet conectada (Precision v2.6) desde {peer[0]}:{peer[1]}")
        ws_lock = asyncio.Lock()
        cursor_stream_enabled = False
        cursor_watch_task = None
        last_ws_click_ts = 0.0

        async def safe_ws_send(payload: dict):
            async with ws_lock:
                await ws_send(writer, json.dumps(payload))

        async def cursor_watcher():
            last_pos = None
            last_btn = 0
            try:
                while cursor_stream_enabled:
                    info = get_cursor_info()
                    pos = (info["x"], info["y"])
                    btn = get_mouse_buttons_mask()
                    if pos != last_pos:
                        last_pos = pos
                        await safe_ws_send({"type": "cursor", **info})
                    pressed = btn & (~last_btn)
                    if pressed and (time.monotonic() - last_ws_click_ts) > 0.18:
                        bname = "left" if (pressed & 1) else ("right" if (pressed & 2) else "middle")
                        await safe_ws_send({"type": "click_fx", "button": bname, "double": False, **info})
                    last_btn = btn
                    await asyncio.sleep(0.05)
            except (asyncio.CancelledError, ConnectionResetError, BrokenPipeError, OSError):
                pass

        await safe_ws_send({"type": "hello", "status": "connected", "tv_ip": current_tv_ip})

        while True:
            raw = await ws_recv(reader, writer)
            if raw is None:
                break
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue

            act = msg.get("action", "")
            if act == "cursor_stream":
                cursor_stream_enabled = bool(msg.get("enabled", False))
                if cursor_stream_enabled:
                    await safe_ws_send({"type": "cursor", **get_cursor_info()})
                    if cursor_watch_task is None or cursor_watch_task.done():
                        cursor_watch_task = asyncio.create_task(cursor_watcher())
                elif cursor_watch_task is not None:
                    cursor_watch_task.cancel()
                    cursor_watch_task = None
                continue

            reply = dispatch_command(msg)
            if reply:
                await safe_ws_send(reply)

            if cursor_stream_enabled and msg.get("target", "pc") == "pc":
                if act == "move":
                    await safe_ws_send({"type": "cursor", **get_cursor_info()})
                elif act in ("click", "down"):
                    last_ws_click_ts = time.monotonic()
                    await safe_ws_send({
                        "type": "click_fx",
                        "button": msg.get("button", "left"),
                        "double": bool(msg.get("double", False)),
                        **get_cursor_info(),
                    })

    except (asyncio.TimeoutError, asyncio.IncompleteReadError, ConnectionResetError, BrokenPipeError) as exc:
        safe_log(f"[-] Desconexión normal {peer}: {type(exc).__name__}")
    except Exception as exc:
        safe_log(f"[!] Error cliente {peer}: {exc}\n{traceback.format_exc()}")
    finally:
        try:
            cursor_stream_enabled = False
            if "cursor_watch_task" in locals() and cursor_watch_task is not None:
                cursor_watch_task.cancel()
        except Exception:
            pass
        try:
            writer.close()
            await writer.wait_closed()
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


def disable_quick_edit():
    if not IS_WINDOWS:
        return
    try:
        kernel32 = ctypes.windll.kernel32
        handle = kernel32.GetStdHandle(-10)
        mode = ctypes.c_ulong()
        if kernel32.GetConsoleMode(handle, ctypes.byref(mode)):
            new_mode = (mode.value & ~0x0040) | 0x0080
            kernel32.SetConsoleMode(handle, new_mode)
    except Exception:
        pass


async def main():
    disable_quick_edit()
    ip = get_local_ip()
    server = await asyncio.start_server(handle_client, "0.0.0.0", PORT)
    safe_log("=" * 60)
    safe_log("  QUARZ REMOTE v2.5 — PRECISION TRACKPAD & MULTIVENTANA")
    safe_log("=" * 60)
    safe_log(f"  IP Local Wi-Fi :  {ip}")
    safe_log(f"  Puerto         :  {PORT}")
    safe_log(f"  URL Tablet     :  http://{ip}:{PORT}")
    safe_log(f"  SendInput Size :  {ctypes.sizeof(INPUT) if IS_WINDOWS else 0} bytes")
    safe_log("=" * 60)
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        safe_log("\n[QUARZ REMOTE] Servidor detenido.")
