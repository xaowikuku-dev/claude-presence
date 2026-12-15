"""Conexión con Discord (Rich Presence por IPC) usando pypresence."""
import threading


class Rpc:
    def __init__(self):
        self._lock = threading.RLock()
        self._p = None
        self.client_id = ""
        self.connected = False
        self.user = ""

    def connect(self, client_id: str) -> bool:
        with self._lock:
            if self.connected and client_id == self.client_id:
                return True
            self.close()
            try:
                from pypresence import Presence
                p = Presence(client_id)
                p.connect()
                self._p = p
                self.client_id = client_id
                self.connected = True
                try:
                    self.user = str(getattr(p, "_user", "") or "")
                except Exception:
                    self.user = ""
                return True
            except Exception:
                self._p = None
                self.connected = False
                return False

    def update(self, act: dict) -> bool:
        with self._lock:
            if not self._p:
                return False
            try:
                kw = dict(act)
                at = kw.pop("activity_type", 0)
                try:
                    from pypresence import ActivityType
                    kw["activity_type"] = ActivityType(at)
                except Exception:
                    pass
                self._p.update(**kw)
                return True
            except Exception:
                self.close()
                return False

    def clear(self) -> bool:
        with self._lock:
            if not self._p:
                return False
            try:
                self._p.clear()
                return True
            except Exception:
                self.close()
                return False

    def close(self):
        with self._lock:
            try:
                if self._p:
                    self._p.close()
            except Exception:
                pass
            self._p = None
            self.connected = False
