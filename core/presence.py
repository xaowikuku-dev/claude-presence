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
    if cfg.get("musicInState") and mtxt:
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


def build_free_activity(st, cfg, now_playing, game, cover, start_unix, now=None):
    """Modo Libre: el nombre de la actividad cambia solo.
    Juego abierto -> «Jugando <juego>» con su icono y la música debajo.
    Solo Claude   -> «Jugando Claude Code» (o Work/Desktop/Web).
    Solo música   -> «Escuchando <plataforma>» con la portada.
    Devuelve (actividad o None, ánimo)."""
    en = (cfg.get("ui") or {}).get("lang") == "en"
    np = now_playing if cfg.get("showMusic") and now_playing and now_playing.get("title") else None
    song = ""
    if np:
        song = np["title"] + (" - " + np["artist"] if np.get("artist") else "")

    claude_act, mood = (build_activity(st, cfg, now_playing, start_unix, now) if st else (None, None))

    if game:
        app = ""
        if st:
            app = {"code": cfg["nameCode"], "work": cfg["nameWork"], "desktop": cfg["nameDesktop"],
                   "web": cfg["nameWeb"]}.get(st["source"], "Claude")
        lines = []
        if np:
            lines.append("♪ " + song)
        if claude_act and claude_act.get("details"):
            lines.append(claude_act["details"])
        elif app:
            lines.append(app)
        act = {"activity_type": 0, "name": _cut(game["name"]) or "Game", "start": int(game["start"])}
        if lines:
            act["details"] = _cut(lines[0])
        if len(lines) > 1:
            act["state"] = _cut(lines[1])
        act["large_image"] = game.get("icon") or cfg["largeImage"] or "claude"
        act["large_text"] = _cut(game["name"]) or "Game"
        if np and cover:
            act["small_image"] = cover
            act["small_text"] = _cut(song)
        elif claude_act and claude_act.get("small_image"):
            act["small_image"] = claude_act["small_image"]
            if claude_act.get("small_text"):
                act["small_text"] = claude_act["small_text"]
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
        plat = platform_name(np.get("platform") or "other", "en" if en else "es")
        name = plat if np.get("platform") not in (None, "other", "browser") else ("Music" if en else "Música")
        act = {"activity_type": 2, "name": name, "details": _cut(np["title"])}
        if _cut(np.get("artist")):
            act["state"] = _cut(np["artist"])
        act["large_image"] = cover or cfg["largeImage"] or "claude"
        lt = _cut(np.get("album")) or _cut(np["title"])
        if lt:
            act["large_text"] = lt
        b = _button(cfg)
        if b:
            act["buttons"] = b
        return {k: v for k, v in act.items() if v not in ("", None)}, "music"

    return None, None
