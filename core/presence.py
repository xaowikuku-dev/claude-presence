"""Plantillas y construcción de la actividad de Discord."""
import re

from .media import platform_name
import time

_VAR = re.compile(r"\{(\w+)\}")


def expand_template(tpl: str, variables: dict) -> str:
    text = _VAR.sub(lambda m: str(variables.get(m.group(1)) or ""), tpl or "")
    text = re.sub(r"\s{2,}", " ", text).strip()
    text = re.sub(r"\s·(\s·)+", " ·", text)
    return text.strip(" ·-|")


def get_mood(source: str, status: str, subagents: int, start_unix: int, now=None) -> str:
    now = time.time() if now is None else now
    if source == "web":
        return "web"
    if now - start_unix < 20 and source != "desktop":
        return "hello"
    if subagents > 0:
        return "subagents"
    if status == "working":
        return "working"
    if status == "idle":
        return "idle"
    return "open"


MOOD_KEY = {
    "hello": "smallHello", "subagents": "smallSubagents", "working": "smallWorking",
    "idle": "smallIdle", "web": "smallWeb", "open": "smallOpen",
}


def music_text(np: dict | None, platform: str = "") -> str:
    if not np or not np.get("title"):
        return ""
    txt = "♪ " + np["title"]
    if np.get("artist"):
        txt += " - " + np["artist"]
    if platform:
        txt += " · " + platform
    return txt


def build_activity(st: dict, cfg: dict, now_playing: dict | None, start_unix: int, now=None):
    """st: {source,status,model,project,subagents,sessions}. Devuelve (actividad, ánimo)."""
    app = {"code": cfg["nameCode"], "work": cfg["nameWork"],
           "desktop": cfg["nameDesktop"], "web": cfg["nameWeb"]}.get(st["source"], "Claude")
    status_text = {"working": cfg["statusWorking"], "idle": cfg["statusIdle"]}.get(st["status"], cfg["statusOpen"])
    n = int(st.get("subagents") or 0)
    en = (cfg.get("ui") or {}).get("lang") == "en"
    word = ("subagent" if en else "subagente") + ("s" if n > 1 else "")
    sub = f"+{n} {word}" if n > 0 else ""
    mood = get_mood(st["source"], st["status"], n, start_unix, now)

    np = now_playing if cfg.get("showMusic") else None
    plat = platform_name((np or {}).get("platform") or "other", "en" if en else "es") if np else ""
    mtxt = music_text(np, plat if cfg.get("musicPlatform", True) and (np or {}).get("platform") not in (None, "other") else "")
    variables = {
        "title": (np or {}).get("title", ""), "artist": (np or {}).get("artist", ""),
        "album": (np or {}).get("album", ""), "music": mtxt, "platform": plat,
        "app": app,
        "model": st.get("model", "") if cfg["showModel"] else "",
        "project": st.get("project", "") if cfg["showProject"] else "",
        "status": status_text, "subagents": sub,
        "sessions": str(st["sessions"]) if st.get("sessions") else "",
    }
    details = expand_template(cfg["details"], variables)
    state = expand_template(cfg["state"], variables)
    if mtxt:                       # «Mostrar música» = la canción va en la línea 2
        line = expand_template(cfg["musicLine"], variables)
        if line:
            state = (state + " · " + line).strip(" ·")

    act = {"activity_type": int(cfg["activityType"])}
    if len(details) >= 2:
        act["details"] = details[:128]
    if len(state) >= 2:
        act["state"] = state[:128]
    if cfg["showElapsed"]:
        act["start"] = int(start_unix)
    if cfg["largeImage"]:
        act["large_image"] = cfg["largeImage"]
    hover = cfg["largeText"]
    if cfg.get("musicInHover") and mtxt:
        hover = mtxt
    if hover and len(hover) >= 2:
        act["large_text"] = hover[:128]
    small = cfg.get(MOOD_KEY[mood], "")
    if cfg["showSmall"] and small:
        act["small_image"] = small
        if len(app) >= 2:
            act["small_text"] = app
    if cfg.get("showButton", True) and cfg["buttonLabel"] and re.match(r"^https?://", cfg["buttonUrl"] or ""):
        act["buttons"] = [{"label": cfg["buttonLabel"][:32], "url": cfg["buttonUrl"]}]
    return act, mood


def _button(cfg):
    if cfg.get("showButton", True) and cfg["buttonLabel"] and re.match(r"^https?://", cfg["buttonUrl"] or ""):
        return [{"label": cfg["buttonLabel"][:32], "url": cfg["buttonUrl"]}]
    return None


