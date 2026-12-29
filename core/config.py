"""Configuración guardada en %APPDATA%\\Claude Presence\\config.json (no se toca al actualizar)."""
import json
import os
import re
import threading
from pathlib import Path


APP_DIR_NAME = "Claude Presence"
# Application ID público de Discord (no es un secreto): lo usan todas las instalaciones.
# Quien quiera su propia aplicación puede poner otro en Avanzado.
DEFAULT_CLIENT_ID = "1576699801616121926"
# Imagen grande por defecto (estrella blanca sobre violeta), servida desde la página. Claude usa siempre su clave «claude».
DEFAULT_LARGE_IMAGE = "https://claude-presence.willig.workers.dev/img/freepresence.png"
# Disco gris con «?»: portada de las canciones que no tienen una propia.
NO_COVER_IMAGE = "https://claude-presence.willig.workers.dev/img/sin_portada.png"

# Versión del formato de config.json: las migraciones de una sola vez miran este número.
CONFIG_VERSION = 3

DEFAULTS = {
    "configVersion": CONFIG_VERSION,
    "clientId": "",                 # vacío = usar DEFAULT_CLIENT_ID
    "enabled": True,
    "autostart": True,
    "startMinimized": False,        # al iniciar con Windows se queda en la bandeja (apagado: abre la ventana con un saludo)
    "closeToTray": True,
    "checkUpdates": True,
    "autoUpdate": True,
    "newYearTheme": True,
    "hideWhenNothing": True,
    "detectCode": True,
    "detectWork": True,
    "detectDesktop": True,
    "detectWeb": True,
    "updateSeconds": 5,             # cada cuánto se revisa qué hace Claude
    "livenessSeconds": 3,           # cada cuánto se comprueba que Claude sigue abierto
    "idleSeconds": 45,              # sin actividad durante este tiempo = "En espera"
    "activityType": 0,
    "details": "{app} · {model}",               # textos de Claude (pestaña Claude), con variables
    "state": "{status} · {project} {subagents}",
    "ownName": "",                  # texto propio (Personalizar): nombre de la actividad; vacío = el de la app de Discord
    "ownDetails": "Pasando el rato",  # texto propio, línea 1 (sin juego, música ni Claude)
    "ownState": "",                 # texto propio, línea 2
    "nameCode": "Claude Code",
    "nameWork": "Claude Work",
    "nameDesktop": "Claude Desktop",
    "nameWeb": "Claude Web",
    "statusWorking": "Trabajando",
    "statusIdle": "En espera",
    "statusOpen": "Abierto",
    "showElapsed": True,
    "showProject": True,
    "showModel": True,
    "largeImage": DEFAULT_LARGE_IMAGE,
    "largeText": "FreePresence",
    "showSmall": True,
    "smallWorking": "claude_code",
    "smallSubagents": "claude_work",
    "smallIdle": "clawd_idle",
    "smallOpen": "claude_desktop",
    "smallWeb": "claude_web",
    "smallHello": "clawd_hello",
    "showButton": True,             # botón en tu perfil de Discord (lo ven los demás)
    "buttonLabel": "Descargar FreePresence",
    "buttonUrl": "https://claude-presence.willig.workers.dev",
    "extraPaths": "",
    "showMusic": True,
    "musicInHover": True,
    "musicInState": False,
    "musicLine": "♪ {title} - {artist}",
    "musicOnly": "",
    "freeMode": True,               # Presence Libre: siempre activo (el nombre cambia solo: juego / música / Claude / texto propio)
    "claudeEnabled": True,          # Claude como fuente más: si se apaga, Claude se ignora por completo
    "freeGames": True,              # en modo Libre, mostrar el juego abierto con su nombre e icono
    "musicWhileGaming": True,       # mientras juegas, mostrar también la música (apagado = solo el juego)
    "nativeHideCard": False,        # juego con presence propio (Zenless…): ocultar también nuestra tarjeta
    "showGameTotal": False,         # al jugar, mostrar las horas totales del juego (según el historial)
    "gameActivityName": "game",     # nombre de la actividad al jugar: "game" = el juego («Jugando <juego>»), "app" = «FreePresence»
    "gameDetails": "",              # texto propio al jugar, línea 1 ({game} {time} {song}…); vacías = automático
    "gameState": "",                # texto propio al jugar, línea 2
    "gameRange": "total",           # filtro del historial: today | 3d | week | month | year | total
    "steamConnected": False,        # horas de Steam leídas del PC (localconfig.vdf) para los juegos del historial
    "steamSyncAt": 0,               # última lectura de Steam (segundos Unix); se repite como máximo cada 5 min (y al cerrar un juego)
    "freeCovers": True,             # en modo Libre, portada de la canción (iTunes Search)
    "musicRange": "week",           # filtro de «Artistas más escuchados»: week | month | year | total
    "musicPlatform": True,         # añade la plataforma (Apple Music, Spotify…) al texto de la música
    "lyricsShow": True,             # pestaña Letras: buscar y mostrar la letra de la canción (LRCLIB)
    "lyricsDiscord": False,         # la línea que suena como texto de la presence (solo con música, sin juego ni Claude)
    "lyricsSyncedOnly": False,      # solo letras sincronizadas (sin la letra normal sin tiempos)
    "lyricsBig": False,             # letra grande (modo cine)
    "tips": True,                   # consejos de vez en cuando abajo al centro (con la ventana abierta)
    "tipsSeen": [],                 # consejos ya mostrados (no se repiten)
    "musicApps": {"apple": True, "spotify": True, "youtube": False, "deezer": False, "tidal": False,
                  "amazon": False, "browser": False, "other": False},
    "hiddenLayers": {"claude": False, "game": False, "music": False},  # ojos del panel Conexiones
    "flameColor": "classic",        # «Tu llama» (menú de la tarjeta de Racha): color, efecto y fondo
    "flameEffect": "sparks",
    "cardBg": "normal",
    "bgAll": False,                 # el fondo elegido cubre toda la app (no solo la tarjeta de Racha)
    "profileFrame": True,           # marco del tema en la foto del perfil
    "chatNotify": True,             # aviso cuando un amigo escribe
    "shareAsked": False,            # ya se preguntó si compartir con los amigos
    "dndEnabled": False,            # No molestar por horario: en esas horas Discord no muestra nada
    "dndFrom": "00:00",
    "dndTo": "07:00",
    "gamePrivacy": {},              # privacidad por juego: {nombre en minúsculas: "anon" (Jugando sin nombre) | "hide" (no mostrar)}
    "sounds": True,                 # sonidos de aviso (versión nueva, desbloqueos, racha, Discord, mostrar/ocultar)
    "soundPack": "bell",            # estilo de los sonidos: bell (campanitas) | soft | retro | crystal
    "soundVolume": 45,              # volumen de los sonidos, 0-100
    "soundsDay": 0,                 # días de racha ya avisados (para no repetir el sonido de desbloqueo)
    "soundsUpdate": "",             # última versión nueva ya avisada
    "autoPerformance": True,        # si la app gasta mucha CPU, pasa sola a «Rendimiento»: revisa mucho más espaciado
    "batterySaver": True,           # con batería baja y sin cargador, el escaneo pasa a «Ahorro» (15 s)
    "usageRange": "week",           # periodo de «Estadísticas de uso»: today | week | month | year | total
    "shareHideGames": False,        # «Compartir resumen»: ocultar nombres de juegos / artistas, mostrar racha
    "shareHideArtists": False,
    "shareStreak": True,
    "ui": {"lang": "es", "theme": "gray", "scale": "1", "motion": "full"},
    "tutorialDone": False,
    "onlineCounter": True,          # suma tus minutos a «Minutos Totales Globales» (solo números)
    "anonId": "",                   # número al azar de esta instalación (nada personal)
    "pendingMinutes": 0,            # minutos aún no enviados al contador (sin internet...)
}

