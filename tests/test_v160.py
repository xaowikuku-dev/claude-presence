"""v1.6.0: filtros del historial, horas de Steam, música, racha, portadas, actualizador seguro y reposo."""
import time
from datetime import date, timedelta

from core import games as games_mod
from core.config import Config
from core.gamestats import GameStats
from core.musicstats import MusicStats
from core.service import Service
from core.streak import Streak

NOW = time.mktime((2026, 6, 17, 12, 0, 0, 0, 0, -1))
DAY = 86400


def play(stats, name, start, secs, step=60):
    t = start
    while t <= start + secs:
        stats.observe({"name": name}, t)
        t += step
    stats.observe(None, t)


def test_game_ranges_and_steam(tmp_path):
    s = GameStats(None)
    play(s, "Game A", NOW - 10 * DAY, 3600)       # hace 10 días: 1 h
    play(s, "Game A", NOW - 3600, 600)             # hoy: 10 min
    play(s, "Game B", NOW - 2 * DAY, 1200)         # hace 2 días: 20 min
    s.set_steam({"Game A": 50 * 60})               # Steam: 50 min (menos que lo medido: no se suma doble)
    tot = s.summary(rng="total", now=NOW)
    assert tot["total"] == tot["top"][0]["periodSeconds"] + tot["top"][1]["periodSeconds"]
    assert s.summary(rng="today", now=NOW)["count"] == 1
    assert [g["name"] for g in s.summary(rng="3d", now=NOW)["top"]] == ["Game B", "Game A"]
    assert s.summary(rng="week", now=NOW)["count"] == 2 and s.summary(rng="month", now=NOW)["count"] == 2
    assert s.summary(rng="today", now=NOW)["top"][0]["periodSeconds"] == 600
    # Steam con más horas que FreePresence: el total las usa (solo con steam=True y en «total»)
    s.set_steam({"Game A": 40 * 60})
    assert s.summary(rng="total", steam=True, now=NOW)["top"][0]["periodSeconds"] == 40 * 3600
    assert s.summary(rng="total", steam=False, now=NOW)["top"][0]["periodSeconds"] < 40 * 3600
    assert s.summary(rng="week", steam=True, now=NOW)["top"][0]["periodSeconds"] < 3600
    assert s.total_seconds("game a", steam=True) == 40 * 3600 and s.total_seconds("game a") < 40 * 3600


def test_game_range_remembered(tmp_path):
    c = Config(tmp_path / "c.json")
    svc = Service(c, detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=GameStats(None))
    assert svc.game_stats("week")["range"] == "week"
    assert c.get("gameRange") == "week" and svc.game_stats()["range"] == "week"
    c.update({"gameRange": "bogus"})
    assert c.get("gameRange") == "total"


def test_steam_totals_follow_show_total(tmp_path):
    c = Config(tmp_path / "c.json")
    st = GameStats(None)
    play(st, "Game A", NOW - 100, 120)
    st.set_steam({"Game A": 600 * 60})
    svc = Service(c, detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=st)
    c.update({"steamConnected": True, "showGameTotal": False})
    assert svc.game_stats("total")["top"][0]["periodSeconds"] < 3600
    c.update({"showGameTotal": True})
    assert svc.game_stats("total")["top"][0]["periodSeconds"] == 600 * 3600 and svc.game_stats()["withSteam"]


def test_pick_cover_matches_title_and_artist():
    items = [
        {"trackName": "LOVE DIVE", "artistName": "Otro Artista", "artworkUrl100": "https://x/wrong/100x100bb.jpg"},
        {"trackName": "Love Dive (Remix)", "artistName": "IVE", "artworkUrl100": "https://x/right/100x100bb.jpg"},
    ]
    assert games_mod.pick_cover(items, "Love Dive", "IVE") == "https://x/right/512x512bb.jpg"
    assert games_mod.pick_cover(items[:1], "Love Dive", "IVE") == ""          # otro artista: sin portada
    assert games_mod.pick_cover([{"trackName": "Nada", "artistName": "IVE", "artworkUrl100": "https://x/a/100x100bb.jpg"}],
                                "Love Dive", "IVE") == ""
    feat = [{"trackName": "Song", "artistName": "A & B", "artworkUrl100": "https://x/f/100x100bb.jpg"}]
    assert games_mod.pick_cover(feat, "Song (feat. B)", "A, B") == "https://x/f/512x512bb.jpg"


