"""v1.7.0: No molestar, privacidad por juego, escaneo con batería baja, Epic, copia de seguridad y estadísticas de uso."""
import io
import json
import time
import zipfile

from app import _png_bytes
from core import backup, epic, usage
from core.config import DEFAULT_CLIENT_ID, Config
from core.games import Games
from core.gamestats import GameStats
from core.musicstats import MusicStats
from core.presence import build_free_activity
from core.service import Service
from core.streak import Streak

NOW = time.mktime((2026, 12, 18, 23, 30, 0, 0, 0, -1))
DAY = 86400


def svc(cfg, **kw):
    kw.setdefault("clock", lambda: NOW)
    d = dict(detector=object(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=GameStats(None),
             music=MusicStats(None), streak=Streak(None))
    d.update(kw)
    return Service(cfg, **d)


def test_config_new_keys_are_validated(tmp_path):
    c = Config(tmp_path / "c.json")
    c.update({"flameColor": "nope", "dndFrom": "25:99", "dndTo": "06:30", "usageRange": "month",
              "gamePrivacy": {" Fortnite ": "anon", "X": "otra", "Roblox": "hide"}})
    d = c.all()
    assert d["flameColor"] == "classic" and d["dndFrom"] == "00:00" and d["dndTo"] == "06:30" and d["usageRange"] == "month"
    assert d["gamePrivacy"] == {"fortnite": "anon", "roblox": "hide"}
    c2 = Config(tmp_path / "c.json")
    assert c2.all()["gamePrivacy"] == d["gamePrivacy"]


def test_dnd_window_crossing_midnight():
    c = Config(None)
    c.update({"dndEnabled": True, "dndFrom": "22:00", "dndTo": "07:00"})
    s = svc(c)
    at = lambda h, m: time.mktime((2026, 12, 18, h, m, 0, 0, 0, -1))
    assert s.in_dnd(now=at(23, 30)) and s.in_dnd(now=at(3, 0)) and s.in_dnd(now=at(6, 59))
    assert not s.in_dnd(now=at(7, 0)) and not s.in_dnd(now=at(12, 0)) and not s.in_dnd(now=at(21, 59))
    c.update({"dndFrom": "08:00", "dndTo": "14:00"})
    assert s.in_dnd(now=at(8, 0)) and not s.in_dnd(now=at(14, 0))
    c.update({"dndFrom": "08:00", "dndTo": "08:00"})
    assert not s.in_dnd(now=at(8, 0))
    c.update({"dndEnabled": False, "dndFrom": "00:00", "dndTo": "23:59"})
    assert not s.in_dnd(now=at(12, 0))


def test_dnd_clears_presence_but_keeps_history():
    class Rpc:
        connected = True
        client_id = ""
        user = ""
        cleared = 0

        def clear(self):
            self.cleared += 1

        def update(self, act):
            return True

    class G:
        def running(self):
            return {"id": "1", "name": "Game", "icon": "", "start": int(NOW) - 600, "exe": "g.exe"}

        def cover(self, *a):
            return ""

        def player_logo(self, *a):
            return ""

    c = Config(None)
    c.update({"claudeEnabled": False, "dndEnabled": True, "dndFrom": "22:00", "dndTo": "07:00"})
    rpc, st = Rpc(), GameStats(None)
    s = Service(c, detector=object(), rpc=rpc, media_fn=lambda *a: None, games=G(), stats=st, music=MusicStats(None),
                streak=Streak(None), clock=lambda: NOW)
    s._sent = True
    s.tick()
    assert s.snapshot()["code"] == "dnd" and not s.snapshot()["shown"] and rpc.cleared == 1
    s.clock = lambda: NOW + 60
    s.tick()
    assert st.summary(rng="today", now=NOW + 60)["count"] == 1          # el historial del juego sigue sumando


def test_privacy_anon_and_hide():
    cfg = {**Config(None).all(), "showMusic": False}
    game = {"id": "1", "name": "Secret Game", "icon": "https://x/y.png", "start": int(NOW) - 600, "anon": True}
    act, _ = build_free_activity(None, cfg, None, game, "", int(NOW) - 60, now=NOW, game_total=7200 * 3600)
    assert act["name"] == "FreePresence" and act["details"] == "Jugando un juego" and "Secret" not in json.dumps(act)
    assert "state" not in act and act["large_image"] == cfg["largeImage"]
    en = {**cfg, "ui": {"lang": "en"}}
    assert build_free_activity(None, en, None, game, "", int(NOW) - 60, now=NOW)[0]["details"] == "Playing a game"


def test_service_applies_game_privacy():
    seen = {}

    class Rpc:
        connected = True
        client_id = DEFAULT_CLIENT_ID
        user = ""

        def clear(self):
            pass

        def update(self, act):
            seen["act"] = act
            return True

    class G:
        def running(self):
            return {"id": "1", "name": "Secret Game", "icon": "https://x/y.png", "start": int(NOW) - 600, "exe": "g.exe"}

        def cover(self, *a):
            return ""

        def player_logo(self, *a):
            return ""

    c = Config(None)
    c.update({"claudeEnabled": False, "gamePrivacy": {"secret game": "anon"}})
    st = GameStats(None)
    s = Service(c, detector=object(), rpc=Rpc(), media_fn=lambda *a: None, games=G(), stats=st, music=MusicStats(None),
                streak=Streak(None), clock=lambda: NOW)
    s.tick()
    assert "Secret" not in json.dumps(seen["act"]) and seen["act"]["details"] == "Jugando un juego"
    assert st.summary(rng="total", now=NOW)["top"][0]["name"] == "Secret Game"      # el historial conserva el nombre
    seen.clear()
    c.update({"gamePrivacy": {"secret game": "hide"}})
    s._last_json = ""
    s.tick()
    assert "Secret" not in json.dumps(seen.get("act") or {})


def test_battery_saver_slows_scan():
    c = Config(None)
    c.update({"updateSeconds": 2, "batterySaver": True})
    s = svc(c, battery_fn=lambda: (15, False))
    assert s._interval() == 15
    s2 = svc(c, battery_fn=lambda: (15, True))
    assert s2._interval() == 2                      # con cargador no se ahorra
    s3 = svc(c, battery_fn=lambda: (80, False))
    assert s3._interval() == 2
    s4 = svc(c, battery_fn=lambda: None)            # PC de escritorio
    assert s4._interval() == 2
    c.update({"batterySaver": False})
    assert s._interval() == 2


def test_epic_manifests_and_matching(tmp_path):
    (tmp_path / "a.item").write_text(json.dumps({"DisplayName": "Rocket League", "AppName": "Sugar", "AppCategories": ["public", "games", "applications"],
                                                 "InstallLocation": "C:\\Epic Games\\RocketLeague", "LaunchExecutable": "Binaries/Win64/RocketLeague.exe"}), encoding="utf-8")
    (tmp_path / "b.item").write_text(json.dumps({"DisplayName": "Unreal Engine", "AppName": "UE_5", "AppCategories": ["public", "applications"],
                                                 "InstallLocation": "C:\\Epic Games\\UE_5"}), encoding="utf-8")
    (tmp_path / "c.item").write_text(json.dumps({"DisplayName": "Half", "AppName": "H", "InstallLocation": "D:\\H", "bIsIncompleteInstall": True}), encoding="utf-8")
    (tmp_path / "bad.item").write_text("{no es json", encoding="utf-8")
    m = epic.load_manifests(tmp_path)
    assert [x["name"] for x in m] == ["Rocket League"]
    assert epic.match_exe(m, r"C:\Epic Games\RocketLeague\Binaries\Win64\RocketLeague.exe") == ("Sugar", "Rocket League")
    assert epic.match_exe(m, r"C:\Epic Games\RocketLeague\Binaries\Win64\CrashReportClient.exe") is None
    assert epic.match_exe(m, r"C:\Epic Games\RocketLeague2\x.exe") is None
    assert epic.match_exe(m, "") is None
    assert epic.load_manifests(tmp_path / "no_existe") == []


def test_games_use_epic_name_and_discord_logo(tmp_path):
    (tmp_path / "a.item").write_text(json.dumps({"DisplayName": "Rocket League", "AppName": "Sugar", "AppCategories": ["games"],
                                                 "InstallLocation": "C:\\Epic Games\\RocketLeague"}), encoding="utf-8")
    g = Games(tmp_path / "data", fetch=lambda *a, **k: {}, epic_dir=tmp_path)
    ep = g._epic_games()
    assert g._match_epic(ep, r"C:\Epic Games\RocketLeague\RocketLeague.exe") == ("epic:Sugar", "Rocket League")
    g._idx = {"rocketleague.exe": [["1234", "Rocket League", "rocketleague.exe"]]}
    assert g._match_epic(ep, r"C:\Epic Games\RocketLeague\RocketLeague.exe") == ("1234", "Rocket League")


def test_backup_roundtrip_and_validation(tmp_path):
    src, dst = tmp_path / "src", tmp_path / "dst"
    src.mkdir()
    dst.mkdir()
    (src / "config.json").write_text(json.dumps({"flameColor": "blue", "anonId": "abc", "pendingMinutes": 9}), encoding="utf-8")
    (src / "streak.json").write_text(json.dumps({"days": {"2026-12-18": 4000}, "best": 3}), encoding="utf-8")
    (src / "icons_cache.bin").write_text("x")
    z = tmp_path / "copia.zip"
    r = backup.export_zip(src, z, "1.7.0")
    assert r["ok"] and r["files"] == ["config.json", "streak.json"]
    (dst / "config.json").write_text(json.dumps({"flameColor": "green"}), encoding="utf-8")
    rd = backup.read_zip(z)
    assert rd["ok"] and "anonId" not in json.loads(rd["files"]["config.json"])
    done = backup.apply_import(dst, rd["files"], now=NOW)
    assert sorted(done) == ["config.json", "streak.json"]
    assert json.loads((dst / "config.json").read_text(encoding="utf-8"))["flameColor"] == "blue"
    old = list((dst / "backups").glob("antes-de-importar-*/config.json"))
    assert old and json.loads(old[0].read_text(encoding="utf-8"))["flameColor"] == "green"
    # archivos que no son copias
    assert backup.read_zip(tmp_path / "no_existe.zip")["error"] == "notzip"
    bad = tmp_path / "bad.zip"
    with zipfile.ZipFile(bad, "w") as zf:
        zf.writestr("config.json", "{}")
    assert backup.read_zip(bad)["error"] == "notbackup"
    bad2 = tmp_path / "bad2.zip"
    with zipfile.ZipFile(bad2, "w") as zf:
        zf.writestr("backup.json", json.dumps({"app": "FreePresence", "format": 1}))
        zf.writestr("config.json", "no es json")
        zf.writestr("../evil.json", "{}")
    assert backup.read_zip(bad2)["error"] == "corrupt"
    assert backup.export_zip(tmp_path / "vacia", tmp_path / "x.zip")["error"] == "nodata"


def test_service_replace_data_reloads_from_disk(tmp_path):
    from core.streak import Streak as S
    c = Config(None)
    st = S(tmp_path)
    st.observe(True, NOW)
    s = svc(c, streak=st)

    def write():
        (tmp_path / "streak.json").write_text(json.dumps({"days": {"2026-12-18": 5000}, "best": 7}), encoding="utf-8")
    s.replace_data(write)
    assert s.streak is None
    s.games = type("G", (), {"dir": tmp_path})()
    assert s._streak().summary(NOW)["best"] == 7


def test_usage_summary_week_and_total():
    st = Streak(None)
    day = lambda n: time.strftime("%Y-%m-%d", time.localtime(NOW - n * DAY))
    st._days = {day(0): 3600, day(1): 7200, day(9): 1800, day(40): 600}
    gs, ms = GameStats(None), MusicStats(None)
    t = NOW - 3600
    while t < NOW - 3000:
        gs.observe({"name": "Game A"}, t)
        ms.observe({"title": "S", "artist": "Art", "album": "", "platform": "apple"}, t)
        t += 60
    gs.observe(None, t)
    ms.observe(None, t)
    w = usage.summary(st, gs, ms, "week", NOW)
    assert len(w["series"]) == 7 and w["series"][-1]["today"] and w["series"][-1]["seconds"] == 3600
    assert w["presenceSeconds"] == 10800 and w["peak"] == 5 and w["prevSeconds"] == 1800
    assert w["games"][0]["name"] == "Game A" and w["artists"][0]["name"] == "Art"
    assert usage.summary(st, gs, ms, "today", NOW)["presenceSeconds"] == 3600
    assert len(usage.summary(st, gs, ms, "month", NOW)["series"]) == 30
    y = usage.summary(st, gs, ms, "year", NOW)
    assert len(y["series"]) == 12 and y["presenceSeconds"] == 13200
    tot = usage.summary(st, gs, ms, "total", NOW)
    assert tot["presenceSeconds"] == 13200 and tot["series"][-1]["today"] and len(tot["series"]) >= 2
    empty = usage.summary(Streak(None), GameStats(None), MusicStats(None), "week", NOW)
    assert empty["peak"] == -1 and empty["games"] == [] and empty["presenceSeconds"] == 0
    assert usage.summary(None, None, None, "nonsense", NOW)["range"] == "week"


def test_png_bytes_validation():
    import base64
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 20
    assert _png_bytes("data:image/png;base64," + base64.b64encode(png).decode()) == png
    assert _png_bytes("data:image/png;base64," + base64.b64encode(b"hola").decode()) is None
    assert _png_bytes("data:text/html;base64,AAAA") is None and _png_bytes(None) is None
