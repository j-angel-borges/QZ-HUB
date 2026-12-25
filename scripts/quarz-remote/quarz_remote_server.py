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


async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    peer = writer.get_extra_info("peername")
    try:
        request = await reader.readuntil(b"\r\n\r\n")
        lines = request.decode("utf-8", errors="ignore").split("\r\n")
        headers = {}
        for line in lines[1:]:
            if ":" in line:
                k, v = line.split(":", 1)
                headers[k.strip().lower()] = v.strip()

        ws_key = headers.get("sec-websocket-key")
        if not ws_key:
            # Simple HTTP health check response
            body = json.dumps({"status": "ok", "service": "Quarz Remote v1.0", "tv_ip": current_tv_ip}).encode()
            resp = (
                b"HTTP/1.1 200 OK\r\n"
                b"Content-Type: application/json\r\n"
                b"Access-Control-Allow-Origin: *\r\n"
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
            elif target == "tv":
                if action == "connect":
                    ok, out = tv_connect(msg.get("ip", ""))
                    await ws_send(writer, json.dumps({"type": "tv_status", "ok": ok, "message": out, "tv_ip": current_tv_ip}))
                elif action == "key":
                    ok, out = tv_key(msg.get("key", ""))
                    if not ok:
                        await ws_send(writer, json.dumps({"type": "tv_error", "message": out}))
                elif action == "text":
                    ok, out = tv_text(msg.get("text", ""))
                    if not ok:
                        await ws_send(writer, json.dumps({"type": "tv_error", "message": out}))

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
