from core.presence import build_free_activity, has_native_presence
from core.config import NO_COVER_IMAGE

CFG = {"showButton": False, "showMusic": True, "musicWhileGaming": True, "freeCovers": True, "largeImage": "", "ui": {"lang": "es"}}
NP = {"title": "Song", "artist": "Art", "album": "Alb", "platform": "spotify"}


def test_sin_portada_usa_disco_gris():
    act, _ = build_free_activity(None, CFG, NP, None, "", 0)
    assert act["large_image"] == NO_COVER_IMAGE


def test_juego_nativo_solo_musica_y_horas():
    g = {"name": "Zenless Zone Zero", "start": 0, "icon": "https://x/icon.png", "id": "z"}
    assert has_native_presence(g["name"], CFG)
    act, _ = build_free_activity(None, CFG, NP, g, "https://c/c.png", 0, game_total=7200)
    assert act["name"] == "FreePresence" and "Song" in act["details"] and "2" in act["state"]
    assert act["large_image"] == "https://c/c.png"


def test_juego_normal_sigue_igual():
    g = {"name": "Roblox", "start": 0, "icon": "https://x/icon.png", "id": "r"}
    act, _ = build_free_activity(None, CFG, NP, g, "", 0)
    assert act["name"] == "Roblox" and act["large_image"] == "https://x/icon.png"