# Textos de estado que se ven en Discord, por idioma. Si el usuario no los cambió, siguen al idioma de la app.
LANG_TEXTS = {
    "es": {"statusWorking": "Trabajando", "statusIdle": "En espera", "statusOpen": "Abierto",
           "buttonLabel": "Descargar FreePresence", "ownDetails": "Pasando el rato"},
    "en": {"statusWorking": "Working", "statusIdle": "Idle", "statusOpen": "Open",
           "buttonLabel": "Get FreePresence", "ownDetails": "Hanging out"},
}

OLD_BUTTON_LABELS = {"Descargar Claude Presence": "Descargar FreePresence", "Get Claude Presence": "Get FreePresence", "Descargar Presence": "Descargar FreePresence", "Get Presence": "Get FreePresence"}
OLD_BUTTON_URLS = {"https://github.com/xaowikuku-dev/claude-presence"}

ENUMS = {"gameRange": ("today", "3d", "week", "month", "year", "total"),
         "musicRange": ("week", "month", "year", "total"),
         "usageRange": ("today", "week", "month", "year", "total"),
         "flameColor": ("classic", "amber", "blue", "green", "purple", "pink", "gold", "cosmic", "galaxy"),
         "flameEffect": ("sparks", "halo", "aura", "embers", "glow"),
         "soundPack": ("bell", "soft", "retro", "crystal"),
         "cardBg": ("normal", "embers", "night", "fireflies", "nebula", "petals", "golddust", "aurora", "galaxy")}
_HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

LIMITS = {"soundVolume": (0, 100), "updateSeconds": (2, 120), "livenessSeconds": (1, 60), "idleSeconds": (5, 900)}


def data_dir() -> Path:
    override = os.environ.get("CLAUDEPRESENCE_DATA")
    if override:
        return Path(override)
    base = os.environ.get("APPDATA") or str(Path.home() / ".config")
    return Path(base) / APP_DIR_NAME


def _coerce(key, value):
    default = DEFAULTS[key]
    if isinstance(default, bool):
        return bool(value)
    if isinstance(default, int):
        try:
            v = int(value)
        except (TypeError, ValueError):
            return default
        lo, hi = LIMITS.get(key, (None, None))
        if lo is not None:
            v = max(lo, min(hi, v))
        return v
    if key == "gamePrivacy":
        if not isinstance(value, dict):
            return {}
        return {str(k).strip().lower()[:100]: v for k, v in value.items() if v in ("anon", "hide") and str(k).strip()}
    if isinstance(default, str):
        v = "" if value is None else str(value)
        if key in ("dndFrom", "dndTo"):
            return v if _HHMM.match(v) else default
        if key in ENUMS and v not in ENUMS[key]:
            return default
        return v
    if key == "tipsSeen":
        return [str(x)[:40] for x in value][:60] if isinstance(value, list) else []
    if isinstance(default, dict):
        return dict(value) if isinstance(value, dict) else dict(default)
    return value


