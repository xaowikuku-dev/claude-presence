"""Contador online «Minutos Totales Globales» (Cloudflare Worker + D1).

Cada minuto en que la app muestra algo en Discord suma 1 minuto pendiente. Los pendientes se envían
cada pocos minutos con un id anónimo al azar (nada de tu cuenta ni de tu PC). Si no hay internet, se
guardan y se envían después. Apagado en Ajustes: no envía nada.
"""
import json
import os
import threading
import time
import urllib.request
import uuid

COUNTER_URL = os.environ.get("CLAUDEPRESENCE_COUNTER") or "https://claude-presence-contador.willig.workers.dev"
SEND_EVERY = 60           # segundos entre envíos (cada minuto)
MAX_PENDING = 1440        # tope de minutos guardados sin enviar (un día)


class Counter:
    def __init__(self, cfg, service, version: str, url: str = COUNTER_URL, clock=time.time):
        self.cfg = cfg
        self.service = service
        self.version = version
        self.url = (url or "").rstrip("/")
        self.clock = clock
        self._lock = threading.Lock()
        self._last = None             # {"minutes", "hours", "people"} del servidor
        self._last_at = 0.0
        self._stop = threading.Event()

    # ---- estado ----
    def enabled(self) -> bool:
        return bool(self.url) and bool(self.cfg.get("onlineCounter"))

    def anon_id(self) -> str:
        aid = str(self.cfg.get("anonId") or "")
        if not aid:
            aid = str(uuid.uuid4())
            self.cfg.update({"anonId": aid})
        return aid

    def add_minute(self):
        if not self.enabled():
            return
        n = int(self.cfg.get("pendingMinutes") or 0)
        self.cfg.update({"pendingMinutes": min(MAX_PENDING, n + 1)})

    # ---- red ----
    def _call(self, path, body=None):
        try:
            data = json.dumps(body).encode() if body is not None else None
            req = urllib.request.Request(self.url + path, data=data, method="POST" if data else "GET",
                                         headers={"Content-Type": "application/json",
                                                  "User-Agent": f"ClaudePresence/{self.version}"})
            with urllib.request.urlopen(req, timeout=6) as r:
                res = json.loads(r.read().decode())
            if not isinstance(res.get("minutes"), int):
                return None
            return {k: max(0, int(res.get(k) or 0)) for k in ("minutes", "hours", "people")}
        except Exception:
            return None

    def flush(self):
        """Envía los minutos pendientes. Devuelve los contadores o None."""
        with self._lock:
            if not self.enabled():
                return None
            pending = int(self.cfg.get("pendingMinutes") or 0)
            if pending <= 0:
                return None
            res = self._call("/hours", {"id": self.anon_id(), "v": self.version, "m": pending})
            if res is not None:
                self.cfg.update({"pendingMinutes": max(0, int(self.cfg.get("pendingMinutes") or 0) - pending)})
                self._last, self._last_at = res, self.clock()
            return res

    def get(self, max_age=30):
        """Para la interfaz: {"online", "minutes", "hours", "people"}."""
        if not self.enabled():
            return {"online": False, "enabled": False}
        if self._last is None or self.clock() - self._last_at > max_age:
            res = self.flush() or self._call("/count")
            if res is not None:
                self._last, self._last_at = res, self.clock()
        if self._last is None:
            return {"online": False, "enabled": True}
        return {"online": True, "enabled": True, **self._last}

    # ---- bucle ----
    def start(self):
        threading.Thread(target=self._loop, daemon=True).start()

    def stop(self):
        self._stop.set()

    def _loop(self):
        last_send = self.clock()
        self.flush()                                  # lo que quedó pendiente de la última vez
        while not self._stop.wait(60):
            try:
                if self.service.snapshot().get("code") == "active":
                    self.add_minute()
                if self.clock() - last_send >= SEND_EVERY:
                    last_send = self.clock()
                    self.flush()
            except Exception:
                pass
