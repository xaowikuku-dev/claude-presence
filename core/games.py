"""Modo Libre: juegos abiertos (con la lista pública de juegos de Discord) y portadas de canciones.

- Juegos: Discord publica la lista de juegos que detecta (nombre + ejecutables). Se descarga una vez
  por semana, se guarda reducida en la carpeta de datos y se compara con los procesos abiertos.
  El icono de cada juego sale de /applications/<id>/rpc (se guarda en caché).
- Portadas: búsqueda en iTunes Search (gratis, sin cuenta), igual que Music Presence.
"""
import json
import os
import re
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

import psutil

from . import procs as procs_mod
from . import rustcore

from . import epic as epic_mod

UA = {"User-Agent": "FreePresence"}
DETECTABLE_URL = "https://discord.com/api/v9/applications/detectable"
RPC_URL = "https://discord.com/api/v9/applications/{}/rpc"
ICON_URL = "https://cdn.discordapp.com/app-icons/{}/{}.png?size=512"
REFRESH_DAYS = 7
# Id de cada reproductor en la App Store: de ahí sale su logo oficial (sin subir imágenes a Discord).
PLAYER_APP_IDS = {"apple": 1108187390, "spotify": 324684580, "youtube": 1017492454,
                  "deezer": 292738169, "tidal": 913943275, "amazon": 510855668}

# Logos propios (el icono actual de la App Store de Apple Music ya no es el rojo de siempre).
# apple-music-3.png: recortado, centrado y nota al 52 % para el círculo pequeño de Discord (los archivos -2 y viejo se conservan para versiones anteriores).
PLAYER_LOGO_OVERRIDE = {"apple": "https://claude-presence.willig.workers.dev/img/apple-music-3.png"}

# Ejecutables que nunca cuentan como juego aunque estén en la lista de Discord.
IGNORE_EXES = {"freepresence.exe", "claudepresence.exe", "claude.exe", "discord.exe", "discordcanary.exe", "discordptb.exe",
               "explorer.exe", "chrome.exe", "msedge.exe", "firefox.exe", "opera.exe", "brave.exe",
               "code.exe", "python.exe", "pythonw.exe", "node.exe", "java.exe", "javaw.exe",
               "steam.exe", "epicgameslauncher.exe", "applemusic.exe", "spotify.exe"}


def exe_base(value) -> str:
    """Nombre del ejecutable en minúsculas: «C:\\x\\Juego.EXE» -> «juego.exe»."""
    return str(value or "").strip().strip('"').replace("\\", "/").rsplit("/", 1)[-1].strip().lower()


