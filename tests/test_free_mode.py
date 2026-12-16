from core.config import DEFAULTS
from core.games import Games, build_index, match_process
from core.presence import build_free_activity

DETECTABLE = [
    {"id": "1", "name": "Counter-Strike 2", "executables": [{"name": "win64/cs2.exe", "os": "win32", "is_launcher": False}]},
    {"id": "2", "name": "ROBLOX", "executables": [{"name": "robloxplayerbeta.exe", "os": "win32", "is_launcher": False},
                                                   {"name": "roblox.app", "os": "darwin", "is_launcher": False}]},
    {"id": "3", "name": "Launcher", "executables": [{"name": "launch.exe", "os": "win32", "is_launcher": True}]},
    {"id": "4", "name": "A", "executables": [{"name": "game.exe", "os": "win32", "is_launcher": False}]},
    {"id": "5", "name": "B", "executables": [{"name": "game.exe", "os": "win32", "is_launcher": False}]},
    {"id": "6", "name": "Discord", "executables": [{"name": "discord.exe", "os": "win32", "is_launcher": False}]},
]


def cfg(**kw):
    c = {**DEFAULTS, **kw}
    c["ui"] = {"lang": "es"}
    return c


def test_index_and_match():
    idx = build_index(DETECTABLE)
    assert "launch.exe" not in idx and "discord.exe" not in idx and "roblox.app" not in idx
    assert match_process(idx, "cs2.exe", r"C:\Steam\steamapps\common\Counter-Strike Global Offensive\game\bin\win64\cs2.exe") == ("1", "Counter-Strike 2")
    assert match_process(idx, "cs2.exe", r"C:\otro\cs2.exe") is None          # la carpeta no coincide
    assert match_process(idx, "RobloxPlayerBeta.exe", r"C:\x\RobloxPlayerBeta.exe") == ("2", "ROBLOX")
    assert match_process(idx, "game.exe", r"C:\x\game.exe") is None            # ambiguo: dos juegos distintos
    assert match_process(idx, "notepad.exe", "") is None


SONG = {"title": "LOVE DIVE", "artist": "IVE", "album": "LOVE DIVE", "platform": "apple"}
ST = {"source": "code", "status": "working", "model": "Opus 5.5", "project": "P", "subagents": 0, "sessions": 1}
GAME = {"id": "1", "name": "Counter-Strike 2", "icon": "https://cdn/icon.png", "start": 100}


def test_game_with_music_and_claude():
    act, _ = build_free_activity(ST, cfg(), SONG, GAME, "https://cover.jpg", 50, now=200, logo="https://logo.png")
    assert act["activity_type"] == 0 and act["name"] == "Counter-Strike 2"
    assert act["large_image"] == "https://cdn/icon.png"
    assert act["details"] == "♪ LOVE DIVE - IVE" and act["state"] == "LOVE DIVE"   # álbum, sin Claude
    assert "Claude" not in repr(act.get("state"))
    assert act["small_image"] == "https://logo.png" and act["small_text"] == "Apple Music" and act["start"] == 100
    solo, _ = build_free_activity(ST, cfg(), None, GAME, "", 50, now=200)
    assert "details" not in solo and "small_image" not in solo


def test_claude_only_renames_activity():
    act, mood = build_free_activity(ST, cfg(), None, None, "", 50, now=200)
    assert act["name"] == "Claude Code" and act["activity_type"] == 0 and mood == "working"


def test_music_only_listening():
    act, mood = build_free_activity(None, cfg(), SONG, None, "https://cover.jpg", 50, now=200, logo="https://logo.png")
    assert act["activity_type"] == 2 and act["name"] == "Apple Music" and act["small_image"] == "https://logo.png"
    assert act["details"] == "LOVE DIVE" and act["state"] == "IVE" and act["large_image"] == "https://cover.jpg"
    other, _ = build_free_activity(None, cfg(), {**SONG, "platform": "other"}, None, "", 50)
    assert other["name"] == "Música" and other["large_image"] == "claude"


def test_nothing():
    assert build_free_activity(None, cfg(), None, None, "", 50) == (None, None)
    assert build_free_activity(None, cfg(showMusic=False), SONG, None, "", 50) == (None, None)


def test_games_cache_and_cover(tmp_path):
    calls = []

    def fetch(url, timeout=0):
        calls.append(url)
        if "detectable" in url:
            return DETECTABLE
        if "/rpc" in url:
            return {"icon": "abc"}
        return {"results": [{"artworkUrl100": "https://x/100x100bb.jpg"}]}

    g = Games(tmp_path, fetch=fetch)
    import time
    while g._loading:               # espera al hilo de arranque: comparte el archivo temporal
        time.sleep(0.01)
    g._refresh()
    assert (tmp_path / "games_index.json").exists()
    assert g.icon("1") == "https://cdn.discordapp.com/app-icons/1/abc.png?size=512"
    g.icon("1")
    assert sum("/rpc" in c for c in calls) == 1                          # en caché
    assert g.cover("LOVE DIVE", "IVE") == "https://x/512x512bb.jpg"
    g.cover("LOVE DIVE", "IVE")
    assert sum("itunes" in c for c in calls) == 1


def test_show_music_puts_song_in_line_2():
    from core.presence import build_activity
    act, _ = build_activity(ST, cfg(musicInState=False), SONG, 50, now=200)
    assert "♪ LOVE DIVE - IVE" in act["state"]
    act, _ = build_activity(ST, cfg(showMusic=False), SONG, 50, now=200)
    assert "♪" not in act.get("state", "")
