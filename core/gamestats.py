"""Historial y tiempo jugado: se guarda en games_stats.json (carpeta de datos), un registro por juego.

{"version": 1, "games": {"<nombre en minúsculas>": {"name", "totalSeconds", "lastPlayed", "sessions"}}}
Se suma el tiempo entre revisiones mientras el juego sigue abierto (con tope, por si el PC se suspende) y se
guarda cada minuto, al cambiar de juego y al cerrar la app. Escritura atómica; un archivo dañado se ignora.
"""
import json
import os
import threading
from pathlib import Path

from .gamelists import is_ignored

MAX_GAP = 300          # una revisión que llegue más de 5 min después no suma el hueco (PC suspendido, app congelada)
SAVE_EVERY = 60
MAX_GAMES = 500


class GameStats:
    def __init__(self, data_dir=None):
        self.path = Path(data_dir) / "games_stats.json" if data_dir else None
        self._lock = threading.Lock()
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
                    "lastPlayed": _num(g.get("lastPlayed")), "sessions": int(_num(g.get("sessions")))}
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
                                                 "lastPlayed": 0.0, "sessions": 0})
                g["sessions"] += 1
                g["lastPlayed"] = now
                self._prune()
                self._dirty = True
            else:
                gap = now - self._cur[1]
                g = self._games[key]
                if 0 < gap <= MAX_GAP:
                    g["totalSeconds"] += gap
                g["lastPlayed"] = now
                self._cur = (key, now)
                self._dirty = True
            if self._dirty and now - self._last_save >= SAVE_EVERY:
                self._save(now)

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
    def summary(self, ignored=None, limit=10):
        """{recent: [...], top: [...], total: segundos}. Cada juego: {name, totalSeconds, lastPlayed, sessions}."""
        with self._lock:
            items = [dict(g) for g in self._games.values() if not is_ignored(ignored, g["name"])]
        items = [{**g, "totalSeconds": int(g["totalSeconds"]), "lastPlayed": int(g["lastPlayed"])} for g in items]
        recent = sorted(items, key=lambda g: g["lastPlayed"], reverse=True)[:limit]
        top = sorted(items, key=lambda g: g["totalSeconds"], reverse=True)[:limit]
        return {"recent": recent, "top": top, "total": sum(g["totalSeconds"] for g in items), "count": len(items)}

    def total_seconds(self, name):
        """Segundos jugados en total en un juego (en memoria, incluye la sesión actual hasta la última revisión)."""
        with self._lock:
            g = self._games.get(str(name or "").strip().lower())
            return int(g["totalSeconds"]) if g else 0

    def clear(self):
        with self._lock:
            self._games = {}
            self._cur = None
            self._save(0.0)


def _num(v):
    try:
        n = float(v)
    except (TypeError, ValueError):
        return 0.0
    return n if n == n and n >= 0 else 0.0