class Config:
    def __init__(self, path=None):
        self.path = Path(path) if path else data_dir() / "config.json"
        self._lock = threading.RLock()
        self._data = json.loads(json.dumps(DEFAULTS))
        self.load()

    def load(self):
        with self._lock:
            try:
                raw = json.loads(self.path.read_text(encoding="utf-8-sig"))
            except (OSError, ValueError):
                return
            if isinstance(raw, dict):
                if "showButton" not in raw:        # configuración anterior al botón: poner el botón por defecto
                    if not str(raw.get("buttonLabel") or "").strip():
                        raw.pop("buttonLabel", None)
                    if not str(raw.get("buttonUrl") or "").strip():
                        raw.pop("buttonUrl", None)
                # Botón con el texto/enlace por defecto antiguo (sin tocar): pasar al nuevo.
                if raw.get("buttonLabel") in OLD_BUTTON_LABELS:
                    raw["buttonLabel"] = OLD_BUTTON_LABELS[raw["buttonLabel"]]
                if raw.get("buttonUrl") in OLD_BUTTON_URLS:
                    raw.pop("buttonUrl")
                try:
                    ver = int(raw.get("configVersion") or 1)
                except (TypeError, ValueError):
                    ver = 1
                # Hasta la versión 1 la imagen grande por defecto era «claude»: sin tocar (o vacía) pasa a la
                # nueva una sola vez; si luego alguien escribe «claude» a mano, se respeta.
                if ver < 2 and str(raw.get("largeImage") or "").strip() in ("", "claude"):
                    raw["largeImage"] = DEFAULT_LARGE_IMAGE
                # Imagen grande con el nombre antiguo sin tocar: pasar al nuevo nombre de la app.
                if raw.get("largeText") == "Claude Presence":
                    raw["largeText"] = "FreePresence"
                # Antes el texto propio usaba las líneas de Claude: quien las personalizó y mostraba su texto
                # sin Claude («Ocultar si no hay nada» apagado) conserva ese texto como texto propio.
                if "ownDetails" not in raw and raw.get("hideWhenNothing") is False:
                    d0, s0 = str(raw.get("details") or ""), str(raw.get("state") or "")
                    if (d0, s0) != (DEFAULTS["details"], DEFAULTS["state"]) and (d0.strip() or s0.strip()):
                        raw["ownDetails"], raw["ownState"] = d0, s0
                # v3: al encender el PC la ventana se abre (con un saludo). Una sola vez: quien luego lo vuelva
                # a activar se queda en la bandeja.
                if ver < 3:
                    raw["startMinimized"] = False
                for k, v in raw.items():
                    if k in DEFAULTS:
                        self._data[k] = _coerce(k, v)
                        if k in ("ui", "musicApps", "hiddenLayers"):
                            self._data[k] = {**DEFAULTS[k], **self._data[k]}
                self._data["freeMode"] = True      # migración: el Presence Libre ya no se puede apagar
                self._data["configVersion"] = CONFIG_VERSION
                if ver < CONFIG_VERSION:            # las migraciones quedan guardadas: no se repiten
                    self.save()

    def reload(self):
        """Vuelve a leer config.json desde cero (tras importar una copia de seguridad)."""
        with self._lock:
            self._data = json.loads(json.dumps(DEFAULTS))
            self.load()

    def save(self):
        with self._lock:
            try:
                self.path.parent.mkdir(parents=True, exist_ok=True)
                tmp = self.path.with_suffix(".tmp")
                tmp.write_text(json.dumps(self._data, ensure_ascii=False, indent=2), encoding="utf-8")
                os.replace(tmp, self.path)
            except OSError:
                pass

    def all(self) -> dict:
        with self._lock:
            return json.loads(json.dumps(self._data))

    def get(self, key):
        with self._lock:
            return self._data[key]

    def client_id(self) -> str:
        cid = str(self.get("clientId")).strip()
        return cid if cid.isdigit() and 15 <= len(cid) <= 22 else DEFAULT_CLIENT_ID

    def update(self, patch: dict) -> dict:
        with self._lock:
            for k, v in (patch or {}).items():
                if k not in DEFAULTS or k == "configVersion":
                    continue
                if k in ("ui", "musicApps", "hiddenLayers"):
                    self._data[k] = {**self._data[k], **(v if isinstance(v, dict) else {})}
                else:
                    self._data[k] = _coerce(k, v)
            self._data["freeMode"] = True
            self.save()
            return self.all()

    def lang(self) -> str:
        with self._lock:
            return "en" if self._data["ui"].get("lang") == "en" else "es"

    def _apply_lang_texts(self, lang):
        target = LANG_TEXTS.get(lang)
        if not target:
            return
        for other in LANG_TEXTS.values():
            for k, v in other.items():
                if self._data.get(k) == v:
                    self._data[k] = target[k]

    def set_lang(self, lang: str) -> dict:
        """Cambia el idioma y, si no los editaste, los textos de estado de Discord."""
        lang = "en" if lang == "en" else "es"
        with self._lock:
            self._data["ui"] = {**self._data["ui"], "lang": lang}
            self._apply_lang_texts(lang)
            self.save()
            return self.all()

    def reset(self):
        with self._lock:
            keep = {k: self._data[k] for k in ("clientId", "tutorialDone", "ui", "anonId", "pendingMinutes", "onlineCounter")}
            self._data = {**json.loads(json.dumps(DEFAULTS)), **keep}
            self._apply_lang_texts(self._data["ui"].get("lang", "es"))
            self.save()
            return self.all()