def test_apple_logo_override_is_new_file():
    assert games_mod.PLAYER_LOGO_OVERRIDE["apple"].endswith("/img/apple-music-3.png")


def test_music_stats(tmp_path):
    ms = MusicStats(tmp_path, fetch_json=lambda u: {"data": [{"name": "IVE", "picture_medium": "https://x/p.jpg"}]},
                    fetch_bytes=lambda u: b"\xff\xd8\xff" + b"0" * 50)
    ms.sync = lambda fn: fn()
    song = lambda t, a: {"title": t, "artist": a, "album": "", "platform": "apple", "position": None, "duration": 0}
    t = NOW
    for i in range(6):                                   # hace 40 días: fuera de la semana y el mes
        ms.observe(song("Viejo", "Antiguo"), NOW - 40 * DAY + i * 60)
    ms.observe(None, NOW - 39 * DAY)
    for i in range(10):                                  # 10 min de IVE
        ms.observe(song("LOVE DIVE", "IVE"), t + i * 60, "https://c/1.jpg")
    for i in range(3):                                   # 3 min de otro artista
        ms.observe(song("Monaco", "Bad Bunny"), t + 700 + i * 60)
    ms.observe(None, t + 900)
    w = ms.summary("week", now=t + 1000)
    assert [a["name"] for a in w["artists"]] == ["IVE", "Bad Bunny"]
    assert w["artists"][0]["plays"] == 1 and w["artists"][0]["seconds"] == 540
    assert w["artists"][0]["img"].startswith("data:image/jpeg")
    assert [x["title"] for x in w["recent"]][:2] == ["Monaco", "LOVE DIVE"] and w["recent"][1]["cover"] == "https://c/1.jpg"
    assert "Antiguo" not in [a["name"] for a in ms.summary("month", now=t + 1000)["artists"]]
    assert "Antiguo" in [a["name"] for a in ms.summary("total", now=t + 1000)["artists"]]
    ms.close(t)
    again = MusicStats(tmp_path)                         # se guarda y se vuelve a leer
    assert again.summary("total", now=t + 1000)["artists"][0]["name"] == "IVE"
    again.clear()
    assert again.summary("total")["artists"] == []


def test_music_repeat_counts_new_play():
    ms = MusicStats(None)
    np = lambda pos: {"title": "A", "artist": "B", "position": pos, "duration": 100}
    for i, pos in enumerate([5, 35, 65, 95, 2, 40, 70]):
        ms.observe(np(pos), NOW + i * 30)
    assert len(ms._listens) == 2


def test_streak(tmp_path):
    st = Streak(tmp_path, min_seconds=600)
    day0 = date(2026, 6, 17)
    ts = lambda d, h=12: time.mktime((d.year, d.month, d.day, h, 0, 0, 0, 0, -1))
    for back in (3, 2, 1, 0):                           # 4 días seguidos, hoy el último
        d = day0 - timedelta(days=back)
        for i in range(0, 14):                          # 13 min de presencia
            st.observe(True, ts(d) + i * 60)
        st.observe(False, ts(d) + 3600)
    s = st.summary(ts(day0, 13))
    assert s["current"] == 4 and s["best"] == 4 and s["todayDone"]
    assert [d["on"] for d in s["week"]] == [False, True, True, True, True, False, False][:7] or sum(d["on"] for d in s["week"]) >= 3
    # mañana sin presencia aún: la racha sigue viva; pasado mañana sin presencia: se rompe
    assert st.summary(ts(day0 + timedelta(days=1)))["current"] == 4
    assert st.summary(ts(day0 + timedelta(days=2)))["current"] == 0
    assert st.summary(ts(day0 + timedelta(days=2)))["best"] == 4
    st.close(ts(day0))
    assert Streak(tmp_path, min_seconds=600).summary(ts(day0, 13))["current"] == 4