def _get_json(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


def build_index(detectable: list) -> dict:
    """{nombre_exe: [[id, nombre, sufijo_ruta], ...]} solo con ejecutables de Windows que no son lanzadores."""
    idx = {}
    for app in detectable or []:
        for ex in app.get("executables") or []:
            if ex.get("os") != "win32" or ex.get("is_launcher"):
                continue
            path = str(ex.get("name") or "").lower().replace("\\", "/").lstrip(">")
            base = path.rsplit("/", 1)[-1]
            if not base.endswith(".exe") or base in IGNORE_EXES:
                continue
            idx.setdefault(base, []).append([str(app["id"]), str(app.get("name") or ""), path])
    return idx


def match_process(idx: dict, name: str, exe_path: str):
    """Devuelve (id, nombre) del juego si el proceso está en el índice."""
    base = (name or "").lower()
    cands = idx.get(base)
    if not cands:
        return None
    exe = (exe_path or "").lower().replace("\\", "/")
    # Si el ejecutable trae carpeta (ej. win64/cs2.exe), la ruta real debe terminar igual.
    exact = [c for c in cands if "/" in c[2] and exe.endswith("/" + c[2])]
    if exact:
        return exact[0][0], exact[0][1]
    plain = [c for c in cands if "/" not in c[2]]
    if len(plain) == 1 or (plain and len({c[0] for c in plain}) == 1):
        return plain[0][0], plain[0][1]
    return None


def visible_window_pids():
    """PIDs con alguna ventana visible (Windows). None si no se puede comprobar."""
    if os.name != "nt":
        return None
    f = rustcore.get("visible_window_pids")
    if f:
        try:
            r = set(f())
            rustcore.ok("visible_window_pids")
            return r
        except Exception:
            rustcore.failed("visible_window_pids")
    try:
        import ctypes
        from ctypes import wintypes
        user32 = ctypes.windll.user32
        pids = set()
        proc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

        def cb(hwnd, _):
            if user32.IsWindowVisible(hwnd):
                pid = wintypes.DWORD()
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                pids.add(pid.value)
            return True

        user32.EnumWindows(proc(cb), 0)
        return pids
    except Exception:
        return None


class Games:
    def __init__(self, data_dir: Path, fetch=_get_json, clock=time.time, epic_dir=None):
        self.dir = Path(data_dir)
        self._epic_dir = epic_dir
        self._epic = (0.0, [])          # (cuándo se leyó, juegos de Epic): se relee cada 5 min
        self._names = None              # nombre normalizado -> id de Discord (para el logo de los juegos de Epic)
        self.fetch = fetch
        self.clock = clock
        self._lock = threading.Lock()
        self._idx = None
        self._icons = {}
        self._covers = {}
        self._loading = False
        self._seen = {}                 # id -> momento en que se vio abierto por primera vez
        self._load_cache()

    # ---------- caché en disco ----------
    def _idx_path(self):
        return self.dir / "games_index.json"

    def _icons_path(self):
        return self.dir / "games_icons.json"

    def _covers_path(self):
        return self.dir / "covers_cache.json"

    def _load_cache(self):
        try:                                    # portadas ya encontradas: no se vuelve a buscar la misma canción
            c = json.loads(self._covers_path().read_text(encoding="utf-8"))
            self._covers = {str(k): str(v) for k, v in c.items() if str(v).startswith("https://")} if isinstance(c, dict) else {}
        except (OSError, ValueError):
            self._covers = {}
        try:
            self._icons = json.loads(self._icons_path().read_text(encoding="utf-8"))
        except (OSError, ValueError):
            self._icons = {}
        try:
            p = self._idx_path()
            data = json.loads(p.read_text(encoding="utf-8"))
            self._idx = data
            if self.clock() - p.stat().st_mtime > REFRESH_DAYS * 86400:
                self._refresh_async()
        except (OSError, ValueError):
            self._refresh_async()

    def _save(self, path, data):
        try:
            self.dir.mkdir(parents=True, exist_ok=True)
            tmp = path.with_suffix(".tmp")
            tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            os.replace(tmp, path)
        except OSError:
            pass

    def _refresh_async(self):
        with self._lock:
            if self._loading:
                return
            self._loading = True
        threading.Thread(target=self._refresh, daemon=True).start()

    def _refresh(self):
        try:
            idx = build_index(self.fetch(DETECTABLE_URL, 60))
            if idx:
                self._idx = idx
                self._names = None
                self._save(self._idx_path(), idx)
        except Exception:
            pass
        finally:
            with self._lock:
                self._loading = False

    # ---------- juego abierto ----------
    def running(self):
        """{id, name, icon, start, exe} del juego abierto (con ventana visible), o None."""
        idx = self._idx or {}
        epic = self._epic_games()
        if not idx and not epic:
            return None
        theirs = None
        try:
            visible = visible_window_pids()   # None = no se pudo saber: no se filtra
            snap = procs_mod.snapshot()
            procs_mod.prune(snap)
            for pid, _pp, pname in snap:
                # Solo se abre (y se guarda en caché) la ruta de los procesos que pueden ser un juego.
                exe = procs_mod.exe_of(pid, pname) if (epic or (pname or "").lower() in idx) else ""
                m = match_process(idx, pname, exe)
                if not m and epic:
                    m = self._match_epic(epic, exe)
                if not m:
                    continue
                # Procesos en segundo plano (Roblox con --launch-to-tray, lanzadores) no son "jugar".
                if visible is not None and pid not in visible:
                    continue
                theirs = (m, exe_base(pname))
                break
        except Exception:
            return None
        if not theirs:
            self._seen.clear()
            return None
        (gid, name), exe = theirs
        icon = "" if str(gid).startswith("epic:") else self.icon(gid)
        now = int(self.clock())
        start = self._seen.setdefault(gid, now)
        for k in list(self._seen):
            if k != gid:
                self._seen.pop(k, None)
        return {"id": gid, "name": name, "icon": icon, "start": start, "exe": exe}

    # ---------- Epic Games ----------
    def _epic_games(self):
        ts, items = self._epic
        now = self.clock()
        if now - ts > 300:
            items = epic_mod.load_manifests(self._epic_dir)
            self._epic = (now, items)
        return items

    def _match_epic(self, epic, exe_path):
        """(id, nombre) de un juego de Epic. Si Discord conoce el juego por su nombre, se usa su id (y así su logo)."""
        m = epic_mod.match_exe(epic, exe_path)
        if not m:
            return None
        app, name = m
        if self._names is None and self._idx:
            self._names = {_norm(n): i for lst in self._idx.values() for i, n, _p in lst}
        gid = (self._names or {}).get(_norm(name))
        return (gid, name) if gid else ("epic:" + app, name)

    def icon(self, gid: str) -> str:
        if gid in self._icons:
            return self._icons[gid]
        url = ""
        try:
            info = self.fetch(RPC_URL.format(gid), 10)
            if info.get("icon"):
                url = ICON_URL.format(gid, info["icon"])
        except Exception:
            return ""                 # sin internet: se vuelve a intentar en la siguiente vuelta
        self._icons[gid] = url
        self._save(self._icons_path(), self._icons)
        return url

    # ---------- logo del reproductor ----------
    def player_logo(self, platform: str) -> str:
        """Icono oficial de la app de música (App Store, vía iTunes Lookup). Vacío si no se conoce."""
        if platform in PLAYER_LOGO_OVERRIDE:
            return PLAYER_LOGO_OVERRIDE[platform]
        app_id = PLAYER_APP_IDS.get(platform or "")
        if not app_id:
            return ""
        key = "player:" + platform
        if key in self._icons:
            return self._icons[key]
        try:
            res = self.fetch(f"https://itunes.apple.com/lookup?id={app_id}", 8).get("results") or []
            url = (res[0].get("artworkUrl512") or "") if res else ""
        except Exception:
            return ""
        self._icons[key] = url
        self._save(self._icons_path(), self._icons)
        return url

    # ---------- portada de la canción ----------
    def cover(self, title: str, artist: str) -> str:
        """Portada de la canción (iTunes Search). Se elige el resultado que de verdad coincide en título y artista:
        antes se tomaba el primero y salían portadas de otra canción. Si ninguno coincide, vacío (sin portada)."""
        key = f"{title}\n{artist}".lower()
        if key in self._covers:
            return self._covers[key]
        url = ""
        try:
            q = urllib.parse.quote_plus(f"{title} {artist}".strip())
            res = self.fetch(f"https://itunes.apple.com/search?term={q}&entity=song&limit=15", 8)
            url = pick_cover(res.get("results") or [], title, artist)
        except Exception:
            return ""
        if len(self._covers) > 600:
            self._covers.clear()
        self._covers[key] = url
        if url:
            self._save(self._covers_path(), {k: v for k, v in self._covers.items() if v})
        return url


def _norm(text) -> str:
    """Sin mayúsculas, tildes, paréntesis ni «feat.»: «Canción (feat. X) [Remix]» -> «cancion»."""
    import unicodedata
    t = unicodedata.normalize("NFKD", str(text or "").lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[\(\[][^\)\]]*[\)\]]", " ", t)
    t = re.sub(r"\b(feat|ft|featuring|with)\b.*$", " ", t)
    return re.sub(r"[\W_]+", "", t)


