from core.config import NO_COVER_IMAGE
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
    assert other["name"] == "Música" and other["large_image"] == NO_COVER_IMAGE and other["large_image"].startswith("https://")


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


def test_default_large_image_and_claude_keeps_its_own():
    from core.presence import build_own_activity
    assert DEFAULTS["largeImage"].endswith("/img/freepresence.png")
    assert build_own_activity(cfg(), 50)["large_image"] == DEFAULTS["largeImage"]
    act, _ = build_free_activity(ST, cfg(), None, None, "", 50, now=200)
    assert act["large_image"] == "claude"                       # Claude conserva su imagen
    act, _ = build_free_activity(ST, cfg(largeImage="otra"), None, None, "", 50, now=200)
    assert act["large_image"] == "otra"                         # imagen propia del usuario: también en Claude
    act, _ = build_free_activity(ST, cfg(largeImage=""), None, None, "", 50, now=200)
    assert act["large_image"] == "claude"
    own, _ = build_free_activity(None, cfg(hideWhenNothing=False), None, None, "", 50)
    assert own["large_image"] == DEFAULTS["largeImage"]


def test_large_image_migration(tmp_path):
    import json
    from core.config import Config
    for old in ("claude", "", "  "):
        p = tmp_path / "c.json"
        p.write_text(json.dumps({"largeImage": old}), encoding="utf-8")
        assert Config(p).get("largeImage") == DEFAULTS["largeImage"]
    p.write_text(json.dumps({"largeImage": "mi_clave"}), encoding="utf-8")
    assert Config(p).get("largeImage") == "mi_clave"
    p.write_text(json.dumps({"largeImage": "https://x/y.png"}), encoding="utf-8")
    assert Config(p).get("largeImage") == "https://x/y.png"
    assert Config(tmp_path / "nuevo.json").get("largeImage") == DEFAULTS["largeImage"]


def test_large_image_migrates_only_once(tmp_path):
    import json
    from core.config import CONFIG_VERSION, Config
    p = tmp_path / "c.json"
    p.write_text(json.dumps({"largeImage": "claude"}), encoding="utf-8")
    c = Config(p)
    assert c.get("largeImage") == DEFAULTS["largeImage"]
    saved = json.loads(p.read_text(encoding="utf-8"))
    assert saved["configVersion"] == CONFIG_VERSION and saved["largeImage"] == DEFAULTS["largeImage"]
    c.update({"largeImage": "claude", "configVersion": 1})      # «claude» escrito a mano; la versión no se toca
    assert Config(p).get("largeImage") == "claude" and Config(p).get("configVersion") == CONFIG_VERSION


def test_game_default_name_and_music_on():
    act, _ = build_free_activity(ST, cfg(), SONG, GAME, "https://cover.jpg", 50, now=200, logo="https://logo.png")
    assert act["name"] == "Counter-Strike 2" and act["details"] == "♪ LOVE DIVE - IVE"
    assert act["small_image"] == "https://logo.png"


def test_game_music_off_drops_song_everywhere():
    act, _ = build_free_activity(ST, cfg(musicWhileGaming=False), SONG, GAME, "https://cover.jpg", 50,
                                 now=200, logo="https://logo.png")
    assert act["name"] == "Counter-Strike 2" and act["activity_type"] == 0
    assert "details" not in act and "state" not in act and "small_image" not in act
    assert "♪" not in repr(act) and "LOVE DIVE" not in repr(act)
    assert act["large_image"] == "https://cdn/icon.png" and act["large_text"] == "Counter-Strike 2"


def test_game_activity_name_app():
    act, _ = build_free_activity(ST, cfg(gameActivityName="app"), SONG, GAME, "", 50, now=200, logo="https://logo.png")
    assert act["name"] == "FreePresence" and act["activity_type"] == 0
    assert act["details"] == "Jugando Counter-Strike 2" and act["state"] == "♪ LOVE DIVE - IVE"
    assert act["large_text"] == "Counter-Strike 2" and act["small_image"] == "https://logo.png"
    en_cfg = {**cfg(gameActivityName="app"), "ui": {"lang": "en"}}
    en = build_free_activity(ST, en_cfg, None, GAME, "", 50, now=200)[0]
    assert en["details"] == "Playing Counter-Strike 2" and "state" not in en


def test_game_activity_name_app_with_music_off():
    act, _ = build_free_activity(ST, cfg(gameActivityName="app", musicWhileGaming=False), SONG, GAME, "", 50, now=200)
    assert act["name"] == "FreePresence" and act["details"] == "Jugando Counter-Strike 2"
    assert "state" not in act and "small_image" not in act and "♪" not in repr(act)


def test_new_defaults():
    assert DEFAULTS["musicWhileGaming"] is True and DEFAULTS["gameActivityName"] == "game"


# ---------- texto propio al jugar ----------
def test_game_own_lines_with_variables():
    c = cfg(gameDetails="{game} · {time}", gameState="{song} ({platform})")
    act, _ = build_free_activity(ST, c, SONG, GAME, "", 50, now=100 + 3 * 3600 + 5 * 60 + 30, logo="https://logo.png")
    assert act["name"] == "Counter-Strike 2"
    assert act["details"] == "Counter-Strike 2 · 3 h 5 min" and act["state"] == "LOVE DIVE - IVE (Apple Music)"
    assert act["small_image"] == "https://logo.png"


