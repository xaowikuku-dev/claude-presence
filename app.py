"""FreePresence: tu perfil de Discord a tu manera (juego, música, texto propio y, si quieres, Claude).

Python 3.11 + pywebview (WebView2) + bandeja del sistema. La interfaz está en ui/index.html.
"""
APP_VERSION = "2.0.11"
UPDATE_REPO = "xaowikuku-dev/claude-presence"   # el repo aún no se ha renombrado
OLD_UPDATE_REPO = "xaowikuku-dev/freepresence"   # nombre futuro del repo: tras renombrarlo, la API devuelve descargas con este nombre
REPO_URL = "https://github.com/xaowikuku-dev/claude-presence"
SUPPORT_URL = "https://link.mercadopago.com.pe/followlog"
DISCORD_PORTAL_URL = "https://discord.com/developers/applications"
FOLLOWLOG_URL = "https://followlog.willig.workers.dev"
FOLLOWLOG_REPO = "https://github.com/xaowikuku-dev/followlog"
OPEN_URL_OK = (REPO_URL, SUPPORT_URL, DISCORD_PORTAL_URL, FOLLOWLOG_URL, "https://github.com/xaowikuku-dev")

import json
import os
import re
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path

from core import backup, system
from core.config import DEFAULT_CLIENT_ID, Config, data_dir
from core.counter import Counter
from core.diagnostics import build_report
from core.service import Service
from core.sounds import Notifier

FROZEN = bool(getattr(sys, "frozen", False))

TRAY_TEXT = {
    "es": {"open": "Abrir FreePresence", "refresh": "Actualizar ahora", "enabled": "Presencia activada",
           "autostart": "Iniciar con Windows", "quit": "Salir",
           "active": "Mostrando actividad", "paused": "Pausado", "nothing": "Nada que mostrar",
           "discord_off": "Discord no detectado", "starting": "Iniciando…", "stopped": "Detenido",
           "dnd": "No molestar"},
    "en": {"open": "Open FreePresence", "refresh": "Refresh now", "enabled": "Presence enabled",
           "autostart": "Start with Windows", "quit": "Quit",
           "active": "Showing activity", "paused": "Paused", "nothing": "Nothing to show",
           "discord_off": "Discord not detected", "starting": "Starting…", "stopped": "Stopped",
           "dnd": "Do not disturb"},
}

def res(*parts) -> Path:
    base = getattr(sys, "_MEIPASS", Path(__file__).resolve().parent)
    return Path(base).joinpath(*parts)


