"""Horas de Steam leídas del propio PC (sin cuenta ni internet): userdata\\<id>\\config\\localconfig.vdf.

Solo se usan para los juegos que FreePresence ya registró; se empareja por nombre con los appmanifest_*.acf.
"""
import re
from pathlib import Path

from . import rustcore

COOLDOWN = 5 * 60       # se vuelve a leer como máximo cada 5 min
CLOSE_GAP = 20          # al cerrar un juego: no se lee dos veces seguidas en menos de 20 s
CLOSE_DELAY = 8         # al cerrar un juego se espera unos segundos a que Steam guarde las horas
_TOKEN = re.compile(r'"((?:[^"\\]|\\.)*)"|([{}])|//[^\n]*')


def parse_vdf(text) -> dict:
    """VDF de texto -> dict anidado (claves repetidas: gana la última; ruido o archivo cortado: se devuelve lo leído)."""
    root = {}
    stack, key = [root], None
    for m in _TOKEN.finditer(str(text or "")):
        s, br = m.group(1), m.group(2)
        if s is not None:
            s = re.sub(r"\\(.)", lambda x: {"n": "\n", "t": "\t"}.get(x.group(1), x.group(1)), s)
            if key is None:
                key = s
            else:
                stack[-1][key] = s
                key = None
        elif br == "{":
            child = {}
            if key is not None:
                stack[-1][key] = child
                stack.append(child)
                key = None
            else:
                stack.append(child)
        elif br == "}":
            if len(stack) > 1:
                stack.pop()
            key = None
    return root


def _ci(d, name):
    """Subsección sin distinguir mayúsculas (Steam escribe «Software» y «steam» según la versión)."""
    if not isinstance(d, dict):
        return {}
    for k, v in d.items():
        if k.lower() == name.lower() and isinstance(v, dict):
            return v
    return {}


def playtimes(vdf: dict) -> dict:
    """{appid: minutos} de UserLocalConfigStore > Software > Valve > Steam > apps > <appid> > Playtime."""
    node = _ci(vdf, "UserLocalConfigStore")
    for name in ("Software", "Valve", "Steam", "apps"):
        node = _ci(node, name)
    out = {}
    for appid, app in node.items():
        if not isinstance(app, dict):
            continue
        for k, v in app.items():
            if k.lower() in ("playtime", "playtime_forever"):
                try:
                    mins = int(v)
                except (TypeError, ValueError):
                    continue
                if mins > 0:
                    out[str(appid)] = max(out.get(str(appid), 0), mins)
    return out


def normalize(name) -> str:
    """Nombre sin mayúsculas, símbolos ni espacios: «Hollow Knight: Silksong™» -> «hollowknightsilksong»."""
    return re.sub(r"[\W_]+", "", str(name or "").lower().replace("™", "").replace("®", ""))


def match_games(game_names, steam_names, minutes) -> dict:
    """{nombre del juego registrado: minutos}. steam_names {appid: nombre}; minutes {appid: minutos}."""
    by_norm = {}
    for appid, nm in steam_names.items():
        n = normalize(nm)
        if n and minutes.get(appid):
            by_norm[n] = max(by_norm.get(n, 0), minutes[appid])
    out = {}
    for g in game_names:
        n = normalize(g)
        if n and n in by_norm:
            out[g] = by_norm[n]
    return out


def due(last, now, force=False, gap=None) -> bool:
    """¿Toca leer? gap = tiempo mínimo desde la última lectura (por defecto COOLDOWN)."""
    gap = COOLDOWN if gap is None else gap
    return bool(force) or not last or now - float(last) >= gap or now < float(last)


def steam_path():
    """Ruta de Steam según el registro (HKCU\\Software\\Valve\\Steam, SteamPath); None si no está."""
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Valve\Steam") as k:
            p = winreg.QueryValueEx(k, "SteamPath")[0]
        p = Path(str(p))
        return p if p.is_dir() else None
    except (ImportError, OSError, ValueError):
        return None


def _read(path):
    try:
        return Path(path).read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def libraries(steam: Path) -> list:
    """Carpetas de biblioteca (steamapps\\) incluida la de Steam."""
    libs = [Path(steam) / "steamapps"]
    for entry in parse_vdf(_read(libs[0] / "libraryfolders.vdf")).get("libraryfolders", {}).values():
        p = entry.get("path") if isinstance(entry, dict) else entry if isinstance(entry, str) else None
        if p and (Path(p) / "steamapps") not in libs:
            libs.append(Path(p) / "steamapps")
    return libs


def installed_names(steam: Path) -> dict:
    """{appid: nombre} leyendo steamapps\\appmanifest_<appid>.acf de todas las bibliotecas."""
    out = {}
    for lib in libraries(steam):
        try:
            files = list(lib.glob("appmanifest_*.acf"))
        except OSError:
            continue
        for f in files:
            st = _ci(parse_vdf(_read(f)), "AppState")
            if st.get("name") and (st.get("appid") or f.stem.split("_", 1)[-1]):
                out[str(st.get("appid") or f.stem.split("_", 1)[-1])] = str(st["name"])
    return out


def local_minutes(steam: Path) -> dict:
    """{appid: minutos} del localconfig.vdf de cada usuario de este PC (gana el mayor)."""
    out = {}
    for f in sorted((Path(steam) / "userdata").glob("*/config/localconfig.vdf")) if (Path(steam) / "userdata").is_dir() else []:
        for appid, mins in playtimes(parse_vdf(_read(f))).items():
            out[appid] = max(out.get(appid, 0), mins)
    return out


def read_hours(game_names, steam=None) -> dict:
    """{"ok": bool, "error": str, "matches": {nombre: minutos}}. error: "nosteam" | "nodata"."""
    steam = steam or steam_path()
    if not steam:
        return {"ok": False, "error": "nosteam", "matches": {}}
    fn = rustcore.get("steam_read_hours")
    if fn:
        try:
            r = fn(list(game_names), str(steam))
            rustcore.ok("steam_read_hours")
            return r
        except Exception:
            rustcore.failed("steam_read_hours")
    minutes = local_minutes(steam)
    if not minutes:
        return {"ok": False, "error": "nodata", "matches": {}}
    return {"ok": True, "error": "", "matches": match_games(game_names, installed_names(steam), minutes)}
