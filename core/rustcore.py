"""Acceso al módulo Rust `freepresence_core` para detección y música. Si no carga, falla 3 veces seguidas
o se define FREEPRESENCE_NO_RUST, devuelve None y cada llamador usa su código Python de siempre."""
import os
import sys

try:
    import freepresence_core as _mod
    _error = ""
except Exception as _e:
    _mod = None
    _error = str(_e)

MAX_FAILS = 3
_fails = {}


def get(name: str):
    """La función Rust `name`, o None si hay que usar Python."""
    if _mod is None or sys.platform != "win32" or os.environ.get("FREEPRESENCE_NO_RUST"):
        return None
    if _fails.get(name, 0) >= MAX_FAILS:
        return None
    return getattr(_mod, name, None)


def ok(name: str):
    _fails[name] = 0


def failed(name: str):
    _fails[name] = _fails.get(name, 0) + 1
