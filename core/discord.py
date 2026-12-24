"""Conexión con Discord (Rich Presence por IPC) usando pypresence."""
import errno
import sys
import threading
import time

# Discord con el cliente «Phoenix» tarda ~50 ms en volver a aceptar conexiones en su pipe
# después de que alguien lo abre y lo cierra. pypresence 4.6.x, al buscar el pipe, lo abre
# varias veces seguidas (os.path.exists + open de prueba) y la segunda falla con Errno 22.
# Por eso buscamos el pipe nosotros y abrimos cada uno UNA sola vez: la conexión real.
PIPE_COUNT = 10
BUSY_RETRIES = 3
BUSY_WAIT = 0.1
_patch_lock = threading.Lock()


def _pipe_paths():
    if sys.platform == "win32":
        return [r"\\?\pipe\discord-ipc-%d" % i for i in range(PIPE_COUNT)]
    return [None]  # fuera de Windows dejamos que pypresence busque el socket


def _is_busy(e: BaseException) -> bool:
    return isinstance(e, OSError) and getattr(e, "errno", None) == errno.EINVAL


def _with_user(base):
    """Presence que además guarda el usuario de Discord (nombre para la bienvenida). pypresence descarta la respuesta
    del saludo inicial (READY), que trae el usuario: se repite su handshake guardando ese dato."""
    if not hasattr(base, "handshake"):
        return base

    class P(base):
        async def handshake(self):
            import json
            import struct
            import pypresence.baseclient as bc
            from pypresence.exceptions import DiscordError, DiscordNotFound, InvalidID, InvalidPipe
            ipc_path = bc.get_ipc_path(self.pipe)
            if not ipc_path:
                raise DiscordNotFound
            await self.create_reader_writer(ipc_path)
            self.send_data(0, {"v": 1, "client_id": self.client_id})
            preamble = await self.sock_reader.read(8)
            if len(preamble) < 8:
                raise InvalidPipe
            _code, length = struct.unpack("<ii", preamble)
            data = json.loads(await self.sock_reader.read(length))
            if "code" in data:
                if data.get("message") == "Invalid Client ID":
                    raise InvalidID
                raise DiscordError(data["code"], data.get("message"))
            user = (data.get("data") or {}).get("user") or {}
            self._user = str(user.get("global_name") or user.get("username") or "")
            if self._events_on:
                self.sock_reader.feed_data = self.on_event
    return P


def _connect_at(client_id: str, path):
    """Crea un Presence y lo conecta al pipe `path` sin que pypresence lo busque ni lo pruebe."""
    from pypresence import Presence
    import pypresence.baseclient as bc
    p = _with_user(Presence)(client_id)
    with _patch_lock:
        orig = bc.get_ipc_path
        if path is not None:
            bc.get_ipc_path = lambda pipe=None: path
        try:
            p.connect()
        except BaseException:
            try:
                p.close()
            except Exception:
                pass
            raise
        finally:
            bc.get_ipc_path = orig
    return p


def open_presence(client_id: str):
    """Recorre discord-ipc-0..9 y devuelve el primer Presence conectado; si ninguno, lanza el último error."""
    last = None
    for path in _pipe_paths():
        for intento in range(BUSY_RETRIES + 1):
            try:
                return _connect_at(client_id, path)
            except Exception as e:
                last = e
                if _is_busy(e) and intento < BUSY_RETRIES:
                    time.sleep(BUSY_WAIT)
                    continue
                break  # no existe / no responde: probamos el siguiente número
    raise last if last else RuntimeError("Discord no encontrado")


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
                p = open_presence(client_id)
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
