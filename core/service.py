"""Servicio de fondo: revisa juego, música y Claude (opcional) y mantiene la actividad de Discord."""
import threading
import time

from . import media as media_mod
from . import steam as steam_mod
from .config import Config
from .detect import Detector
from .discord import Rpc
from .presence import build_free_activity, build_own_activity


class Service:
    def __init__(self, cfg: Config, detector=None, rpc=None, media_fn=None, clock=time.time, games=None, stats=None):
        self.cfg = cfg
        self.games = games
        self.stats = stats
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
        self._steam_lock = threading.Lock()
        self.steam_read = steam_mod.read_hours      # pruebas: se sustituye
        self._had_game = False              # había un juego abierto en la revisión anterior (para leer Steam al cerrarlo)
        self._song_ts = None                # (clave de la canción, inicio, fin) que se envió a Discord
        self.rt = {
            "code": "starting", "shown": False, "detected": None, "mood": None, "activity": None,
            "music": None, "gameNow": None, "startUnix": self._start_unix, "lastCheck": 0,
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
            try:
                if self.stats is not None:
                    self.stats.close(self.clock())      # guarda el tiempo del juego que siga abierto
            except Exception:
                pass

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
            # Presence Libre: juego/música/texto propio siguen sin Claude, así que aquí no se borra nada: decide tick().

    def tick(self):
        cfg = self.cfg.all()
        with self._lock:
            if not cfg["enabled"]:
                self.clear_presence("paused", disconnect=True)
                # En pausa no se mira qué juego hay: no dejar en pantalla (ni sumando tiempo) el último que se vio.
                with self._rt_lock:
                    self.rt["gameNow"], self.rt["game"] = None, None
                    self.rt["layers"] = {**(self.rt.get("layers") or {}), "game": None}
                    self.rt["layerImg"] = {**(self.rt.get("layerImg") or {}), "game": ""}
                try:
                    if self.stats is not None:
                        self.stats.observe(None, self.clock())
                except Exception:
                    pass
                return
            now = self.clock()
            self._steam_auto(now)
            hid = cfg.get("hiddenLayers") or {}
            claude_on = bool(cfg.get("claudeEnabled", True))
            st_raw = self.detector.state(cfg, now=now) if claude_on else None    # Claude apagado: ni se mira
            np_raw = self.media_fn(cfg["musicOnly"], cfg.get("musicApps")) if cfg["showMusic"] else None
            with self._rt_lock:      # el juego se conserva hasta que _tick_free lo actualice (la tarjeta de Juegos no parpadea)
                old_l, old_i = self.rt.get("layers") or {}, self.rt.get("layerImg") or {}
            self._set(music=np_raw, layers={"claude": _claude_label(st_raw, cfg),
                                            "music": _song(np_raw) or None,
                                            "game": old_l.get("game")}, layersShown=[],
                      layerImg={"game": old_i.get("game", ""), "music": self._music_img(np_raw, cfg)})
            # Ojos del panel «Conexiones»: una fuente oculta no llega a Discord (pero se sigue viendo aquí).
            st = None if hid.get("claude") else st_raw
            np = None if hid.get("music") else np_raw
            self._tick_free(cfg, st, np, now, hid)

    def _games(self):
        if self.games is None:
            from .config import data_dir
            from .games import Games
            self.games = Games(data_dir())
        return self.games

    def _stats(self):
        if self.stats is None:
            from .gamestats import GameStats
            self.stats = GameStats(getattr(self._games(), "dir", None))   # sin carpeta (pruebas): solo en memoria
        return self.stats

    def game_stats(self):
        """Historial de juegos para la pestaña Juegos."""
        return {**self._stats().summary(), "steam": bool(self.cfg.get("steamConnected"))}

    # ---------- horas de Steam ----------
    def steam_sync(self, force=False, now=None, on_close=False):
        """Lee las horas de Steam del PC para los juegos ya registrados (como máximo cada 5 min, salvo force; on_close: mínimo 20 s).
        Devuelve {ok, error, matched, skipped}; error: nosteam | nodata | nogames."""
        steam = steam_mod
        now = self.clock() if now is None else now
        if not steam.due(self.cfg.get("steamSyncAt"), now, force, steam.CLOSE_GAP if on_close else None):
            return {"ok": True, "error": "", "matched": 0, "skipped": True}
        if not self._steam_lock.acquire(blocking=False):
            return {"ok": True, "error": "", "matched": 0, "skipped": True}
        try:
            stats = self._stats()
            names = stats.names()
            if not names:
                return {"ok": False, "error": "nogames", "matched": 0, "skipped": False}
            r = self.steam_read(names)
            if r["ok"]:
                stats.set_steam(r["matches"])
                self.cfg.update({"steamSyncAt": int(now)})
            return {"ok": r["ok"], "error": r["error"], "matched": len(r["matches"]), "skipped": False}
        finally:
            self._steam_lock.release()

    def steam_connect(self, on=True):
        """Conecta (lee ya) o desconecta Steam. Si Steam no está, no se conecta."""
        if not on:
            self.cfg.update({"steamConnected": False})
            return {"ok": True, "error": "", "matched": 0, "skipped": False}
        r = self.steam_sync(force=not self.cfg.get("steamConnected"))   # ya conectado: respeta los 5 min
        if r["ok"] or r["error"] == "nogames":
            self.cfg.update({"steamConnected": True})
        return r

    def _steam_auto(self, now):
        """Al abrir la app y cada 5 min: relee Steam en segundo plano si está conectado."""
        steam = steam_mod
        if self.cfg.get("steamConnected") and steam.due(self.cfg.get("steamSyncAt"), now) and not self._steam_lock.locked():
            threading.Thread(target=self.steam_sync, daemon=True).start()

    def _steam_on_close(self, game_raw):
        """Al cerrarse un juego: relee Steam (si está conectado) tras unos segundos, sin repetir lecturas seguidas."""
        had, self._had_game = self._had_game, bool(game_raw)
        if had and not game_raw and self.cfg.get("steamConnected"):
            def run():
                import time
                time.sleep(steam_mod.CLOSE_DELAY)
                self.steam_sync(on_close=True)
            threading.Thread(target=run, daemon=True).start()

    def clear_game_stats(self):
        self._stats().clear()

    def _music_img(self, np, cfg):
        """Imagen de la capa Música en el panel «Conexiones»: portada de la canción o, si no hay, logo del reproductor."""
        if not np or not np.get("title"):
            return ""
        try:
            g = self._games()
            url = g.cover(np.get("title", ""), np.get("artist", "")) if cfg.get("freeCovers", True) else ""
            return url or g.player_logo(np.get("platform") or "") or ""
        except Exception:
            return ""

    def _stamp(self, np, now):
        """Añade a la canción su inicio y fin (barra de progreso en Discord). Los valores se mantienen estables:
        solo cambian al cambiar de canción, saltar a otro punto o reanudar, para no reenviar la actividad cada tick."""
        if not np or not np.get("duration") or np.get("position") is None:
            self._song_ts = None
            return np
        key = (np.get("title"), np.get("artist"), round(float(np["duration"])))
        start = int(now - float(np["position"]))
        old = self._song_ts
        if old and old[0] == key and abs(old[1] - start) <= 4:
            start = old[1]
        self._song_ts = (key, start, start + int(round(float(np["duration"]))))
        return {**np, "tsStart": self._song_ts[1], "tsEnd": self._song_ts[2]}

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

    def _tick_free(self, cfg, st, np, now, hid=None):
        """Presence Libre: juego > Claude (si está activado, con la música) > música > texto propio. El nombre cambia solo."""
        games = self._games()
        game_raw = games.running() if cfg.get("freeGames", True) else None
        self._steam_on_close(game_raw)
        try:
            self._stats().observe(game_raw, now)        # tiempo jugado 
        except Exception:
            pass
        with self._rt_lock:
            self.rt["layers"] = {**(self.rt.get("layers") or {}), "game": (game_raw or {}).get("name") or None}
            self.rt["layerImg"] = {**(self.rt.get("layerImg") or {}), "game": (game_raw or {}).get("icon") or ""}
            self.rt["gameNow"] = ({"name": game_raw.get("name") or "", "icon": game_raw.get("icon") or "",
                                   "exe": game_raw.get("exe") or ""}
                                  if game_raw else None)
        game = None if (hid or {}).get("game") else game_raw
        cover = logo = ""
        if np and cfg.get("freeCovers", True):
            cover = games.cover(np.get("title", ""), np.get("artist", ""))
        if np:
            logo = games.player_logo(np.get("platform") or "")
        self._set(game=game, cover=cover, logo=logo)
        det = st.as_dict() if st else None
        if st is None and not game and not np and cfg.get("hideWhenNothing", True):
            self.clear_presence("nothing")
            self._set(music=np, game=None)
            return
        if not self._ensure_rpc(now, det):
            return
        src = (game or {}).get("id") or (st.source if st else ("music" if np else "own"))
        if src != self._cur_source:
            self._cur_source = src
            self._start_unix = int(now)
        total = self._stats().total_seconds(game["name"]) if game else None
        act, mood = build_free_activity(det, cfg, self._stamp(np, now), game, cover, self._start_unix, now, logo=logo,
                                        game_total=total)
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
        base = ["game"] if game else (["claude"] if st else [])
        self._set(code="active", shown=True, detected=det, mood=mood, activity=act, startUnix=self._start_unix,
                  layersShown=_shown(act, base, np))

    # ---------- para la interfaz ----------
    def snapshot(self):
        with self._rt_lock:
            rt = dict(self.rt)
        rt["discord"] = self.rpc.connected
        rt["discordUser"] = self.rpc.user
        return rt

    def preview(self, patch: dict):
        """Vista previa de Inicio: lo real que se mostraría ahora; si no hay nada, el texto propio."""
        cfg = {**self.cfg.all(), **(patch or {})}
        if not cfg.get("enabled", True):     # presencia en pausa: Discord no muestra nada
            return {"activity": None, "mood": None, "empty": "paused", "hidden": False,
                    "ownPreview": build_own_activity(cfg, int(self.clock()) - 60),
                    "gamePreview": self._game_preview(cfg, None, None, "", "")}
        with self._rt_lock:
            det = self.rt.get("detected")
            np = self.rt.get("music")
            start0 = self.rt.get("startUnix")
            game, cover, logo = self.rt.get("game"), self.rt.get("cover", ""), self.rt.get("logo", "")
            raw = dict(self.rt.get("layers") or {})          # lo detectado de verdad, antes de los ojos
        hid = cfg.get("hiddenLayers") or {}
        claude_on = bool(cfg.get("claudeEnabled", True))
        if not claude_on:
            det = None
        hidden_any = any(hid.get(k) and raw.get(k) for k in ("game", "music")) or bool(
            claude_on and hid.get("claude") and raw.get("claude"))
        if hid.get("claude"):
            det = None
        if hid.get("music"):
            np = None
        if hid.get("game"):
            game = None
        if not np:
            cover = logo = ""
        start = start0 or int(self.clock())
        gp = self._game_preview(cfg, game, np, cover, logo)
        gp["hidden"] = bool(hid.get("game") and raw.get("game"))     # hay juego pero su ojo está cerrado
        extra = {"gamePreview": gp}
        if det or game or np:
            act, mood = build_free_activity(det, cfg, np, game, cover, start - 60, logo=logo)
            if act:
                return {"activity": act, "mood": mood, **extra}
        if cfg.get("hideWhenNothing", True):
            # Discord no muestra nada: «activity» va vacía (la tarjeta de Inicio queda en blanco) y en
            # «ownPreview» va cómo se vería el texto propio, solo para la pestaña Personalizar.
            return {"activity": None, "mood": None, "empty": "hidden" if hidden_any else "nothing",
                    "hidden": hidden_any, "ownPreview": build_own_activity(cfg, start - 60), **extra}
        return {"activity": build_own_activity(cfg, start - 60), "mood": "own", "own": True, **extra}

    def _game_preview(self, cfg, game, np, cover, logo):
        """Vista previa de la pestaña Juegos: el juego abierto o, si no hay, uno de ejemplo, con la música real."""
        now = self.clock()
        sample = not game
        if sample:
            game = {"id": "sample", "name": "Minecraft", "icon": "", "start": int(now) - 25 * 60}
            total = 120 * 3600                                  # ejemplo: 120 h
        else:
            try:
                total = self._stats().total_seconds(game["name"])
            except Exception:
                total = 0
        try:
            act, _ = build_free_activity(None, cfg, np, game, cover, int(game["start"]), now=now, logo=logo,
                                         game_total=total)
        except Exception:
            act = None
        return {"activity": act, "sample": sample}


# ---------- panel «Conexiones» ----------
def _song(np):
    if not np or not np.get("title"):
        return ""
    return np["title"] + (" - " + np["artist"] if np.get("artist") else "")


def _claude_label(st, cfg):
    if st is None:
        return None
    return {"code": cfg.get("nameCode"), "work": cfg.get("nameWork"), "desktop": cfg.get("nameDesktop"),
            "web": cfg.get("nameWeb")}.get(st.source) or "Claude"


def _shown(act, base, np):
    """Qué fuentes salen de verdad en la actividad enviada a Discord."""
    out = list(base)
    if np and np.get("title"):
        title = str(np["title"])[:20]
        if any(title in str(v) for v in act.values()):
            out.append("music")
    return out