class Api:
    """Funciones que la interfaz llama con pywebview.api.*"""

    def __init__(self, cfg: Config, service: Service, counter: Counter = None):
        self._cfg = cfg
        self._service = service
        self._counter = counter
        self._window = None
        self._quitting = False
        self._on_quit = None
        self._update = None
        self._sounds = None
        self._update_checked = False        # ya se consultó GitHub con éxito en esta sesión
        self._updating = False
        self._welcome = ""                 # saludo al abrir: "boot" (con Windows) o "start" (abierta a mano); se muestra una vez

    # ---- estado ----
    def get_state(self):
        return {
            "version": APP_VERSION, "config": self._cfg.all(), "runtime": self._service.snapshot(),
            "defaultClientId": DEFAULT_CLIENT_ID, "supportUrl": SUPPORT_URL, "repoUrl": REPO_URL,
            "autostartReal": system.autostart_enabled(), "update": self._update, "updateChecked": self._update_checked,
            "welcome": self._take_welcome(),
        }

    def _take_welcome(self):
        w, self._welcome = self._welcome, ""
        return w

    def set_config(self, patch):
        patch = patch or {}
        was_on = self._cfg.get("enabled")
        cfg = self._cfg.update(patch)
        if was_on and not cfg.get("enabled"):
            self._service.clear_presence("paused", disconnect=True)   # al apagar, quitarla de Discord ya
        if "autostart" in patch:
            system.set_autostart(bool(patch["autostart"]))
        self._service.refresh()
        return {"config": cfg}

    def set_ui(self, patch):
        patch = dict(patch or {})
        lang = patch.pop("lang", None)
        if patch:
            self._cfg.update({"ui": patch})
        if lang:
            self._cfg.set_lang(lang)
            self._service.refresh()
        return {"config": self._cfg.all()}

    def get_global_hours(self):
        """«Minutos Totales Globales»: minutos con el Presence mostrándose, de todas las instalaciones."""
        if not self._counter:
            return {"online": False, "enabled": False}
        return self._counter.get()

    def refresh(self):
        self._service.refresh()
        return True

    def toggle_enabled(self):
        cfg = self._cfg.update({"enabled": not self._cfg.get("enabled")})
        if not cfg["enabled"]:
            self._service.clear_presence("paused", disconnect=True)
        self._service.refresh()
        return cfg["enabled"]

    def test_sound(self, name="unlock"):
        if self._sounds:
            self._sounds.play(name, force=True)
        return True

    def preview(self, patch):
        return self._service.preview(patch)

    def diagnostics(self):
        return build_report(self._service, self._cfg.all(), APP_VERSION)

    def reset_config(self):
        cfg = self._cfg.reset()
        system.set_autostart(bool(cfg["autostart"]))
        self._service.refresh()
        return {"config": cfg}

    # ---- juegos ----
    def connect_steam(self, on=True):
        """Conecta (o desconecta) las horas de Steam: se leen del PC, sin cuenta ni internet."""
        r = self._service.steam_connect(bool(on))
        return {**r, "config": self._cfg.all(), "stats": self._service.game_stats()}

    def get_game_stats(self, rng=None):
        """Últimos juegos y tiempo jugado por juego, del periodo elegido (Hoy, 3 días, Semana, Mes, Año, Total)."""
        return self._service.game_stats(rng)

    def get_music_stats(self, rng=None):
        """Artistas más escuchados (periodo: Semana, Mes, Año, Total) y últimas canciones."""
        return self._service.music_stats(rng)

    def get_lyrics(self, have=""):
        """Pestaña Letras: canción que suena, posición, letra (LRCLIB) y colores de la portada."""
        return self._service.lyrics_state(have or "")

    def release_lyrics(self):
        """La pestaña Letras se durmió: suelta lo que guarda en memoria (lo de disco sigue)."""
        self._service.release_lyrics()
        return True

    def clear_lyrics(self):
        self._service.clear_lyrics()
        return True

    def clear_music_stats(self):
        self._service.clear_music_stats()
        return self._service.music_stats()

    def get_streak(self):
        """Racha de días con presencia: actual, récord y la semana."""
        return self._service.streak_summary()

    def clear_game_stats(self):
        self._service.clear_game_stats()
        return self._service.game_stats()

    def get_game_names(self):
        return self._service.game_names()

    def get_usage(self, rng=None):
        """Estadísticas de uso (Avanzado): presencia por día, juegos, artistas y racha del periodo."""
        return self._service.usage_summary(rng)

    # ---- copia de seguridad e imágenes (Avanzado) ----
    def _dialog(self, save, **kw):
        """Cuadro de Windows para guardar/abrir un archivo: devuelve la ruta o None si se cancela."""
        if not self._window:
            return None
        import webview
        try:
            kind = webview.FileDialog.SAVE if save else webview.FileDialog.OPEN
        except AttributeError:               # pywebview antiguo
            kind = webview.SAVE_DIALOG if save else webview.OPEN_DIALOG
        try:
            r = self._window.create_file_dialog(kind, **kw)
        except Exception:
            return None
        if not r:
            return None
        return str(r[0] if isinstance(r, (list, tuple)) else r)

    def export_backup(self):
        """Guarda la configuración y los historiales (juegos, música, racha) en un .zip que eliges."""
        dest = self._dialog(True, save_filename=backup.default_name(), file_types=("Zip (*.zip)",))
        if not dest:
            return {"ok": False, "cancelled": True}
        if not dest.lower().endswith(".zip"):
            dest += ".zip"
        self._service.flush_data()
        return backup.export_zip(data_dir(), dest, APP_VERSION)

    def import_backup(self):
        """Restaura una copia de seguridad: valida el .zip, guarda antes lo actual en «backups» y vuelve a leer todo."""
        src = self._dialog(False, file_types=("Zip (*.zip)",))
        if not src:
            return {"ok": False, "cancelled": True}
        r = backup.read_zip(src)
        if not r["ok"]:
            return r
        keep = {k: self._cfg.get(k) for k in backup.KEEP_LOCAL}
        self._service.flush_data()
        done = self._service.replace_data(lambda: backup.apply_import(data_dir(), r["files"]))
        self._cfg.reload()
        self._cfg.update(keep)
        system.set_autostart(bool(self._cfg.get("autostart")))
        self._service.refresh()
        return {"ok": True, "files": done, "config": self._cfg.all()}

    def save_png(self, data_url, name="FreePresence-resumen.png"):
        """Guarda la imagen de «Compartir resumen» (data:image/png;base64,…) donde elijas."""
        raw = _png_bytes(data_url)
        if raw is None:
            return {"ok": False, "error": "bad"}
        dest = self._dialog(True, save_filename=str(name)[:80], file_types=("PNG (*.png)",))
        if not dest:
            return {"ok": False, "cancelled": True}
        try:
            Path(dest if dest.lower().endswith(".png") else dest + ".png").write_bytes(raw)
        except OSError as e:
            return {"ok": False, "error": str(e)}
        return {"ok": True}

    def copy_png(self, data_url):
        """Copia la imagen al portapapeles de Windows."""
        raw = _png_bytes(data_url)
        return {"ok": raw is not None and system.copy_image_to_clipboard(raw)}

    # ---- sistema ----
    def open_url(self, url):
        if any(str(url).startswith(ok) for ok in OPEN_URL_OK):
            webbrowser.open(url)
            return True
        return False

    def open_logs_folder(self):
        return self.open_data_folder()           # el registro de errores (error.log) vive en la carpeta de datos

    def open_data_folder(self):
        d = data_dir()
        d.mkdir(parents=True, exist_ok=True)
        if sys.platform == "win32":
            os.startfile(str(d))
        return True

    def open_assets_folder(self):
        p = res("assets")
        if sys.platform == "win32" and p.exists():
            os.startfile(str(p))
        return True

    def check_update(self):
        r = system.check_update(UPDATE_REPO, APP_VERSION)
        self._update = r if r.get("ok") and r.get("newer") else None
        if self._update and self._sounds:
            self._sounds.update_available(r.get("latest"))
        if r.get("ok"):
            self._update_checked = True
        r["canInstall"] = FROZEN
        r["current"] = APP_VERSION
        return r

    def get_release_history(self):
        r = system.release_history(UPDATE_REPO)
        r["current"] = APP_VERSION
        return r

    def start_update(self):
        """Descarga el instalador nuevo, comprueba que está completo y lo ejecuta en silencio.
        El instalador cierra la app, la actualiza y la vuelve a abrir. La configuración no se toca."""
        en = self._cfg.lang() == "en"
        info = self._update
        if not FROZEN:
            return {"ok": False, "error": "This is the development copy: only the installed app updates itself." if en
                    else "Esta es la copia de desarrollo: solo la app instalada se actualiza sola."}
        url = str((info or {}).get("download", ""))
        if not info or not url.startswith((f"https://github.com/{UPDATE_REPO}/releases/download/", f"https://github.com/{OLD_UPDATE_REPO}/releases/download/")):
            return {"ok": False, "error": "No update is ready." if en else "No hay ninguna actualización preparada."}
        if not re.fullmatch(r"sha256:[0-9a-fA-F]{64}", str(info.get("digest") or "")):
            return {"ok": False, "error": "This update has no checksum, so it won't be installed. Download it from GitHub instead." if en
                    else "Esta actualización no trae suma de verificación, así que no se instala. Descárgala desde GitHub."}
        if self._updating:
            return {"ok": True}
        self._updating = True
        threading.Thread(target=self._download_and_install, args=(info,), daemon=True).start()
        return {"ok": True}

    def _update_event(self, kind, payload):
        if self._window:
            try:
                self._window.evaluate_js(
                    f"window.onUpdateEvent && window.onUpdateEvent({json.dumps(kind)}, {json.dumps(payload)})")
            except Exception:
                pass

    def _download_and_install(self, info):
        import hashlib
        import subprocess
        import tempfile
        en = self._cfg.lang() == "en"
        dest = os.path.join(tempfile.gettempdir(), f"FreePresence-Setup-{info['latest']}.exe")
        try:
            h, got, last = hashlib.sha256(), 0, 0.0
            req = urllib.request.Request(info["download"], headers={"User-Agent": "FreePresence"})
            with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as fh:
                if not _trusted_download_host(r.geturl()):     # GitHub redirige a objects.githubusercontent.com
                    raise RuntimeError("The download came from an untrusted address." if en
                                       else "La descarga vino de una dirección no confiable.")
                total = int(r.headers.get("Content-Length") or info.get("size") or 0)
                while True:
                    chunk = r.read(256 * 1024)
                    if not chunk:
                        break
                    fh.write(chunk)
                    h.update(chunk)
                    got += len(chunk)
                    if time.time() - last > 0.15:
                        last = time.time()
                        self._update_event("progress", {"got": got, "total": total})
            self._update_event("progress", {"got": got, "total": total})
            if info.get("size") and got != info["size"]:
                raise RuntimeError("The download is incomplete." if en else "La descarga llegó incompleta.")
            digest = str(info.get("digest", ""))
            if not digest.startswith("sha256:") or h.hexdigest() != digest.split(":", 1)[1].lower():
                raise RuntimeError("The downloaded file doesn't match the published one." if en
                                   else "El archivo descargado no coincide con el publicado.")
            self._update_event("installing", {})
            time.sleep(1.2)
            if self._counter:
                self._counter.flush()
            try:
                self._service.stop()
            except Exception:
                pass
            system.release_single_instance()
            subprocess.Popen([dest, "/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS"],
                             close_fds=True, creationflags=0x00000008)   # DETACHED_PROCESS
            time.sleep(0.8)
            threading.Timer(4.0, lambda: os._exit(0)).start()
            if self._on_quit:
                self._on_quit()
        except Exception as e:
            self._updating = False
            msg = str(e) if isinstance(e, RuntimeError) else (
                "Couldn't download the update. Check your connection." if en
                else "No se pudo descargar la actualización. Revisa tu conexión.")
            self._update_event("error", {"error": msg})

    # ---- ventana ----
    def hide_window(self):
        if self._window:
            self._window.destroy()          # a la bandeja: se cierra la ventana (libera WebView2) y se recrea al abrir

    def quit_app(self):
        if self._on_quit:
            self._on_quit()


