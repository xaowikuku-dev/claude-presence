"""Windows: instancia única, inicio con Windows, actualizaciones, utilidades."""
import ctypes
import json
import os
import re
import sys
import time
import urllib.request

RUN_KEY = r"Software\Microsoft\Windows\CurrentVersion\Run"
RUN_NAME = "FreePresence"
OLD_RUN_NAMES = ("ClaudePresence",)         # entrada de inicio de las versiones <= 1.2.1 (se limpia al arrancar)
MUTEX_NAME = "ClaudePresenceAppMutex"       # el instalador lo usa para saber si la app está abierta
SHOW_EVENT = "Local\\ClaudePresenceShow"
LANG_KEY = r"Software\ClaudePresence"       # el instalador guarda aquí el idioma elegido (InstallLang)
_mutex = None


def launch_command() -> str:
    if getattr(sys, "frozen", False):
        return f'"{sys.executable}" --minimized'
    return f'"{sys.executable}" "{os.path.abspath(sys.argv[0])}" --minimized'


def _delete_run_value(winreg, key, name):
    try:
        winreg.DeleteValue(key, name)
    except FileNotFoundError:
        pass


def migrate_autostart() -> bool:
    """Si quedaba la entrada de inicio antigua (ClaudePresence), la borra y crea la nueva con el exe actual."""
    if sys.platform != "win32":
        return False
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY) as k:
            had_old = False
            for old in OLD_RUN_NAMES:
                try:
                    winreg.QueryValueEx(k, old)
                    had_old = True
                except FileNotFoundError:
                    pass
    except OSError:
        return False
    return set_autostart(True) if had_old else False


def set_autostart(on: bool) -> bool:
    if sys.platform != "win32":
        return False
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY, 0, winreg.KEY_SET_VALUE) as k:
            if on:
                winreg.SetValueEx(k, RUN_NAME, 0, winreg.REG_SZ, launch_command())
            else:
                _delete_run_value(winreg, k, RUN_NAME)
            for old in OLD_RUN_NAMES:
                _delete_run_value(winreg, k, old)
        return True
    except OSError:
        return False


def autostart_enabled() -> bool:
    if sys.platform != "win32":
        return False
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY) as k:
            winreg.QueryValueEx(k, RUN_NAME)
            return True
    except OSError:
        return False


def acquire_single_instance() -> bool:
    """True si somos la primera instancia. Si no, avisa a la que ya corre para que se muestre."""
    if sys.platform != "win32":
        return True
    global _mutex
    k32 = ctypes.windll.kernel32
    k32.CreateMutexW.restype = ctypes.c_void_p
    _mutex = k32.CreateMutexW(None, False, MUTEX_NAME)
    if k32.GetLastError() == 183:       # ERROR_ALREADY_EXISTS
        ev = k32.OpenEventW(0x0002, False, SHOW_EVENT)
        if ev:
            k32.SetEvent(ev)
            k32.CloseHandle(ev)
        return False
    return True


def release_single_instance():
    """Suelta el aviso de «estoy abierta» para que el instalador de una actualización no espere."""
    global _mutex
    if sys.platform == "win32" and _mutex:
        ctypes.windll.kernel32.CloseHandle(ctypes.c_void_p(_mutex))
        _mutex = None


def installer_lang():
    """Idioma elegido en el instalador ("es"/"en") o None."""
    if sys.platform != "win32":
        return None
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, LANG_KEY) as k:
            v = str(winreg.QueryValueEx(k, "InstallLang")[0]).lower()
    except OSError:
        return None
    return "en" if v.startswith("en") else "es" if v.startswith("es") or v.startswith("sp") else None


def create_show_event():
    if sys.platform != "win32":
        return None
    return ctypes.windll.kernel32.CreateEventW(None, False, False, SHOW_EVENT)


def wait_show_event(handle, ms=1000) -> bool:
    return ctypes.windll.kernel32.WaitForSingleObject(handle, ms) == 0


def bring_to_front(title: str) -> bool:
    """Trae la ventana al primer plano (Windows no deja a un proceso recién lanzado robar el foco sin este truco)."""
    if sys.platform != "win32":
        return False
    try:
        import os
        from ctypes import wintypes
        u = ctypes.windll.user32
        # Solo ventanas de este proceso: una carpeta del Explorador llamada igual no debe pasar delante.
        pid, found = os.getpid(), []
        buf = ctypes.create_unicode_buffer(256)

        @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
        def _cb(h, _l):
            owner = wintypes.DWORD()
            u.GetWindowThreadProcessId(h, ctypes.byref(owner))
            if owner.value == pid:
                u.GetWindowTextW(h, buf, 256)
                if buf.value == title:
                    found.append(h)
                    return False
            return True

        u.EnumWindows(_cb, 0)
        hwnd = found[0] if found else None
        if not hwnd:
            return False
        if u.IsIconic(hwnd):
            u.ShowWindow(hwnd, 9)               # SW_RESTORE
        u.keybd_event(0x12, 0, 0, 0)            # pulsar y soltar Alt desbloquea SetForegroundWindow
        u.keybd_event(0x12, 0, 2, 0)
        u.SetWindowPos(hwnd, -1, 0, 0, 0, 0, 0x0003)   # HWND_TOPMOST sin mover ni cambiar tamaño
        u.SetWindowPos(hwnd, -2, 0, 0, 0, 0, 0x0003)   # y se quita: queda delante pero no fija
        u.SetForegroundWindow(hwnd)
        return True
    except Exception:
        return False


