"""Lo que suena ahora, desde la sesión multimedia de Windows (la misma fuente que Music Presence)."""
import re
import sys


def clean_artist(artist: str, album: str):
    """Apple Music manda 'Artista — Álbum' en el campo artista."""
    m = re.match(r"^(.+?)\s[—–]\s(.+)$", artist or "")
    if m:
        artist = m.group(1)
        album = album or m.group(2)
    return artist, album


# Plataformas de música reconocidas (por el id de la app que reproduce en Windows).
PLATFORMS = [
    ("apple", "Apple Music", ("applemusic", "itunes", "appleinc.")),
    ("spotify", "Spotify", ("spotify",)),
    ("youtube", "YouTube Music", ("youtube music", "youtubemusic", "youtube-music")),
    ("deezer", "Deezer", ("deezer",)),
    ("tidal", "TIDAL", ("tidal",)),
    ("amazon", "Amazon Music", ("amazonmusic", "amazon music", "amazonmobilellc")),
    ("browser", "Navegador / Browser", ("chrome", "msedge", "firefox", "opera", "brave", "vivaldi", "arc")),
]
PLATFORM_KEYS = [k for k, _n, _m in PLATFORMS] + ["other"]


def platform_of(app_id: str) -> str:
    a = (app_id or "").lower()
    for key, _name, marks in PLATFORMS:
        if any(m in a for m in marks):
            return key
    return "other"


def platform_name(key: str, lang: str = "es") -> str:
    if key == "browser":
        return "Browser" if lang == "en" else "Navegador"
    if key == "other":
        return "Other app" if lang == "en" else "Otra app"
    return next((n for k, n, _m in PLATFORMS if k == key), key)


def _matches(app_id: str, only: str) -> bool:
    items = [x.strip().lower() for x in (only or "").split(";") if x.strip()]
    return not items or any(i in (app_id or "").lower() for i in items)


async def _now_playing(only: str, apps: dict):
    from winsdk.windows.media.control import (
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    )
    mgr = await Manager.request_async()
    for s in mgr.get_sessions():
        app = s.source_app_user_model_id or ""
        if not _matches(app, only):
            continue
        plat = platform_of(app)
        if apps and apps.get(plat) is False:      # plataforma desactivada por el usuario
            continue
        if s.get_playback_info().playback_status != Status.PLAYING:
            continue
        p = await s.try_get_media_properties_async()
        if p and p.title:
            artist, album = clean_artist(p.artist or "", p.album_title or "")
            return {"title": p.title, "artist": artist, "album": album, "app": app, "platform": plat}
    return None


def now_playing(only: str = "", apps: dict | None = None):
    if sys.platform != "win32":
        return None
    try:
        import asyncio
        return asyncio.run(_now_playing(only, apps or {}))
    except Exception:
        return None
