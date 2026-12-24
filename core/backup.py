"""Copia de seguridad: exporta e importa la configuración y los historiales (juegos, música, racha) en un .zip."""
import json
import os
import shutil
import time
import zipfile
from pathlib import Path

from . import rustcore

FILES = ("config.json", "games_stats.json", "music_stats.json", "streak.json")
MANIFEST = "backup.json"
FORMAT = 1
MAX_FILE = 30 * 1024 * 1024
KEEP_LOCAL = ("anonId", "pendingMinutes")      # identifican esta instalación en el contador: no se importan


def default_name(now=None) -> str:
    return "FreePresence-copia-" + time.strftime("%Y-%m-%d", time.localtime(now or time.time())) + ".zip"


def export_zip(data_dir, dest, version="", now=None) -> dict:
    """Guarda en «dest» los archivos de datos que existan. Devuelve {ok, files, error}."""
    fn = rustcore.get("backup_export_zip")
    if fn:
        try:
            names = list(fn(str(data_dir), str(dest), str(version), int(now or time.time())))
            rustcore.ok("backup_export_zip")
            if not names:
                return {"ok": False, "error": "nodata", "files": []}
            return {"ok": True, "files": names, "error": ""}
        except Exception:
            rustcore.failed("backup_export_zip")
    data_dir = Path(data_dir)
    try:
        names = [n for n in FILES if (data_dir / n).is_file()]
        if not names:
            return {"ok": False, "error": "nodata", "files": []}
        tmp = str(dest) + ".tmp"
        with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr(MANIFEST, json.dumps({"app": "FreePresence", "format": FORMAT, "version": version,
                                             "created": int(now or time.time()), "files": names}))
            for n in names:
                z.write(data_dir / n, n)
        os.replace(tmp, dest)
        return {"ok": True, "files": names, "error": ""}
    except OSError as e:
        return {"ok": False, "error": "io", "detail": str(e), "files": []}


def read_zip(src) -> dict:
    """Valida el .zip y devuelve {ok, files: {nombre: bytes}} o {ok: False, error}. No escribe nada."""
    fn = rustcore.get("backup_read_zip")
    if fn:
        try:
            r = fn(str(src))
            rustcore.ok("backup_read_zip")
            if r.get("ok"):
                r["files"] = {k: bytes(v) for k, v in r["files"].items()}
            return r
        except Exception:
            rustcore.failed("backup_read_zip")
    try:
        with zipfile.ZipFile(src) as z:
            infos = {i.filename: i for i in z.infolist() if not i.is_dir()}
            if MANIFEST not in infos:
                return {"ok": False, "error": "notbackup"}
            try:
                man = json.loads(z.read(MANIFEST).decode("utf-8-sig"))
            except (ValueError, UnicodeDecodeError):
                return {"ok": False, "error": "notbackup"}
            if not isinstance(man, dict) or man.get("app") != "FreePresence" or int(man.get("format") or 0) > FORMAT:
                return {"ok": False, "error": "notbackup"}
            out = {}
            for n in FILES:
                i = infos.get(n)
                if not i:
                    continue
                if i.file_size > MAX_FILE:
                    return {"ok": False, "error": "toobig"}
                raw = z.read(n)
                try:
                    data = json.loads(raw.decode("utf-8-sig"))
                except (ValueError, UnicodeDecodeError):
                    return {"ok": False, "error": "corrupt"}
                if not isinstance(data, dict):
                    return {"ok": False, "error": "corrupt"}
                if n == "config.json":
                    for k in KEEP_LOCAL:
                        data.pop(k, None)
                    raw = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
                out[n] = raw
            if not out:
                return {"ok": False, "error": "notbackup"}
            return {"ok": True, "files": out}
    except (zipfile.BadZipFile, OSError):
        return {"ok": False, "error": "notzip"}


def apply_import(data_dir, files: dict, now=None) -> list:
    """Escribe los archivos ya validados. Antes guarda lo que había en backups/antes-de-importar-<fecha>/."""
    data_dir = Path(data_dir)
    old = data_dir / "backups" / ("antes-de-importar-" + time.strftime("%Y%m%d-%H%M%S", time.localtime(now or time.time())))
    done = []
    for n, raw in files.items():
        cur = data_dir / n
        if cur.is_file():
            old.mkdir(parents=True, exist_ok=True)
            shutil.copy2(cur, old / n)
        tmp = cur.with_suffix(".tmp")
        tmp.write_bytes(raw)
        os.replace(tmp, cur)
        done.append(n)
    return done
