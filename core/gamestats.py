"""Historial y tiempo jugado: se guarda en games_stats.json (carpeta de datos), un registro por juego.

{"version": 1, "games": {"<nombre en minúsculas>": {"name", "totalSeconds", "lastPlayed", "sessions", "icon", "steamMinutes"}}}
El icono (el mismo que Discord) se descarga una vez, en segundo plano, a icons/ y se entrega a la interfaz como data: URL.
Se suma el tiempo entre revisiones mientras el juego sigue abierto (con tope, por si el PC se suspende) y se
guarda cada minuto, al cambiar de juego y al cerrar la app. Escritura atómica; un archivo dañado se ignora.
"""
import base64
import hashlib
import json
import os
import threading
import time as _time
import urllib.request
from pathlib import Path

MAX_GAP = 300          # una revisión que llegue más de 5 min después no suma el hueco (PC suspendido, app congelada)
SAVE_EVERY = 60
MAX_GAMES = 500
MAX_ICON = 1_000_000   # bytes
ICON_RETRY = 600       # si falla la descarga, se reintenta pasados 10 min
KEEP_DAYS = 400        # el tiempo por día se guarda poco más de un año (filtros del historial)
RANGE_DAYS = {"today": 1, "3d": 3, "week": 7, "month": 30, "year": 365}   # «total» = sin filtro


def day_key(ts):
    """Día local «AAAA-MM-DD» de un instante Unix."""
    return _time.strftime("%Y-%m-%d", _time.localtime(ts))


