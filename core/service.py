"""Servicio de fondo: revisa qué hace Claude y mantiene la actividad de Discord."""
import threading
import time

from . import media as media_mod
from .config import Config
from .detect import GRACE, Candidate, Detector
from .discord import Rpc
from .presence import build_activity, build_free_activity


class Service:
    def __init__(self, cfg: Config, detector=None, rpc=None, media_fn=None, clock=time.time, games=None):
        self.cfg = cfg
        self.games = games
        self.detector = detector or Detector()
        self.rpc = rpc or Rpc()
        self.media_fn = media_fn or media_mod.now_playing
        self.clock = clock
        self._lock = threading.RLock()      # serializa tick/liveness (trabajo lento)
        self._rt_lock = threading.Lock()    # solo para leer/escribir el estado que ve la interfaz (rápido)
        self._stop = threading.Event()
        self._wake = threading.Event()
        self._threads = []
        self._last_json = ""
        self._sent = False                  # hay una actividad nuestra puesta en Discord (refresh() no lo toca)
        self._last_try = 0.0
        self._cur_source = ""
        self._start_unix = int(clock())
        self._last_alive = None
        self.rt = {
            "code": "starting", "shown": False, "detected": None, "mood": None, "activity": None,
            "music": None, "startUnix": self._start_unix, "lastCheck": 0,
        }

    # ---------- ciclo de vida ----------
    def start(self):
        for target in (self._main_loop, self._liveness_loop):
            t = threading.Thread(target=target, daemon=True)
            t.start()
            self._threads.append(t)

    def stop(self):
        self._stop.set()
        self._wake.set()
        with self._lock:
            self.clear_presence("stopped")
            self.rpc.close()

    def refresh(self):
        """Fuerza una revisión inmediata (botón «Actualizar ahora»)."""
        self._last_json = ""
        self._last_try = 0.0
        self._wake.set()

    # ---------- bucles ----------
    def _main_loop(self):
        while not self._stop.is_set():
            try:
                self.tick()
            except Exception:
                pass
            self._wake.wait(self.cfg.get("updateSeconds"))
            self._wake.clear()

    def _liveness_loop(self):
        """Segundo reloj, más rápido: comprueba que Claude sigue abierto y limpia Discord al cerrarlo."""
        while not self._stop.wait(self.cfg.get("livenessSeconds")):
            try:
                self.liveness_tick()
            except Exception:
                pass

    # ---------- lógica ----------
    def _set(self, **kw):
        with self._rt_lock:
            self.rt.update(kw)
            self.rt["lastCheck"] = self.clock()

    def clear_presence(self, code="nothing", disconnect=False):
        """Quita nuestra actividad de Discord. Con disconnect=True además cierra la conexión, y así
        Discord la borra seguro aunque el aviso de «borrar» se pierda."""
        with self._lock:
            if self.rpc.connected and (self._sent or self._last_json):
                self.rpc.clear()
            self._sent = False
            if disconnect and self.rpc.connected:
                self.rpc.close()
            self._last_json = ""
            self._cur_source = ""
            self._set(code=code, shown=False, activity=None, detected=None, mood=None)

    def liveness_tick(self):
        cfg = self.cfg.all()
        with self._lock:
            if not cfg["enabled"]:
                return
            ps = self.detector.process_state(cfg)
            now = self.clock()
            if self._last_alive is not None and ps.alive != self._last_alive:
                self._wake.set()                        # Claude se abrió o se cerró: reaccionar ya
            self._last_alive = ps.alive
            if cfg.get("freeMode"):
                return                                  # en modo Libre, juego/música siguen sin Claude: decide tick()
            if self.rt["shown"] and not ps.alive and now - getattr(self.detector, "last_alive_ts", 0.0) > GRACE:
                self.clear_presence("nothing")

    def tick(self):
        cfg = self.cfg.all()
        with self._lock:
            if not cfg["enabled"]:
                self.clear_presence("paused", disconnect=True)
                return
            now = self.clock()
            st = self.detector.state(cfg, now=now)
            np = self.media_fn(cfg["musicOnly"], cfg.get("musicApps")) if cfg["showMusic"] else None
            self._set(music=np)
            if cfg.get("freeMode"):
                self._tick_free(cfg, st, np, now)
                return
            if st is None:
                if cfg["hideWhenNothing"]:
                    self.clear_presence("nothing")
                    self._set(music=np)
                    return
                st = Candidate("desktop", 0, "idle")

            cid = self.cfg.client_id()
            if self.rpc.connected and self.rpc.client_id != cid:
                self.rpc.close()
            if not self.rpc.connected:
                if now - self._last_try >= 15:
                    self._last_try = now
                    self.rpc.connect(cid)
                if not self.rpc.connected:
                    self._set(code="discord_off", detected=st.as_dict(), shown=False)
                    return

            if st.source != self._cur_source:
                self._cur_source = st.source
                self._start_unix = int(now)
            act, mood = build_activity(st.as_dict(), cfg, np, self._start_unix, now)
            key = repr(sorted(act.items(), key=lambda kv: kv[0]))
            if key != self._last_json:
                if self.rpc.update(act):
                    self._last_json = key
                    self._sent = True
                else:
                    self._set(code="discord_off", detected=st.as_dict(), shown=False)
                    return
            self._set(code="active", shown=True, detected=st.as_dict(), mood=mood,
                      activity=act, startUnix=self._start_unix)

    def _games(self):
        if self.games is None:
            from .config import data_dir
            from .games import Games
            self.games = Games(data_dir())
        return self.games

    def _ensure_rpc(self, now, detected):
        cid = self.cfg.client_id()
        if self.rpc.connected and self.rpc.client_id != cid:
            self.rpc.close()
        if not self.rpc.connected:
            if now - self._last_try >= 15:
                self._last_try = now
                self.rpc.connect(cid)
            if not self.rpc.connected:
                self._set(code="discord_off", detected=detected, shown=False)
                return False
        return True

    def _tick_free(self, cfg, st, np, now):
        """Modo Libre: juego > Claude > solo música. El nombre de la actividad cambia solo."""
        games = self._games()
        game = games.running() if cfg.get("freeGames", True) else None
        cover = logo = ""
        if np and cfg.get("freeCovers", True):
            cover = games.cover(np.get("title", ""), np.get("artist", ""))
        if np:
            logo = games.player_logo(np.get("platform") or "")
        self._set(game=game, cover=cover, logo=logo)
        det = st.as_dict() if st else None
        if st is None and not game and not np:
            self.clear_presence("nothing")
            self._set(music=np, game=None)
            return
        if not self._ensure_rpc(now, det):
            return
        src = (game or {}).get("id") or (st.source if st else "music")
        if src != self._cur_source:
            self._cur_source = src
            self._start_unix = int(now)
        act, mood = build_free_activity(det, cfg, np, game, cover, self._start_unix, now, logo=logo)
        if not act:
            self.clear_presence("nothing")
            return
        key = repr(sorted(act.items(), key=lambda kv: kv[0]))
        if key != self._last_json:
            if self.rpc.update(act):
                self._last_json = key
                self._sent = True
            else:
                self._set(code="discord_off", detected=det, shown=False)
                return
        self._set(code="active", shown=True, detected=det, mood=mood, activity=act, startUnix=self._start_unix)

    # ---------- para la interfaz ----------
    def snapshot(self):
        with self._rt_lock:
            rt = dict(self.rt)
        rt["discord"] = self.rpc.connected
        rt["discordUser"] = self.rpc.user
        return rt

    def preview(self, patch: dict):
        cfg = {**self.cfg.all(), **(patch or {})}
        with self._rt_lock:
            det = self.rt.get("detected")
            np = self.rt.get("music")
            start0 = self.rt.get("startUnix")
        en = (cfg.get("ui") or {}).get("lang") == "en"
        sample_np = np or ({"title": "Sample song", "artist": "Artist", "album": "Album", "platform": "apple"} if en else
                           {"title": "Canción de ejemplo", "artist": "Artista", "album": "Álbum", "platform": "apple"})
        st = det or {"source": "code", "status": "working", "model": "Opus 5.5",
                     "project": "MyProject" if en else "MiProyecto", "subagents": 2, "sessions": 1}
        start = start0 or int(self.clock())
        if cfg.get("freeMode"):
            with self._rt_lock:
                game, cover, logo = self.rt.get("game"), self.rt.get("cover", ""), self.rt.get("logo", "")
            if not np:
                cover = logo = ""
            act, mood = build_free_activity(det or (None if (game or np) else st), cfg, sample_np if (np or not game) else None,
                                            game, cover, start - 60, logo=logo)
            if act:
                return {"activity": act, "mood": mood, "sample": det is None and not game and not np}
        act, mood = build_activity(st, cfg, sample_np, start - 60)
        return {"activity": act, "mood": mood, "sample": det is None}