def parse_version(v: str):
    return tuple(int(x) for x in re.findall(r"\d+", v or "")[:3]) or (0,)


def split_notes(body: str):
    """Notas de la release: líneas «- » en español y «+ » en inglés."""
    es, en = [], []
    for line in (body or "").splitlines():
        line = line.strip()
        if line.startswith("- ") or line.startswith("* "):
            es.append(line[2:].strip())
        elif line.startswith("+ "):
            en.append(line[2:].strip())
    return es[:12], en[:12]


def _gh(url, timeout=6):
    req = urllib.request.Request(url, headers={"User-Agent": "FreePresence", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def check_update(repo: str, current: str, timeout=6):
    """Última release de GitHub. newer=True si es mayor que la instalada y trae instalador."""
    try:
        data = _gh(f"https://api.github.com/repos/{repo}/releases/latest", timeout)
    except Exception as e:
        return {"ok": False, "error": str(e)}
    tag = str(data.get("tag_name", ""))
    asset = next((a for a in data.get("assets") or []
                  if a.get("name", "").lower().endswith(".exe") and "setup" in a.get("name", "").lower()), None)
    es, en = split_notes(data.get("body") or "")
    return {"ok": True, "latest": tag.lstrip("vV"), "url": data.get("html_url", ""),
            "newer": bool(asset) and parse_version(tag) > parse_version(current),
            "notes": es, "notesEn": en,
            "download": (asset or {}).get("browser_download_url", ""), "size": (asset or {}).get("size", 0),
            "sizeMB": round((asset or {}).get("size", 0) / 1e6, 1), "digest": (asset or {}).get("digest") or ""}


def release_history(repo: str, timeout=6):
    try:
        rels = _gh(f"https://api.github.com/repos/{repo}/releases?per_page=30", timeout)
    except Exception:
        return {"ok": False, "releases": []}
    out = []
    for rel in rels:
        if rel.get("draft") or rel.get("prerelease"):
            continue
        es, en = split_notes(rel.get("body") or "")
        out.append({"version": str(rel.get("tag_name", "")).lstrip("vV"),
                    "date": rel.get("published_at") or rel.get("created_at") or "", "notes": es, "notesEn": en})
    out.sort(key=lambda x: parse_version(x["version"]), reverse=True)
    return {"ok": True, "releases": out}


def battery_status():
    """(porcentaje, conectado_a_corriente) o None si el equipo no tiene batería (o no se puede saber)."""
    if sys.platform != "win32":
        return None
    try:
        class _SPS(ctypes.Structure):
            _fields_ = [("ACLineStatus", ctypes.c_ubyte), ("BatteryFlag", ctypes.c_ubyte),
                        ("BatteryLifePercent", ctypes.c_ubyte), ("SystemStatusFlag", ctypes.c_ubyte),
                        ("BatteryLifeTime", ctypes.c_ulong), ("BatteryFullLifeTime", ctypes.c_ulong)]
        st = _SPS()
        if not ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(st)):
            return None
        if st.BatteryFlag == 128 or st.BatteryLifePercent > 100:      # sin batería / desconocido
            return None
        return int(st.BatteryLifePercent), st.ACLineStatus == 1
    except Exception:
        return None


def copy_image_to_clipboard(png: bytes) -> bool:
    """Pone un PNG en el portapapeles de Windows (formato DIB, el que entienden Paint, Discord, WhatsApp…)."""
    if sys.platform != "win32":
        return False
    try:
        import io
        from PIL import Image
        buf = io.BytesIO()
        Image.open(io.BytesIO(png)).convert("RGB").save(buf, "BMP")
        dib = buf.getvalue()[14:]                      # el DIB es el BMP sin su cabecera de archivo (14 bytes)
        u32, k32 = ctypes.windll.user32, ctypes.windll.kernel32
        k32.GlobalAlloc.restype = ctypes.c_void_p
        k32.GlobalLock.restype = ctypes.c_void_p
        k32.GlobalLock.argtypes = [ctypes.c_void_p]
        k32.GlobalUnlock.argtypes = [ctypes.c_void_p]
        u32.SetClipboardData.argtypes = [ctypes.c_uint, ctypes.c_void_p]
        h = k32.GlobalAlloc(0x0002, len(dib))          # GMEM_MOVEABLE
        if not h:
            return False
        p = k32.GlobalLock(h)
        ctypes.memmove(p, dib, len(dib))
        k32.GlobalUnlock(h)
        for _ in range(10):                            # el portapapeles puede estar ocupado un instante
            if u32.OpenClipboard(None):
                break
            time.sleep(0.05)
        else:
            return False
        try:
            u32.EmptyClipboard()
            return bool(u32.SetClipboardData(8, h))    # CF_DIB
        finally:
            u32.CloseClipboard()
    except Exception:
        return False
