"""Servicio de fondo: revisa juego, música y Claude (opcional) y mantiene la actividad de Discord."""
import random
import threading
import time

from . import media as media_mod
from . import system as system_mod
from . import usage as usage_mod
from . import steam as steam_mod
from . import lyrics as lyrics_mod
from .config import Config
from .detect import Detector
from .discord import Rpc
from .presence import build_free_activity, has_native_presence, build_own_activity, fmt_duration


class Service:
    def __init__(self, cfg: Config, detector=None, rpc=None, media_fn=None, clock=time.time, games=None, stats=None, music=None, streak=None,
                 battery_fn=None, rng=None):
        self.cfg = cfg
        self.games = games
        self.stats = stats
        self.music = music
        self.streak = streak
        self.battery_fn = battery_fn or system_mod.battery_status
        self._bat = (-1e9, None)            # (cuándo se leyó la batería, resultado): se lee cada 30 s
        self._rng = rng or random.Random()
        self._perf = False                  # modo Rendimiento (la app mide su propia CPU y se frena sola)
        self._cpu_last = None
        self._cpu_hi = self._cpu_lo = 0
        self._idle_ticks = 0                # revisiones seguidas sin nada que mostrar (para espaciar el escaneo)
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
        self.lyrics = None                  # letras (pestaña Letras), se crea al usarse
        self._lyric_next = None             # segundos hasta la próxima línea de la letra (Letra en Discord)
        self._ly_read = -1e9                # última lectura fresca de la posición para la pestaña Letras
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
            for st in (self.music, self.streak):
                try:
                    if st is not None:
                        st.close(self.clock())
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
            self._wake.wait(self._interval())
            self._wake.clear()

    def _interval(self):
        """Segundos hasta la próxima revisión: lo normal (Avanzado) y, tras un rato sin nada que mostrar, 3 veces más
        (máximo 15 s) para gastar menos CPU en reposo. «Actualizar ahora» y los cambios de Claude despiertan al instante."""
        base = self.cfg.get("updateSeconds")
        if self._perf:
            base = max(base, 20)                       # Rendimiento: pocas revisiones, sin ráfagas
        if self.cfg.get("batterySaver") and self._low_battery():
            base = max(base, 15)                       # Ahorro automático con batería baja
        if self._lyric_next is not None and not self._perf:
            # Letra en Discord: despertar al cambiar de línea, pero nunca más de una vez cada 5 s (límite de Discord)
            return max(5.0, min(float(base), self._lyric_next + 0.3))
        return min(max(base, base * 3), max(base, 15)) if self._idle_ticks >= 6 else base

    def _low_battery(self):
        """Batería por debajo del 20 % y sin cargador (se mira cada 30 s)."""
        now = self.clock()
        if now - self._bat[0] > 30:
            try:
                self._bat = (now, self.battery_fn())
            except Exception:
                self._bat = (now, None)
        st = self._bat[1]
        return bool(st and st[0] < 20 and not st[1])

    def in_dnd(self, cfg=None, now=None):
        """«No molestar por horario»: dentro de la franja elegida (puede cruzar la medianoche) Discord no muestra nada."""
        cfg = cfg or self.cfg.all()
        if not cfg.get("dndEnabled"):
            return False
        a, b = _minutes(cfg.get("dndFrom"), 0), _minutes(cfg.get("dndTo"), 420)
        if a == b:
            return False
        lt = time.localtime(self.clock() if now is None else now)
        cur = lt.tm_hour * 60 + lt.tm_min
        return a <= cur < b if a < b else (cur >= a or cur < b)

    def flush_data(self):
        """Guarda ya los historiales en disco (antes de exportar o importar una copia de seguridad)."""
        now = self.clock()
        with self._lock:
            for st in (self.stats, self.music, self.streak):
                try:
                    if st is not None:
                        st.close(now)
                except Exception:
                    pass

    def replace_data(self, fn):
        """Cambia los archivos de datos (importar copia) sin que el servicio vuelva a guardar lo viejo encima."""
        with self._lock:
            r = fn()
            self.stats = self.music = self.streak = None      # se vuelven a leer del disco al usarlos
            return r

    def _liveness_loop(self):
        """Segundo reloj, más rápido: comprueba que Claude sigue abierto y limpia Discord al cerrarlo."""
        while not self._stop.wait(max(self.cfg.get("livenessSeconds"), 15) if self._perf else self.cfg.get("livenessSeconds")):
            try:
                self._watch_cpu()
                self.liveness_tick()
            except Exception:
                pass

    def _watch_cpu(self):
        """Mide la CPU de la propia app. Más de ~8 % de un núcleo durante 3 medidas seguidas → modo Rendimiento;
        por debajo de ~2 % durante 6 medidas (con margen para no oscilar) → vuelve a lo normal."""
        try:
            import psutil
            t = psutil.Process().cpu_times()
            now, cpu = time.time(), t.user + t.system
            last, self._cpu_last = self._cpu_last, (now, cpu)
            if not last or now - last[0] < 1:
                return
            pct = (cpu - last[1]) / (now - last[0]) * 100
            if not self.cfg.get("autoPerformance", True):
                self._perf = False
                return
            self._cpu_hi = self._cpu_hi + 1 if pct > 8 else 0
            self._cpu_lo = self._cpu_lo + 1 if pct < 2 else 0
            if not self._perf and self._cpu_hi >= 3:
                self._perf, self._cpu_lo = True, 0
            elif self._perf and self._cpu_lo >= 6:
                self._perf, self._cpu_hi = False, 0
            with self._rt_lock:
                self.rt["perfMode"] = self._perf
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
            if not cfg["enabled"] or not cfg.get("claudeEnabled", True):
                return                                  # sin Claude que vigilar no se escanean los procesos cada 3 s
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
                self._idle_ticks = 6
                self._lyric_next = None
                self._track(None, None, False, self.clock(), cfg)
                return
            now = self.clock()
            self._steam_auto(now)
            hid = cfg.get("hiddenLayers") or {}
            claude_on = bool(cfg.get("claudeEnabled", True))
            st_raw = self.detector.state(cfg, now=now) if claude_on else None    # Claude apagado: ni se mira
            np_raw = self.media_fn(cfg["musicOnly"], cfg.get("musicApps")) if cfg["showMusic"] else None
            with self._rt_lock:      # el juego se conserva hasta que _tick_free lo actualice (la tarjeta de Juegos no parpadea)
                old_l, old_i = self.rt.get("layers") or {}, self.rt.get("layerImg") or {}
            if np_raw and cfg.get("lyricsShow", True):
                try:
                    self._lyrics().get(np_raw.get("title"), np_raw.get("artist", ""), np_raw.get("album", ""),
                                       np_raw.get("duration") or 0)          # en segundo plano; queda en caché
                except Exception:
                    pass
            self._set(music=np_raw, musicAt=now, layers={"claude": _claude_label(st_raw, cfg),
                                            "music": _song(np_raw) or None,
                                            "game": old_l.get("game")}, layersShown=[],
                      layerImg={"game": old_i.get("game", ""), "music": self._music_img(np_raw, cfg)})
            # Ojos del panel «Conexiones»: una fuente oculta no llega a Discord (pero se sigue viendo aquí).
            st = None if hid.get("claude") else st_raw
            np = None if hid.get("music") else np_raw
            self._tick_free(cfg, st, np, now, hid, self.in_dnd(cfg, now))
            self._track(np_raw, st_raw, self.rt.get("code") == "active", now, cfg)
            busy = bool(self.rt.get("game") or np_raw or st_raw or self.rt.get("code") == "active")
            self._idle_ticks = 0 if busy else self._idle_ticks + 1

    def _track(self, np_raw, st_raw, active, now, cfg):
        """Historial de música y racha de días con presencia (los dos son locales y se guardan en la carpeta de datos)."""
        try:
            cover = ""
            if np_raw and cfg.get("freeCovers", True):
                cover = self._games().cover(np_raw.get("title", ""), np_raw.get("artist", ""))
            self._music().observe(np_raw if cfg.get("showMusic") else None, now, cover)
        except Exception:
            pass
        try:
            self._streak().observe(bool(active), now)
        except Exception:
            pass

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

    def _music(self):
        if self.music is None:
            from .musicstats import MusicStats
            self.music = MusicStats(getattr(self._games(), "dir", None))
        return self.music

    def _lyrics(self):
        if self.lyrics is None:
            self.lyrics = lyrics_mod.Lyrics(self.cfg.path.parent / "lyrics", clock=self.clock)
        return self.lyrics

    def _lyric_np(self, cfg, np, st, game):
        """Letra en Discord: añade a la canción la línea que suena (solo música, sin juego ni Claude)."""
        self._lyric_next = None
        if not np or game or st or not cfg.get("lyricsDiscord") or not cfg.get("lyricsShow", True):
            return np
        try:
            ly = self._lyrics()
            d = ly.cached(np.get("title"), np.get("artist", ""))
            if not d or d.get("status") != "synced":
                return np
            pos = np.get("position")
            self._lyric_next = lyrics_mod.next_change(d["lines"], pos)
            line = ly.current_line(np)
            return {**np, "lyric": line} if line else np
        except Exception:
            return np

    def lyrics_state(self, have=""):
        """Pestaña Letras: canción, posición, letra y colores de la portada."""
        cfg = self.cfg.all()
        ly = self._lyrics()
        out = {"saved": ly.saved_count(), "source": "LRCLIB"}
        if not cfg.get("lyricsShow", True):
            return {**out, "state": "off"}
        with self._rt_lock:
            np, at, game = self.rt.get("music"), self.rt.get("musicAt") or self.clock(), self.rt.get("gameNow")
            cover, logo = self.rt.get("cover") or "", self.rt.get("logo") or ""
        if game:
            return {**out, "state": "game", "game": game.get("name") or ""}
        now = self.clock()
        if np and not self._perf and now - self._ly_read >= 3:     # posición fresca (para seguir la letra al saltar)
            self._ly_read = now
            try:
                fresh = self.media_fn(cfg["musicOnly"], cfg.get("musicApps"))
                if fresh and fresh.get("title") == np.get("title"):
                    np, at = fresh, now
                    with self._rt_lock:
                        self.rt["music"], self.rt["musicAt"] = fresh, now
            except Exception:
                pass
        if not np or not np.get("title"):
            return {**out, "state": "idle"}
        pos = np.get("position")
        if pos is not None:
            pos = min(float(np.get("duration") or pos), float(pos) + max(0.0, now - at))
        d = ly.get(np.get("title"), np.get("artist", ""), np.get("album", ""), np.get("duration") or 0)
        status = d.get("status", "none")
        if status == "plain" and cfg.get("lyricsSyncedOnly"):
            status = "plain_hidden"
        key = lyrics_mod._key(np.get("title"), np.get("artist", "")) + ":" + status
        if not cover and cfg.get("freeCovers", True):
            try:
                cover = self._games().cover(np.get("title", ""), np.get("artist", ""))
            except Exception:
                cover = ""
        res = {**out, "state": "ok", "title": np.get("title"), "artist": np.get("artist", ""), "album": np.get("album", ""),
               "platform": np.get("platform") or "other", "cover": cover, "logo": logo, "position": pos,
               "duration": np.get("duration") or 0, "status": status, "key": key, "palette": ly.palette(cover),
               "discord": bool(cfg.get("lyricsDiscord")), "lyricNow": ly.current_line({**np, "position": pos})}
        if key != have:
            res["lines"] = (d.get("lines") or []) if status == "synced" else []
            res["plain"] = d.get("plain", "") if status == "plain" else ""
        return res

    def release_lyrics(self):
        if self.lyrics is not None:
            self.lyrics.release()

    def clear_lyrics(self):
        self._lyrics().clear()

    def _streak(self):
        if self.streak is None:
            from .streak import Streak
            self.streak = Streak(getattr(self._games(), "dir", None))
        return self.streak

    def music_stats(self, rng=None):
        """Artistas más escuchados y últimas canciones (pestaña Música); el filtro se recuerda."""
        if rng is not None and rng != self.cfg.get("musicRange"):
            self.cfg.update({"musicRange": rng})
        return self._music().summary(rng=self.cfg.get("musicRange"))

    def clear_music_stats(self):
        self._music().clear()

    def streak_summary(self):
        return self._streak().summary(self.clock())

    def usage_summary(self, rng=None):
        """Estadísticas de uso (Avanzado): presencia por día, juegos y artistas del periodo, racha. El filtro se recuerda."""
        if rng is not None and rng in usage_mod.RANGES and rng != self.cfg.get("usageRange"):
            self.cfg.update({"usageRange": rng})
        return usage_mod.summary(self._streak(), self._stats(), self._music(), self.cfg.get("usageRange"), self.clock(),
                                 steam=self._steam_total())

    def game_names(self):
        """Juegos del historial (nombre e icono) para elegir su privacidad en Avanzado. No cambia el filtro de la pestaña Juegos."""
        return [{"name": g["name"], "icon": g.get("icon") or ""} for g in self._stats().summary(limit=200, rng="total")["top"]]

    def game_stats(self, rng=None):
        """Historial de juegos para la pestaña Juegos (filtro de periodo recordado en la configuración)."""
        if rng is None:
            rng = self.cfg.get("gameRange")
        elif rng != self.cfg.get("gameRange"):
            self.cfg.update({"gameRange": rng})
        rng = self.cfg.get("gameRange")
        return {**self._stats().summary(rng=rng, steam=self._steam_total()), "steam": bool(self.cfg.get("steamConnected")),
                "withSteam": self._steam_total()}

    def _steam_total(self):
        """«Mostrar horas totales de juego» activo (y Steam conectado): los totales incluyen las horas de Steam."""
        return bool(self.cfg.get("showGameTotal") and self.cfg.get("steamConnected"))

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

    def _tick_free(self, cfg, st, np, now, hid=None, dnd=False):
        """Presence Libre: juego > Claude (si está activado, con la música) > música > texto propio. El nombre cambia solo."""
        self._lyric_next = None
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
            self.rt["gameNative"] = bool(game_raw and has_native_presence(game_raw.get("name"), cfg))
            self.rt["gameNow"] = ({"name": game_raw.get("name") or "", "icon": game_raw.get("icon") or "",
                                   "exe": game_raw.get("exe") or ""}
                                  if game_raw else None)
        priv = (cfg.get("gamePrivacy") or {}).get(str((game_raw or {}).get("name") or "").strip().lower())
        game = None if ((hid or {}).get("game") or priv == "hide") else game_raw
        if game and priv == "anon":
            game = {**game, "anon": True, "icon": ""}        # «Jugando» sin nombre (el historial sigue guardando el juego)
        cover = logo = ""
        if np and cfg.get("freeCovers", True):
            cover = games.cover(np.get("title", ""), np.get("artist", ""))
        if np:
            logo = games.player_logo(np.get("platform") or "")
        self._set(game=game, cover=cover, logo=logo)
        if dnd:                                              # No molestar: nada en Discord (el historial sigue igual)
            self.clear_presence("dnd")
            self._set(music=np, game=None, layersShown=[])
            return
        det = st.as_dict() if st else None
        if st is None and not game and not np and cfg.get("hideWhenNothing", True):
            self.clear_presence("nothing")
            self._set(music=np, game=None)
            return
        if game and not game.get("anon") and cfg.get("nativeHideCard") and has_native_presence(game.get("name"), cfg):
            self.clear_presence("native")                    # el juego ya muestra su tarjeta: la nuestra se oculta
            self._set(music=np, layersShown=[])
            return
        if not self._ensure_rpc(now, det):
            return
        src = (game or {}).get("id") or (st.source if st else ("music" if np else "own"))
        if src != self._cur_source:
            self._cur_source = src
            self._start_unix = int(now)
        total = self._stats().total_seconds(game["name"], steam=self._steam_total()) if game and not game.get("anon") else None
        np_send = self._lyric_np(cfg, self._stamp(np, now), st, game)
        act, mood = build_free_activity(det, cfg, np_send, game, cover, self._start_unix, now, logo=logo,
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
        if self.in_dnd(cfg):                 # No molestar: Discord no muestra nada en este horario
            return {"activity": None, "mood": None, "empty": "dnd", "hidden": False,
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
                    "hidden": hidden_any, "ownPreview": build_own_activity(cfg, start - 60),
                    "examples": self._examples(cfg), **extra}
        return {"activity": build_own_activity(cfg, start - 60), "mood": "own", "own": True, **extra}

    def _examples(self, cfg):
        """Vista previa viva: con nada que mostrar, 6 presence de ejemplo en orden al azar. Usan tus juegos, tu música y su
        plataforma reales (un juego, una canción y una plataforma al azar, sin repetir seguidos); si aún no tienes
        historial, 5 juegos y varias canciones de muestra. Respetan las opciones de la app."""
        now, rnd, en = self.clock(), self._rng, self.cfg.lang() == "en"
        try:
            games = [{"name": g["name"], "icon": g.get("icon") or "", "total": g["totalSeconds"]}
                     for g in self._stats().summary(limit=30, steam=self._steam_total())["top"]] if cfg.get("freeGames", True) else []
            songs = [{"title": x["title"], "artist": x["artist"], "album": x["album"], "platform": x["platform"] or "apple",
                      "cover": x["cover"]} for x in self._music().summary(rng="total", limit=0, recent=40)["recent"]
                     ] if cfg.get("showMusic", True) else []
        except Exception:
            games, songs = [], []
        if not games and cfg.get("freeGames", True):
            games = [{"name": n, "icon": "img/demo/" + f, "total": h * 3600} for n, f, h in DEMO_GAMES]
        if not songs and cfg.get("showMusic", True):
            songs = [dict(x, album="", cover="") for x in DEMO_SONGS]
        last = {"game": None, "song": None}

        def pick(pool, kind):
            if not pool:
                return None
            cands = [x for x in pool if x.get("name", x.get("title")) != last[kind]] or pool
            x = rnd.choice(cands)
            last[kind] = x.get("name", x.get("title"))
            return x

        def mk_np(song, with_progress=False):
            if not song:
                return None
            np = {"title": song["title"], "artist": song["artist"], "album": song.get("album", ""), "platform": song["platform"]}
            if with_progress:
                dur, pos = rnd.randint(170, 240), rnd.randint(20, 120)
                np.update(duration=dur, position=pos, tsStart=int(now) - pos, tsEnd=int(now) - pos + dur)
            return np

        def mk_game(g, total=False):
            return {"id": "ex:" + g["name"], "name": g["name"], "icon": g["icon"], "start": int(now) - rnd.randint(8, 90) * 60}

        def logo_of(np):
            from .games import PLAYER_LOGO_OVERRIDE
            return PLAYER_LOGO_OVERRIDE.get(np["platform"], "") if np else ""

        def run(c, st, np, game, cover, total=None, own=False):
            if own:
                return build_own_activity(c, int(now) - 60), "own"
            return build_free_activity(st, c, np, game, cover, int(now) - 60, now=now, logo=logo_of(np), game_total=total)

        base = {**cfg, "showMusic": True, "musicWhileGaming": True, "freeCovers": True}
        out = []

        def add(kind, act_mood, game=None, song=None, np=None):
            act, mood = act_mood
            if act:
                out.append({"activity": act, "mood": mood, "meta": {
                    "kind": kind, "name": act.get("name") or "", "game": (game or {}).get("name", ""),
                    "music": _song(np) if np else "", "platform": np["platform"] if np else ""}})

        if games:
            g = pick(games, "game")
            sg = pick(songs, "song")
            np = mk_np(sg)
            add("game_music", run({**base, "showGameTotal": False}, None, np, mk_game(g), (sg or {}).get("cover", "")), g, sg, np)
            g = pick(games, "game")
            sg = pick(songs, "song")
            np = mk_np(sg)
            add("game_total", run({**base, "showGameTotal": True, "gameDetails": "", "gameState": ""}, None, np, mk_game(g),
                                  (sg or {}).get("cover", ""), total=max(g["total"], 3600 * rnd.randint(2, 300))), g, sg, np)
        if songs:
            sg = pick(songs, "song")
            np = mk_np(sg, True)
            add("music", run(base, None, np, None, sg.get("cover", "")), None, sg, np)
        if cfg.get("claudeEnabled", True):
            sg = pick(songs, "song")
            np = mk_np(sg)
            st = {"source": "code", "status": "working", "model": "Opus 5.5", "project": "MyProject" if en else "MiProyecto",
                  "subagents": 0, "sessions": 1}
            add("claude", run(base, st, np, None, (sg or {}).get("cover", "")), None, sg, np)
        if games:
            g = pick(games, "game")
            sg = pick(songs, "song")
            np = mk_np(sg)
            txt = {"gameDetails": "{game} · {time}", "gameState": "♪ {title} - {artist} · {platform}", "showGameTotal": False}
            add("game_text", run({**base, **txt}, None, np, mk_game(g), (sg or {}).get("cover", "")), g, sg, np)
        own = {**cfg, "ownName": "", "ownDetails": "My status" if en else "Mi estado", "ownState": "Hanging out" if en else "Pasando el rato",
               "showButton": True, "buttonLabel": cfg.get("buttonLabel") or "Descargar FreePresence",
               "buttonUrl": cfg.get("buttonUrl") or "https://claude-presence.willig.workers.dev", "showElapsed": True}
        add("custom", run(own, None, None, None, "", own=True))
        rnd.shuffle(out)
        return out

    def _game_preview(self, cfg, game, np, cover, logo):
        """Vista previa de la pestaña Juegos: el juego abierto o, si no hay, uno de ejemplo, con la música real."""
        now = self.clock()
        sample = not game
        if sample:
            game = {"id": "sample", "name": "Minecraft", "icon": "img/demo/minecraft.png", "start": int(now) - 25 * 60}
            total = 120 * 3600                                  # ejemplo: 120 h
        else:
            try:
                total = self._stats().total_seconds(game["name"], steam=self._steam_total())
            except Exception:
                total = 0
        try:
            act, _ = build_free_activity(None, cfg, np, game, cover, int(game["start"]), now=now, logo=logo,
                                         game_total=total)
        except Exception:
            act = None
        return {"activity": act, "sample": sample}


def _minutes(hhmm, default):
    try:
        h, m = str(hhmm).split(":")
        return int(h) * 60 + int(m)
    except (ValueError, TypeError):
        return default


# Ejemplos de la vista previa (sin historial): juegos con su logo incluido en la app (ui/img/demo) y canciones de muestra.
DEMO_GAMES = [("Fortnite", "fortnite.png", 86), ("Counter-Strike 2", "cs2.png", 120), ("Minecraft", "minecraft.png", 215),
              ("Roblox", "roblox.png", 64), ("VALORANT", "valorant.png", 142)]
DEMO_SONGS = [{"title": "Blinding Lights", "artist": "The Weeknd", "platform": "spotify"},
              {"title": "Cruel Summer", "artist": "Taylor Swift", "platform": "apple"},
              {"title": "Espresso", "artist": "Sabrina Carpenter", "platform": "spotify"},
              {"title": "Dance The Night", "artist": "Dua Lipa", "platform": "youtube"},
              {"title": "Monaco", "artist": "Bad Bunny", "platform": "apple"},
              {"title": "HEYA", "artist": "IVE", "platform": "apple"}]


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
