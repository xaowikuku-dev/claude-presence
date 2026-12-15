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


def _matches(app_id: str, only: str) -> bool:
    items = [x.strip().lower() for x in (only or "").split(";") if x.strip()]
    return not items or any(i in (app_id or "").lower() for i in items)


async def _now_playing(only: str):
    from winsdk.windows.media.control import (
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    )
    mgr = await Manager.request_async()
    for s in mgr.get_sessions():
        app = s.source_app_user_model_id or ""
        if not _matches(app, only):
            continue
        if s.get_playback_info().playback_status != Status.PLAYING:
            continue
        p = await s.try_get_media_properties_async()
        if p and p.title:
            artist, album = clean_artist(p.artist or "", p.album_title or "")
            return {"title": p.title, "artist": artist, "album": album, "app": app}
    return None


def now_playing(only: str = ""):
    if sys.platform != "win32":
        return None
    try:
        import asyncio
        return asyncio.run(_now_playing(only))
    except Exception:
        return None