def _png_bytes(data_url):
    """Bytes de un PNG que viene como data URL; None si no es un PNG válido o es demasiado grande."""
    import base64
    m = re.fullmatch(r"data:image/png;base64,([A-Za-z0-9+/=]+)", str(data_url or ""))
    if not m or len(m.group(1)) > 14_000_000:
        return None
    try:
        raw = base64.b64decode(m.group(1), validate=True)
    except ValueError:
        return None
    return raw if raw[:8] == b"\x89PNG\r\n\x1a\n" else None


def _trusted_download_host(url) -> bool:
    """Solo se descarga de github.com o *.githubusercontent.com, por https."""
    from urllib.parse import urlsplit
    u = urlsplit(str(url))
    host = (u.hostname or "").lower()
    return u.scheme == "https" and (host == "github.com" or host.endswith(".githubusercontent.com"))


def _free_port() -> int:
    """Un puerto local libre que nos da Windows (la interfaz no usa localStorage, así que puede cambiar)."""
    import socket
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _clear_web_cache_if_new_version(storage: Path):
    """Tras actualizar, WebView2 podía seguir usando el app.css/app.js viejo de su caché: se borra al cambiar de versión."""
    import shutil
    mark = storage / "version.txt"
    try:
        if mark.exists() and mark.read_text(encoding="utf-8").strip() == APP_VERSION:
            return
        base = storage / "EBWebView" / "Default"
        for name in ("Cache", "Code Cache", "GPUCache", "Service Worker"):
            shutil.rmtree(base / name, ignore_errors=True)
        mark.write_text(APP_VERSION, encoding="utf-8")
    except OSError:
        pass


