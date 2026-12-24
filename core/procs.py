"""Lista de procesos barata. psutil.process_iter con exe/cmdline abre CADA proceso (800+ en un PC normal) en cada
revisión y consume mucha CPU (mitad en el kernel); aquí se usa una sola foto de Windows (pid, padre, nombre) y solo
se piden la ruta/línea de comandos de los pocos procesos que de verdad importan (con la ruta guardada en caché)."""
import os
import sys

import psutil

from . import rustcore

_exe_cache = {}          # pid -> (nombre, ruta)


def _snapshot_win():
    import ctypes
    from ctypes import wintypes

    class PE(ctypes.Structure):
        _fields_ = [("dwSize", wintypes.DWORD), ("cntUsage", wintypes.DWORD), ("th32ProcessID", wintypes.DWORD),
                    ("th32DefaultHeapID", ctypes.c_size_t), ("th32ModuleID", wintypes.DWORD),
                    ("cntThreads", wintypes.DWORD), ("th32ParentProcessID", wintypes.DWORD),
                    ("pcPriClassBase", wintypes.LONG), ("dwFlags", wintypes.DWORD),
                    ("szExeFile", ctypes.c_wchar * 260)]

    k32 = ctypes.windll.kernel32
    k32.CreateToolhelp32Snapshot.restype = wintypes.HANDLE
    k32.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
    k32.Process32FirstW.argtypes = k32.Process32NextW.argtypes = [wintypes.HANDLE, ctypes.POINTER(PE)]
    k32.CloseHandle.argtypes = [wintypes.HANDLE]
    h = k32.CreateToolhelp32Snapshot(0x2, 0)                      # TH32CS_SNAPPROCESS
    if not h or h == wintypes.HANDLE(-1).value:
        return None
    out = []
    try:
        pe = PE()
        pe.dwSize = ctypes.sizeof(PE)
        ok = k32.Process32FirstW(h, ctypes.byref(pe))
        while ok:
            out.append((pe.th32ProcessID, pe.th32ParentProcessID, pe.szExeFile))
            ok = k32.Process32NextW(h, ctypes.byref(pe))
    finally:
        k32.CloseHandle(h)
    return out


def snapshot():
    """[(pid, ppid, nombre)] de todos los procesos."""
    f = rustcore.get("process_snapshot")
    if f:
        try:
            r = f()
            if r:
                rustcore.ok("process_snapshot")
                return r
        except Exception:
            rustcore.failed("process_snapshot")
    if sys.platform == "win32":
        try:
            r = _snapshot_win()
            if r:
                return r
        except Exception:
            pass
    out = []
    for p in psutil.process_iter(["pid", "ppid", "name"]):
        i = p.info
        out.append((i["pid"], i.get("ppid") or 0, i.get("name") or ""))
    return out


def prune(snap):
    """Olvida las rutas de procesos que ya no existen."""
    live = {pid for pid, _, _ in snap}
    for pid in [k for k in _exe_cache if k not in live]:
        _exe_cache.pop(pid, None)


def exe_of(pid, name=""):
    """Ruta del ejecutable (en caché por pid+nombre); '' si no se puede leer."""
    c = _exe_cache.get(pid)
    if c and c[0] == name:
        return c[1]
    path = None
    f = rustcore.get("process_exe")
    if f:
        try:
            path = f(pid)
            rustcore.ok("process_exe")
        except Exception:
            rustcore.failed("process_exe")
    if not path:
        try:
            path = psutil.Process(pid).exe() or ""
        except Exception:
            path = ""
    _exe_cache[pid] = (name, path)
    return path


def cmdline_of(pid):
    try:
        return psutil.Process(pid).cmdline() or []
    except Exception:
        return []
