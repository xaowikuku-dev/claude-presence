"""Listas del usuario para los juegos (sin red ni psutil, fáciles de probar).

- ignoredGames: nombres de juego y/o ejecutables que nunca cuentan como «jugando».
- customGames: [{exe, name, image}] juegos propios; se detectan por proceso igual que los de Discord.
"""
import re

MAX_IGNORED = 200
MAX_CUSTOM = 100
MAX_NAME = 100
MAX_IMAGE = 500


def exe_base(value) -> str:
    """Nombre del ejecutable en minúsculas: «C:\\x\\Juego.EXE» -> «juego.exe». Sin extensión se añade .exe."""
    s = str(value or "").strip().strip('"').replace("\\", "/").rsplit("/", 1)[-1].strip().lower()
    if s and "." not in s:
        s += ".exe"
    return s


def clean_ignored(value) -> list:
    """Lista de textos únicos (sin distinguir mayúsculas), recortados y sin vacíos."""
    out, seen = [], set()
    for v in value if isinstance(value, (list, tuple)) else []:
        s = re.sub(r"\s+", " ", str(v or "")).strip()[:MAX_NAME]
        if s and s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)
    return out[:MAX_IGNORED]


def clean_image(value) -> str:
    s = str(value or "").strip()
    return s if s.lower().startswith("https://") and len(s) <= MAX_IMAGE and not re.search(r"\s", s) else ""


def clean_custom(value) -> list:
    """Lista de {exe, name, image} válidos y sin ejecutables repetidos."""
    out, seen = [], set()
    for v in value if isinstance(value, (list, tuple)) else []:
        if not isinstance(v, dict):
            continue
        exe = exe_base(v.get("exe"))
        if not exe or exe in seen or len(exe) > 120 or exe == ".exe":
            continue
        name = re.sub(r"\s+", " ", str(v.get("name") or "")).strip()[:MAX_NAME] or exe[:-4]
        seen.add(exe)
        out.append({"exe": exe, "name": name, "image": clean_image(v.get("image"))})
    return out[:MAX_CUSTOM]


def is_ignored(ignored, name="", exe="") -> bool:
    """¿El juego (por nombre o ejecutable) está en la lista de ignorados?"""
    if not ignored:
        return False
    keys = {str(name or "").strip().lower()}
    base = exe_base(exe) if exe else ""
    if base:
        keys.add(base)
        if base.endswith(".exe"):
            keys.add(base[:-4])
    keys.discard("")
    return any(str(i).strip().lower() in keys for i in ignored)


def custom_index(custom) -> dict:
    return {c["exe"]: c for c in clean_custom(custom)}


def add_ignored(ignored, text) -> list:
    return clean_ignored(list(ignored or []) + [text])


def remove_ignored(ignored, text) -> list:
    t = str(text or "").strip().lower()
    return [i for i in clean_ignored(ignored) if i.lower() != t]


def upsert_custom(custom, exe, name, image) -> list:
    """Añade o reemplaza (por ejecutable) un juego propio."""
    item = {"exe": exe, "name": name, "image": image}
    base = exe_base(exe)
    rest = [c for c in clean_custom(custom) if c["exe"] != base]
    return clean_custom(rest + [item])


def remove_custom(custom, exe) -> list:
    base = exe_base(exe)
    return [c for c in clean_custom(custom) if c["exe"] != base]