def _logo_image():
    from PIL import Image
    return Image.open(res("icono", "icono.png")).convert("RGBA").resize((64, 64), Image.LANCZOS)


def main():
    if sys.platform == "win32":
        try:
            import ctypes
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("xaowikuku.FreePresence")
        except Exception:
            pass
    after_update = "--after-update" in sys.argv     # el instalador nos abre tras una actualización automática
    start_hidden = "--minimized" in sys.argv and not after_update
    if not system.acquire_single_instance():
        return
    import webview
    import pystray

    first_run = not (data_dir() / "config.json").exists()
    cfg = Config()
    if first_run:                                  # idioma elegido en el instalador
        lang = system.installer_lang()
        if lang:
            cfg.set_lang(lang)
    system.migrate_autostart()                 # venimos de ClaudePresence: pasa su entrada de inicio a FreePresence
    if cfg.get("autostart"):
        system.set_autostart(True)             # refresca la ruta si la app se movió
    service = Service(cfg)
    counter = Counter(cfg, service, APP_VERSION)
    api = Api(cfg, service, counter)
    sounds = Notifier(cfg, service, res("sonidos"))
    api._sounds = sounds
    service.start()
    sounds.start()
    counter.start()

    boot = start_hidden                            # lo abrió Windows al encender el PC (--minimized)
    start_hidden = start_hidden and bool(cfg.get("startMinimized"))
    if not after_update and not cfg.get("startMinimized"):
        api._welcome = "boot" if boot else "start"   # bienvenida; con «Iniciar minimizado» no sale
    state = {"win": None}
    win_lock = threading.Lock()

    # Ventana «guardián»: una página en blanco, oculta, que mantiene vivo el programa. Así la ventana de verdad se
    # puede destruir al ir a la bandeja (se libera la memoria de WebView2) y crear de nuevo al abrir.
    keeper = webview.create_window("FreePresence keeper", url=str(res("ui", "blank.html")), width=200, height=120,
                                   hidden=True, background_color="#141416")

    def on_closing():
        if api._quitting:
            return True
        if not cfg.get("closeToTray"):
            threading.Thread(target=quit_app, daemon=True).start()    # cerrar = salir (sin bandeja)
        return True                                                   # la ventana se destruye: libera WebView2

    def on_closed():
        state["win"] = None
        api._window = None

    def open_window(after_update=False):
        """Crea la ventana principal (tamaño fijo 1120×740) si no existe; devuelve la ventana."""
        with win_lock:
            if state["win"] is not None or api._quitting:
                return state["win"]
            w = webview.create_window(
                "FreePresence", url=str(res("ui", "index.html")), js_api=api, width=1120, height=740,
                resizable=False, background_color="#141416")
            state["win"], api._window = w, w
            w.events.closing += on_closing
            w.events.closed += on_closed
            if after_update:
                w.events.loaded += lambda: threading.Thread(target=front_after_update, daemon=True).start()
            return w

    def show():
        w = state["win"]
        if w is None:
            w = open_window()
            if w is None:
                return
            w.events.shown.wait(10)
        else:
            try:
                w.show()
                w.restore()
            except Exception:
                pass
        system.bring_to_front("FreePresence")

    def front_after_update():
        time.sleep(1.5)
        show()

    def quit_app():
        api._quitting = True
        counter.stop()
        try:
            service.stop()
        finally:
            try:
                tray.stop()
            except Exception:
                pass
            for w in list(webview.windows):
                try:
                    w.destroy()
                except Exception:
                    pass

    api._on_quit = quit_app

    def tr(key):
        return TRAY_TEXT[cfg.lang()].get(key, key)

    def status_label(_item=None):
        return tr(service.snapshot()["code"])

    menu = pystray.Menu(
        pystray.MenuItem(lambda _i: tr("open"), lambda *_: show(), default=True),
        pystray.MenuItem(status_label, None, enabled=False),
        pystray.Menu.SEPARATOR,
        pystray.MenuItem(lambda _i: tr("refresh"), lambda *_: service.refresh()),
        pystray.MenuItem(lambda _i: tr("enabled"), lambda *_: api.toggle_enabled(),
                         checked=lambda _i: bool(cfg.get("enabled"))),
        pystray.MenuItem(lambda _i: tr("autostart"), lambda *_: api.set_config({"autostart": not cfg.get("autostart")}),
                         checked=lambda _i: bool(cfg.get("autostart"))),
        pystray.Menu.SEPARATOR,
        pystray.MenuItem(lambda _i: tr("quit"), lambda *_: quit_app()),
    )
    tray = None

    def start_tray():
        # El icono de la bandeja (carga de PIL + pystray) se prepara en segundo plano: la ventana no espera por él.
        nonlocal tray
        try:
            tray = pystray.Icon("FreePresence", _logo_image(), "FreePresence", menu)
            tray.run_detached()
        except Exception:
            return
        last = None
        while not service._stop.wait(4):
            try:
                label = status_label()
                if label != last:                 # solo se repinta la bandeja cuando el estado cambia
                    last = label
                    tray.title = "FreePresence · " + label
                    tray.update_menu()
            except Exception:
                pass

    threading.Thread(target=start_tray, daemon=True).start()

    handle = system.create_show_event()
    if handle:
        def watch():
            while not service._stop.is_set():
                if system.wait_show_event(handle, 1000):
                    show()
        threading.Thread(target=watch, daemon=True).start()

    if cfg.get("checkUpdates"):
        def check_on_open():
            # Solo al abrir la app: una comprobación (con un par de reintentos si aún no hay internet al arrancar).
            for wait in (0, 30, 120):
                if wait:
                    time.sleep(wait)
                if api.check_update().get("ok"):
                    return
        threading.Thread(target=check_on_open, daemon=True).start()

    storage = data_dir() / "webview"
    storage.mkdir(parents=True, exist_ok=True)
    _clear_web_cache_if_new_version(storage)
    # Puerto propio y libre: sin http_port, pywebview usa siempre el 42001, el mismo que FollowLog,
    # y entonces la ventana de FollowLog acababa mostrando la interfaz de FreePresence.
    # La ventana principal se registra ya, antes de arrancar el bucle de WebView2: aparece en cuanto está lista,
    # sin esperar a que la ventana guardián se muestre ni a un hilo aparte.
    if not start_hidden or after_update:
        open_window(after_update)

    webview.start(None, debug=False, private_mode=False, storage_path=str(storage), http_port=_free_port())
    counter.stop()
    service.stop()


if __name__ == "__main__":
    try:
        main()
    except BaseException:
        import traceback
        try:
            d = data_dir()
            d.mkdir(parents=True, exist_ok=True)
            (d / "error.log").write_text(traceback.format_exc(), encoding="utf-8")
        except Exception:
            pass
        raise