def _fetch_bytes(url, timeout=10):
    req = urllib.request.Request(url, headers={"User-Agent": "FreePresence"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(MAX_ICON + 1)


class GameStats:
    def __init__(self, data_dir=None, fetch_bytes=_fetch_bytes):
        self.path = Path(data_dir) / "games_stats.json" if data_dir else None
        self.icons_dir = Path(data_dir) / "icons" if data_dir else None
        self._fetch = fetch_bytes
        self._icon_busy = {}        # clave -> momento del último intento (descarga en curso o fallida)
        self._icon_data = {}        # archivo -> data: URL (caché en memoria)
        self.sync = lambda fn: threading.Thread(target=fn, daemon=True).start()   # las pruebas lo hacen síncrono
        self._lock = threading.RLock()
        self._games = {}
        self._cur = None            # (clave, última vez vista) del juego abierto
        self._dirty = False
        self._last_save = 0.0
        self._load()

    # ---------- disco ----------
    def _load(self):
        if not self.path:
            return
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            games = raw.get("games") if isinstance(raw, dict) else None
            for key, g in (games or {}).items():
                if not isinstance(g, dict) or not str(g.get("name") or "").strip():
                    continue
                self._games[str(key).lower()] = {
                    "name": str(g["name"])[:100], "totalSeconds": _num(g.get("totalSeconds")),
                    "lastPlayed": _num(g.get("lastPlayed")), "sessions": int(_num(g.get("sessions"))),
                    "icon": str(g.get("icon") or "")[:80], "steamMinutes": int(_num(g.get("steamMinutes"))),
                    "daily": {str(d)[:10]: _num(v) for d, v in (g.get("daily") or {}).items() if _num(v) > 0}
                    if isinstance(g.get("daily"), dict) else {}}
        except (OSError, ValueError, AttributeError, TypeError):
            self._games = {}

    def _save(self, now):
        self._last_save = now
        self._dirty = False
        if not self.path:
            return
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(json.dumps({"version": 1, "games": self._games}, ensure_ascii=False), encoding="utf-8")
            os.replace(tmp, self.path)
        except OSError:
            pass

    # ---------- seguimiento ----------
    def observe(self, game, now):
        """Llamar en cada revisión con el juego abierto ({name,...}) o None. Suma el tiempo transcurrido."""
        with self._lock:
            key = str((game or {}).get("name") or "").strip().lower() if game else ""
            if self._cur and (not key or self._cur[0] != key):
                self._save(now)                       # el juego anterior se cerró: queda guardado
                self._cur = None
            if not key:
                return
            if self._cur is None:
                self._cur = (key, now)
                g = self._games.setdefault(key, {"name": str(game["name"]).strip()[:100], "totalSeconds": 0.0,
                                                 "lastPlayed": 0.0, "sessions": 0, "icon": "", "steamMinutes": 0,
                                                 "daily": {}})
                g["sessions"] += 1
                g["lastPlayed"] = now
                self._prune()
                self._dirty = True
            else:
                gap = now - self._cur[1]
                g = self._games[key]
                if 0 < gap <= MAX_GAP:
                    g["totalSeconds"] += gap
                    d = g.setdefault("daily", {})
                    k = day_key(now)
                    d[k] = d.get(k, 0.0) + gap
                    if len(d) > KEEP_DAYS:
                        for old in sorted(d)[:len(d) - KEEP_DAYS]:
                            d.pop(old, None)
                g["lastPlayed"] = now
                self._cur = (key, now)
                self._dirty = True
            self._want_icon(key, game, now)
            if self._dirty and now - self._last_save >= SAVE_EVERY:
                self._save(now)

    # ---------- iconos ----------
    def _want_icon(self, key, game, now):
        """La primera vez que se juega un juego, descarga su icono (el de Discord) en segundo plano."""
        url = str(game.get("icon") or "")
        g = self._games[key]
        if not self.icons_dir or not url.startswith("https://") or len(url) > 500:
            return
        if g.get("icon") and (self.icons_dir / g["icon"]).exists():
            return
        if now - self._icon_busy.get(key, -ICON_RETRY) < ICON_RETRY:
            return
        self._icon_busy[key] = now
        self.sync(lambda: self._download_icon(key, url))

    def _download_icon(self, key, url):
        try:
            data = self._fetch(url)
            if not data or len(data) > MAX_ICON or not (data[:4] in (b"\x89PNG", b"RIFF") or data[:3] == b"\xff\xd8\xff"):
                return
            ext = "png" if data[:4] == b"\x89PNG" else "webp" if data[:4] == b"RIFF" else "jpg"
            name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:16] + "." + ext
            self.icons_dir.mkdir(parents=True, exist_ok=True)
            tmp = self.icons_dir / (name + ".tmp")
            tmp.write_bytes(data)
            os.replace(tmp, self.icons_dir / name)
            with self._lock:
                if key in self._games:
                    self._games[key]["icon"] = name
                    self._dirty = True
                    self._save(self._last_save)
        except Exception:
            pass

    def _icon_url(self, name):
        if not name or not self.icons_dir:
            return ""
        if name not in self._icon_data:
            try:
                data = (self.icons_dir / name).read_bytes()
            except OSError:
                return ""
            mime = {"png": "png", "webp": "webp"}.get(name.rsplit(".", 1)[-1], "jpeg")
            self._icon_data[name] = f"data:image/{mime};base64," + base64.b64encode(data).decode("ascii")
        return self._icon_data[name]

    # ---------- Steam ----------
    def names(self):
        with self._lock:
            return [g["name"] for g in self._games.values()]

    def set_steam(self, matches):
        """matches {nombre del juego: minutos en Steam}. Solo se guardan juegos ya registrados."""
        with self._lock:
            for g in self._games.values():
                g["steamMinutes"] = int(matches.get(g["name"], g.get("steamMinutes", 0)) or 0)
            self._save(self._last_save)

    def close(self, now):
        """La app se apaga: guarda lo que haya (el juego que siga abierto ya está sumado hasta la última revisión)."""
        with self._lock:
            self._cur = None
            if self._dirty:
                self._save(now)

    def _prune(self):
        if len(self._games) > MAX_GAMES:
            old = sorted(self._games, key=lambda k: self._games[k]["lastPlayed"])
            for k in old[:len(self._games) - MAX_GAMES]:
                self._games.pop(k, None)

    # ---------- lectura / borrado ----------
    def summary(self, limit=10, rng="total", steam=False, now=None):
        """{recent, top, total (segundos del periodo), count}. rng: today | 3d | week | month | year | total.
        Cada juego: {name, totalSeconds (siempre el total de FreePresence), periodSeconds (el del periodo), lastPlayed,
        sessions, steamMinutes}. Con steam=True el periodo «total» cuenta también las horas de Steam: sin sumarlas
        dos veces (Steam ya incluye lo que se jugó con la app abierta), vale el mayor de los dos. Steam no guarda
        horas por día, así que los demás periodos solo cuentan el tiempo medido por FreePresence."""
        now = _time.time() if now is None else now
        with self._lock:
            items = [dict(g, daily=dict(g.get("daily") or {})) for g in self._games.values()]
        days = RANGE_DAYS.get(rng)
        keys = {day_key(now - i * 86400) for i in range(days)} if days else None
        out = []
        for g in items:
            fp = g["totalSeconds"] if keys is None else sum(v for d, v in g["daily"].items() if d in keys)
            if keys is not None and fp <= 0:
                continue
            per = max(fp, g["steamMinutes"] * 60) if (steam and keys is None) else fp
            out.append({**{k: v for k, v in g.items() if k != "daily"}, "totalSeconds": int(g["totalSeconds"]),
                        "periodSeconds": int(per), "lastPlayed": int(g["lastPlayed"]),
                        "icon": self._icon_url(g.get("icon"))})
        recent = sorted(out, key=lambda g: g["lastPlayed"], reverse=True)[:limit]
        top = sorted(out, key=lambda g: g["periodSeconds"], reverse=True)[:limit]
        return {"recent": recent, "top": top, "total": sum(g["periodSeconds"] for g in out), "count": len(out),
                "range": rng if days else "total"}

    def total_seconds(self, name, steam=False):
        """Segundos jugados en total en un juego (en memoria, incluye la sesión actual hasta la última revisión).
        steam=True: si Steam tiene más horas, vale ese número (ver summary)."""
        with self._lock:
            g = self._games.get(str(name or "").strip().lower())
            if not g:
                return 0
            return int(max(g["totalSeconds"], g["steamMinutes"] * 60) if steam else g["totalSeconds"])

    def clear(self):
        with self._lock:
            self._games = {}
            self._cur = None
            self._icon_busy, self._icon_data = {}, {}
            self._save(0.0)
            if self.icons_dir:
                for f in self.icons_dir.glob("*"):
                    try:
                        f.unlink()
                    except OSError:
                        pass


def _num(v):
    try:
        n = float(v)
    except (TypeError, ValueError):
        return 0.0
    return n if n == n and n >= 0 else 0.0
