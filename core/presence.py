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