def test_game_own_lines_replace_automatic_ones():
    act, _ = build_free_activity(ST, cfg(gameDetails="Ranked"), SONG, GAME, "", 50, now=200)
    assert act["details"] == "Ranked" and "state" not in act       # sin {song} la canción no va en el texto
    act, _ = build_free_activity(ST, cfg(gameDetails="   ", gameState=""), SONG, GAME, "", 50, now=200)
    assert act["details"] == "♪ LOVE DIVE - IVE"                    # solo espacios = automático


def test_game_own_lines_music_off_and_app_name():
    c = cfg(gameDetails="{game}", gameState="♪ {song}", musicWhileGaming=False, gameActivityName="app")
    act, _ = build_free_activity(ST, c, SONG, GAME, "", 50, now=200, logo="https://logo.png")
    assert act["name"] == "FreePresence" and act["details"] == "Counter-Strike 2"
    assert "state" not in act and "small_image" not in act and "LOVE DIVE" not in repr(act)
    # en modo «FreePresence», si sus líneas quedan vacías al menos se dice qué juego es
    act, _ = build_free_activity(ST, cfg(gameState="{song}", gameActivityName="app"), None, GAME, "", 50, now=200)
    assert act["details"] == "Jugando Counter-Strike 2"


def test_fmt_duration():
    from core.presence import fmt_duration
    assert fmt_duration(20) == "<1 min" and fmt_duration(61) == "1 min"
    assert fmt_duration(3600) == "1 h" and fmt_duration(3600 + 120) == "1 h 2 min" and fmt_duration(-5) == "<1 min"


def test_game_preview_sample_and_real(tmp_path):
    from core.config import Config
    from core.service import Service

    class Rpc:
        connected, client_id, user = False, "", ""
    c = Config(tmp_path / "c.json")
    c.update({"gameDetails": "{game} · {time}"})
    svc = Service(c, detector=object(), rpc=Rpc(), media_fn=lambda *a: None, clock=lambda: 10_000, games=object())
    gp = svc.preview({})["gamePreview"]
    assert gp["sample"] is True and gp["activity"]["details"] == "Minecraft · 25 min"
    svc.rt["game"] = {**GAME, "start": 10_000 - 120}
    gp = svc.preview({"gameDetails": "{time} en {game}"})["gamePreview"]
    assert gp["sample"] is False and gp["activity"]["details"] == "2 min en Counter-Strike 2"
    gp = svc.preview({"hiddenLayers": {"game": True}})["gamePreview"]
    assert gp["activity"] is not None


def test_game_total_hours_off_by_default():
    assert DEFAULTS["showGameTotal"] is False
    act, _ = build_free_activity(ST, cfg(), None, GAME, "", 50, now=200, game_total=120 * 3600)
    assert "state" not in act and "total" not in repr(act)


def test_game_total_hours_in_state_line():
    on = cfg(showGameTotal=True)
    act, _ = build_free_activity(ST, on, None, GAME, "", 50, now=200, game_total=120 * 3600 + 700)
    assert act["state"] == "120 h en total"                                   # sin música: solo el total
    act, _ = build_free_activity(ST, on, SONG, GAME, "", 50, now=200, game_total=120 * 3600)
    assert act["details"] == "♪ LOVE DIVE - IVE" and act["state"] == "LOVE DIVE · 120 h en total"
    act, _ = build_free_activity(ST, cfg(showGameTotal=True, gameActivityName="app"), SONG, GAME, "", 50, now=200,
                                 game_total=7200)
    assert act["state"] == "♪ LOVE DIVE - IVE · 2 h en total"
    en = {**on, "ui": {"lang": "en"}}
    act, _ = build_free_activity(ST, en, None, GAME, "", 50, now=200, game_total=3600)
    assert act["state"] == "1 h total"
    act, _ = build_free_activity(ST, on, None, GAME, "", 50, now=200, game_total=None)
    assert "state" not in act                                                  # sin historial: nada


def test_game_total_under_one_hour():
    act, _ = build_free_activity(ST, cfg(showGameTotal=True), None, GAME, "", 50, now=200, game_total=45 * 60 + 20)
    assert act["state"] == "45 min en total"
    act, _ = build_free_activity(ST, cfg(showGameTotal=True), None, GAME, "", 50, now=200, game_total=30)
    assert "state" not in act


def test_game_total_variable_always_and_own_text_wins():
    c = cfg(gameDetails="{game}", gameState="Llevo {total}")                  # {total} sin el interruptor
    act, _ = build_free_activity(ST, c, SONG, GAME, "", 50, now=200, game_total=5 * 3600)
    assert act["state"] == "Llevo 5 h en total"
    # con texto propio y el interruptor activo, el total solo sale donde esté {total}
    act, _ = build_free_activity(ST, cfg(gameDetails="Ranked", showGameTotal=True), None, GAME, "", 50, now=200,
                                 game_total=5 * 3600)
    assert act["details"] == "Ranked" and "state" not in act
    act, _ = build_free_activity(ST, cfg(gameDetails="{total}"), None, GAME, "", 50, now=200, game_total=None)
    assert "details" not in act                                                # sin historial la variable queda vacía


def test_gamestats_total_seconds():
    from core.gamestats import GameStats
    s = GameStats(None)
    g = {"name": "Minecraft"}
    s.observe(g, 1000)
    s.observe(g, 1060)
    assert s.total_seconds("minecraft") == 60 and s.total_seconds("Minecraft") == 60 and s.total_seconds("otro") == 0