def _artist_parts(artist) -> list:
    parts = re.split(r"\s*(?:,|&|;|/|\bx\b|\by\b|\band\b|\bfeat\.?|\bft\.?)\s*", str(artist or "").lower())
    return [n for n in (_norm(p) for p in parts) if n]


def pick_cover(items: list, title: str, artist: str) -> str:
    """De los resultados de iTunes, la portada (512x512) del que coincide en título y artista; si ninguno, vacío."""
    nt = _norm(title)
    wanted = _artist_parts(artist)
    best, best_score = "", 0
    for it in items:
        art = it.get("artworkUrl100")
        if not art:
            continue
        if "trackName" not in it and "artistName" not in it:
            score = 1                                   # sin datos para comparar: valdría el primero
        else:
            tn, an = _norm(it.get("trackName")), _norm(it.get("artistName"))
            score = 0
            if nt and tn == nt:
                score += 4
            elif nt and tn and (nt in tn or tn in nt):
                score += 2
            else:
                continue                                # el título no coincide: no es esta canción
            if wanted:
                if any(w in an or an in w for w in wanted if an):
                    score += 3
                else:
                    continue                            # otro artista con el mismo título
            else:
                score += 1
        if score > best_score:
            best, best_score = art, score
    return best.replace("100x100bb", "512x512bb") if best else ""