def test_streak_short_day_does_not_count():
    st = Streak(None, min_seconds=600)
    for i in range(5):
        st.observe(True, NOW + i * 60)
    assert st.summary(NOW + 400)["current"] == 0 and not st.summary(NOW + 400)["todayDone"]


def test_update_requires_digest_and_trusted_host(monkeypatch):
    import app
    from app import Api, _trusted_download_host
    assert _trusted_download_host("https://github.com/x/y/releases/download/v1/a.exe")
    assert _trusted_download_host("https://objects.githubusercontent.com/abc")
    assert not _trusted_download_host("http://github.com/x")
    assert not _trusted_download_host("https://github.com.evil.com/x")
    assert not _trusted_download_host("https://evilgithubusercontent.com/x")
    monkeypatch.setattr(app, "FROZEN", True)
    api = Api(Config(None), object())
    url = f"https://github.com/{app.UPDATE_REPO}/releases/download/v9/FreePresence-Setup-9.exe"
    api._update = {"download": url, "latest": "9", "digest": ""}
    assert api.start_update()["ok"] is False
    api._update = {"download": url, "latest": "9", "digest": "sha256:" + "a" * 63}
    assert api.start_update()["ok"] is False


class _Cfg:
    def __init__(self, base):
        self.base = base

    def get(self, k):
        return self.base


def test_idle_interval_grows_then_resets():
    svc = Service(_Cfg(5), detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=GameStats(None))
    assert svc._interval() == 5
    svc._idle_ticks = 6
    assert svc._interval() == 15
    svc.cfg = _Cfg(60)
    assert svc._interval() == 60


def test_examples_respect_options(tmp_path):
    c = Config(tmp_path / "c.json")
    st = GameStats(None)
    play(st, "Game A", NOW - 3 * DAY, 7200)
    ms = MusicStats(None)
    for i in range(3):
        ms.observe({"title": "Song", "artist": "Art", "album": "Alb", "platform": "apple"}, NOW + i * 60)
    svc = Service(c, detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=st, music=ms,
                  clock=lambda: NOW + 300)
    ex = svc._examples(c.all())
    kinds = sorted(e["meta"]["kind"] for e in ex)
    assert kinds == ["claude", "custom", "game_music", "game_text", "game_total", "music"]
    by = {e["meta"]["kind"]: e for e in ex}
    assert by["game_music"]["activity"]["name"] == "Game A" and by["game_music"]["meta"]["platform"] == "apple"
    assert by["music"]["activity"]["name"] == "Apple Music" and "end" in by["music"]["activity"]     # barra de progreso
    assert by["claude"]["activity"]["name"] == "Claude Code"
    assert "h" in by["game_total"]["activity"]["state"] and "Game A · " in by["game_text"]["activity"]["details"]
    assert by["custom"]["activity"]["details"] == "Mi estado" and by["custom"]["activity"]["buttons"]
    c.update({"freeGames": False, "claudeEnabled": False})
    assert sorted(e["meta"]["kind"] for e in svc._examples(c.all())) == ["custom", "music"]
    c.update({"showMusic": False, "freeGames": True, "claudeEnabled": True})
    assert "music" not in [e["meta"]["kind"] for e in svc._examples(c.all())]


def test_examples_without_history_use_demo_games_and_songs(tmp_path):
    c = Config(tmp_path / "c.json")
    svc = Service(c, detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=GameStats(None),
                  music=MusicStats(None), clock=lambda: NOW)
    for _ in range(5):
        ex = svc._examples(c.all())
        assert len(ex) == 6
        g = [e for e in ex if e["meta"]["kind"] == "game_music"][0]
        assert g["meta"]["game"] in {"Fortnite", "Counter-Strike 2", "Minecraft", "Roblox", "VALORANT"}
        assert g["activity"]["large_image"].startswith("img/demo/") and g["meta"]["music"]
