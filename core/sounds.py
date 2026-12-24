"""Sonidos de aviso. Funcionan también con la ventana cerrada (la app sigue viva en la bandeja).

Eventos: update (versión nueva), unlock (color/efecto/fondo de «Tu llama»), streak (día de racha conseguido),
disconnect / connect (Discord), on / off (mostrar u ocultar la actividad).
Se activan con config «sounds». Estilo en config «soundPack». Los .wav están en sonidos/<estilo>/ (se generan con tools/make_sounds.py).
"""
import array
import io
import queue
import sys
import threading
import time
import wave

from . import rustcore

# Días en que «Tu llama» desbloquea algo (colores, efectos y fondos). Ver ui/tabs/status/racha/flame.js.
UNLOCK_DAYS = (1, 3, 7, 14, 21, 30, 45, 60, 100, 200, 365)
PACKS = ("bell", "soft", "retro", "crystal")
EVENTS = ("update", "unlock", "streak", "disconnect", "connect", "on", "off")
ONLINE = ("active", "nothing", "dnd")


def scaled_wav(path, volume):
    """Lee un .wav de 16 bits y devuelve sus bytes con el volumen (0-100) aplicado."""
    fn = rustcore.get("scaled_wav")
    if fn:
        try:
            r = bytes(fn(str(path), int(volume)))
            rustcore.ok("scaled_wav")
            return r
        except Exception:
            rustcore.failed("scaled_wav")
    with wave.open(str(path), "rb") as r:
        params, frames = r.getparams(), r.readframes(r.getnframes())
    pcm = array.array("h", frames)
    k = max(0, min(100, int(volume))) / 100
    pcm = array.array("h", (int(v * k) for v in pcm))
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setparams(params)
        w.writeframes(pcm.tobytes())
    return buf.getvalue()


def _winsound_player(path, volume=100):
    if sys.platform != "win32":
        return
    import winsound
    # Desde memoria (con el volumen aplicado); se reproduce en el hilo de sonidos, sin bloquear la app.
    winsound.PlaySound(scaled_wav(path, volume), winsound.SND_MEMORY | winsound.SND_NODEFAULT)


class Notifier:
    def __init__(self, cfg, service, sound_dir, player=_winsound_player, interval=5.0):
        self.cfg, self.service, self.dir = cfg, service, sound_dir
        self.player, self.interval = player, interval
        self._q = queue.Queue()
        self._stop = threading.Event()
        self._code = None
        self._enabled = None
        self._cur = None

    # ---- reproducción ----
    def play(self, event, force=False):
        if event in EVENTS and (force or self.cfg.get("sounds")):
            self._q.put(event)

    def _player_loop(self):
        while not self._stop.is_set():
            try:
                ev = self._q.get(timeout=5)
            except queue.Empty:
                continue
            self._play_now(ev)
            time.sleep(0.15)

    def _play_now(self, ev):
        try:
            pack = self.cfg.get("soundPack")
            vol = self.cfg.get("soundVolume")
            self.player(self.dir / (pack if pack in PACKS else "bell") / f"{ev}.wav", 45 if vol is None else vol)
        except Exception:
            pass

    # ---- detección ----
    def check(self, code, enabled, streak):
        """Compara con la revisión anterior y suena lo que haya cambiado. Devuelve la lista de eventos."""
        out = []
        if self._enabled is not None and enabled != self._enabled:
            out.append("on" if enabled else "off")
        if enabled and self._code is not None and code != self._code:
            if code == "discord_off" and self._code in ONLINE:
                out.append("disconnect")
            elif self._code == "discord_off" and code in ONLINE:
                out.append("connect")
        days = max(int(streak.get("current") or 0), int(streak.get("best") or 0))
        heard = int(self.cfg.get("soundsDay") or 0)
        cur = int(streak.get("current") or 0)
        if heard == 0 and days:
            self.cfg.update({"soundsDay": days})        # primera vez: no suena por lo que ya tenías
        elif days > heard:
            if any(heard < d <= days for d in UNLOCK_DAYS):
                out.append("unlock")
            self.cfg.update({"soundsDay": days})
        if self._cur is not None and cur > self._cur and "unlock" not in out:
            out.append("streak")
        self._code, self._enabled, self._cur = code, enabled, cur
        for ev in out:
            self.play(ev)
        return out

    def update_available(self, version):
        """Versión nueva: suena una sola vez por versión."""
        if version and self.cfg.get("soundsUpdate") != version:
            self.cfg.update({"soundsUpdate": version})
            self.play("update")

    def _watch_loop(self):
        while not self._stop.wait(self.interval):
            try:
                self.check(self.service.snapshot().get("code"), bool(self.cfg.get("enabled")),
                           self.service.streak_summary())
            except Exception:
                pass

    def start(self):
        threading.Thread(target=self._player_loop, daemon=True).start()
        threading.Thread(target=self._watch_loop, daemon=True).start()

    def stop(self):
        self._stop.set()
