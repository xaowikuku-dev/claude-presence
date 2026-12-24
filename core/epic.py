"""Epic Games: reconoce juegos de Epic por los manifiestos del launcher (nombre y carpeta de instalación).

Las horas jugadas de Epic no existen en la PC, así que se usan las horas propias de FreePresence.
Los manifiestos están en %ProgramData%\\Epic\\EpicGamesLauncher\\Data\\Manifests\\*.item (JSON).
"""
import json
import os
from pathlib import Path

from . import rustcore

# Procesos de ayuda que viven dentro de la carpeta del juego pero no son «jugar».
HELPERS = ("crash", "helper", "anticheat", "easyanticheat", "eac", "battleye", "beservice", "unrealcef",
           "launcher", "setup", "redist", "vc_redist", "dxsetup", "unins", "cefsub", "report", "updater", "installer")


def manifests_dir() -> Path:
    return Path(os.environ.get("ProgramData") or r"C:\ProgramData") / "Epic" / "EpicGamesLauncher" / "Data" / "Manifests"


def _norm_path(p) -> str:
    return str(p or "").strip().strip('"').replace("\\", "/").rstrip("/").lower()


def load_manifests(folder=None) -> list:
    """[{name, app, root}] de los juegos instalados con Epic (root = carpeta de instalación en minúsculas, con /)."""
    fn = rustcore.get("epic_load_manifests")
    if fn:
        try:
            r = fn(str(folder or manifests_dir()))
            rustcore.ok("epic_load_manifests")
            return r
        except Exception:
            rustcore.failed("epic_load_manifests")
    out = []
    try:
        files = sorted(Path(folder or manifests_dir()).glob("*.item"))
    except OSError:
        return out
    for f in files:
        try:
            m = json.loads(f.read_text(encoding="utf-8-sig"))
        except (OSError, ValueError):
            continue
        if not isinstance(m, dict) or m.get("bIsIncompleteInstall"):
            continue
        name, root = str(m.get("DisplayName") or "").strip(), _norm_path(m.get("InstallLocation"))
        cats = [str(c).lower() for c in (m.get("AppCategories") or [])]
        if not name or not root or (cats and "games" not in cats):
            continue
        out.append({"name": name, "app": str(m.get("AppName") or m.get("CatalogItemId") or name), "root": root})
    out.sort(key=lambda x: -len(x["root"]))     # la carpeta más específica gana
    return out


def match_exe(manifests: list, exe_path: str):
    """(app, nombre) del juego de Epic al que pertenece este ejecutable, o None."""
    exe = _norm_path(exe_path)
    if not exe:
        return None
    base = exe.rsplit("/", 1)[-1]
    if any(h in base for h in HELPERS):
        return None
    for m in manifests:
        if exe.startswith(m["root"] + "/"):
            return m["app"], m["name"]
    return None