def _cut(text, n=128):
    text = (text or "").strip()
    return text[:n] if len(text) >= 2 else ""


def build_own_activity(cfg, start_unix):
    """Texto propio (Personalizar): nombre, dos líneas, tipo, imagen y botón que escribió el usuario.
    No usa los textos de Claude; si alguien dejó variables ({app}, {title}…) salen vacías."""
    blank = {k: "" for k in ("title", "artist", "album", "music", "platform", "app", "model", "project",
                             "status", "subagents", "sessions")}
    details = _cut(expand_template(cfg.get("ownDetails", ""), blank))
    state = _cut(expand_template(cfg.get("ownState", ""), blank))
    name = _cut(cfg.get("ownName", ""))
    if not details and not state and not name:      # todo vacío: al menos el texto al pasar el mouse
        details = _cut(cfg.get("largeText", ""))
    act = {"activity_type": int(cfg["activityType"]), "name": name, "details": details, "state": state}
    if cfg["showElapsed"]:
        act["start"] = int(start_unix)
    act["large_image"] = cfg["largeImage"] or "claude"
    act["large_text"] = _cut(cfg["largeText"])
    b = _button(cfg)
    if b:
        act["buttons"] = b
    return {k: v for k, v in act.items() if v not in ("", None)}


def build_free_activity(st, cfg, now_playing, game, cover, start_unix, now=None, logo=""):
    """Presence Libre: el nombre de la actividad cambia solo. Prioridad:
    Juego abierto -> «Jugando <juego>» con su icono y la música debajo.
    Claude        -> «Jugando Claude Code» (o Work/Desktop/Web), con la música en la línea 2 / al pasar el mouse.
    Solo música   -> «Escuchando <plataforma>» con la portada.
    Nada          -> el texto propio, si «Ocultar si no hay nada» está apagado.
    Devuelve (actividad o None, ánimo)."""
    en = (cfg.get("ui") or {}).get("lang") == "en"
    np = now_playing if cfg.get("showMusic") and now_playing and now_playing.get("title") else None
    song = ""
    if np:
        song = np["title"] + (" - " + np["artist"] if np.get("artist") else "")

    claude_act, mood = (build_activity(st, cfg, now_playing, start_unix, now) if st else (None, None))

    plat = ""
    if np:
        plat = platform_name(np.get("platform") or "other", "en" if en else "es")
        if np.get("platform") in (None, "other", "browser"):
            plat = "Music" if en else "Música"

    if game:
        # Mientras juegas solo se muestra el juego y la música (Claude no aparece).
        act = {"activity_type": 0, "name": _cut(game["name"]) or "Game", "start": int(game["start"])}
        if np:
            act["details"] = _cut("♪ " + song)
            if _cut(np.get("album")):
                act["state"] = _cut(np["album"])
        act["large_image"] = game.get("icon") or cfg["largeImage"] or "claude"
        act["large_text"] = _cut(game["name"]) or "Game"
        if np and (logo or cover):
            act["small_image"] = logo or cover
            act["small_text"] = _cut(plat)
        b = _button(cfg)
        if b:
            act["buttons"] = b
        return {k: v for k, v in act.items() if v not in ("", None)}, mood or "game"

    if claude_act:
        app = claude_act.get("small_text") or {"code": cfg["nameCode"], "work": cfg["nameWork"],
                                               "desktop": cfg["nameDesktop"], "web": cfg["nameWeb"]}.get(st["source"], "Claude")
        if _cut(app):
            claude_act["name"] = _cut(app)
        return claude_act, mood

    if np:
        act = {"activity_type": 2, "name": plat, "details": _cut(np["title"])}
        if logo:
            act["small_image"] = logo
            act["small_text"] = plat
        if _cut(np.get("artist")):
            act["state"] = _cut(np["artist"])
        act["large_image"] = cover or cfg["largeImage"] or "claude"
        if np.get("tsStart") and np.get("tsEnd"):       # barra de progreso de la canción
            act["start"], act["end"] = int(np["tsStart"]), int(np["tsEnd"])
        lt = _cut(np.get("album")) or _cut(np["title"])
        if lt:
            act["large_text"] = lt
        b = _button(cfg)
        if b:
            act["buttons"] = b
        return {k: v for k, v in act.items() if v not in ("", None)}, "music"

    if not cfg.get("hideWhenNothing", True):      # sin juego, música ni Claude: el texto propio del usuario
        return build_own_activity(cfg, start_unix), "own"
    return None, None
