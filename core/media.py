"""Lo que suena ahora, desde la sesión multimedia de Windows (la misma fuente que Music Presence)."""
import re
import sys

from . import rustcore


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


# Spotify Free: durante los anuncios la sesión de Windows manda un título genérico y ningún artista.
AD_TITLES = {
    "advertisement", "advertising", "ad", "anuncio", "publicidad", "anúncio", "publicidade", "werbung",
    "publicité", "annonce", "pubblicità", "annuncio", "reclame", "reklam", "reklama", "реклама",
    "広告", "광고", "广告", "廣告",
}


def is_ad(platform: str, title: str, artist: str = "", album: str = "") -> bool:
    """True si lo que «suena» es un anuncio de Spotify Free (no una canción)."""
    if platform != "spotify":
        return False
    t = (title or "").strip().lower()
    a = (artist or "").strip().lower()
    if t in AD_TITLES and a in ("", "spotify", t):
        return True
    return not a and not (album or "").strip() and t.startswith("spotify")


def _timeline(s, playing_now: bool):
    """(posición actual, duración) en segundos, o (None, 0) si la app no da la línea de tiempo."""
    try:
        import datetime as dt
        tl = s.get_timeline_properties()
        dur = (tl.end_time - tl.start_time).total_seconds()
        pos = tl.position.total_seconds()
        if dur <= 1:
            return None, 0
        lu = tl.last_updated_time
        if playing_now and lu is not None:
            pos += max(0.0, (dt.datetime.now(dt.timezone.utc) - lu).total_seconds())
        return max(0.0, min(pos, dur)), dur
    except Exception:
        return None, 0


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
            if is_ad(plat, p.title, artist, album):
                continue                                   # anuncio de Spotify Free: no se muestra
            pos, dur = _timeline(s, True)
            return {"title": p.title, "artist": artist, "album": album, "app": app, "platform": plat,
                    "position": pos, "duration": dur}
    return None


def now_playing(only: str = "", apps: dict | None = None):
    if sys.platform != "win32":
        return None
    f = rustcore.get("now_playing")
    if f:
        try:
            r = f(only, apps or {})
            rustcore.ok("now_playing")
            return r
        except Exception:
            rustcore.failed("now_playing")
    try:
        import asyncio
        return asyncio.run(_now_playing(only, apps or {}))
    except Exception:
        return None
