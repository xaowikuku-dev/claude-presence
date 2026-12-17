"""Pestaña Juegos: ignorados, juegos propios, historial de tiempo y tarjeta «detectado ahora»."""
import json
import types

import core.games as games_mod
from core.config import DEFAULT_CLIENT_ID, Config
from core.gamelists import (add_ignored, clean_custom, clean_ignored, exe_base, is_ignored, remove_custom,
                            remove_ignored, upsert_custom)
from core.gamestats import GameStats
from core.service import Service

DETECTABLE = [
    {"id": "1", "name": "Counter-Strike 2", "executables": [{"name": "cs2.exe", "os": "win32", "is_launcher": False}]},
    {"id": "2", "name": "ROBLOX", "executables": [{"name": "robloxplayerbeta.exe", "os": "win32", "is_launcher": False}]},
]


def fake_procs(monkeypatch, procs, visible=None):
    """procs: [(pid, nombre)]. visible: pids con ventana (None = todos)."""
    objs = [types.SimpleNamespace(pid=pid, info={"name": n, "exe": "C:/x/" + n}) for pid, n in procs]
    monkeypatch.setattr(games_mod.psutil, "process_iter", lambda attrs=None: iter(objs))
    monkeypatch.setattr(games_mod, "visible_window_pids", lambda: visible)


def make_games(tmp_path):
    def fetch(url, timeout=0):
        if "detectable" in url:
            return DETECTABLE
        if "/rpc" in url:
            return {"icon": "ic"}
        return {}
    g = games_mod.Games(tmp_path, fetch=fetch)
    while g._loading:
        pass
    g._refresh()
    return g


# ---------- listas ----------
def test_exe_base_and_clean_ignored():
    assert exe_base(r'"C:\Juegos\Mi Juego.EXE"') == "mi juego.exe"
    assert exe_base("cs2") == "cs2.exe" and exe_base("") == ""
    assert clean_ignored(["  Roblox ", "ROBLOX", "", None, "cs2.exe"]) == ["Roblox", "cs2.exe"]
    assert clean_ignored("no es lista") == []


def test_is_ignored_by_name_or_exe_case_insensitive():
    ign = ["counter-strike 2", "Foo.EXE"]
    assert is_ignored(ign, "Counter-Strike 2", "cs2.exe")
    assert is_ignored(ign, "Otro", "foo.exe") and is_ignored(["foo"], "Otro", "Foo.exe")
    assert not is_ignored(ign, "Roblox", "robloxplayerbeta.exe")
    assert not is_ignored([], "X", "x.exe")
    assert remove_ignored(add_ignored(["A"], "b"), "A") == ["b"]


def test_clean_custom_validates():
    out = clean_custom([{"exe": r"C:\g\Mi.exe", "name": " Mi  Juego ", "image": "https://x/i.png"},
                        {"exe": "mi.exe", "name": "dup"}, {"exe": "", "name": "x"}, "basura",
                        {"exe": "otro", "name": "", "image": "http://inseguro/i.png"}])
    assert out == [{"exe": "mi.exe", "name": "Mi Juego", "image": "https://x/i.png"},
                   {"exe": "otro.exe", "name": "otro", "image": ""}]
    up = upsert_custom(out, "MI.EXE", "Nuevo", "")
    assert [c["name"] for c in up] == ["otro", "Nuevo"]
    assert [c["exe"] for c in remove_custom(up, "otro")] == ["mi.exe"]


def test_config_sanitizes_lists(tmp_path):
    c = Config(tmp_path / "c.json")
    assert c.get("ignoredGames") == [] and c.get("customGames") == []
    c.update({"ignoredGames": ["A", "a", 5], "customGames": [{"exe": "x.exe", "image": "javascript:1"}, 7]})
    assert c.get("ignoredGames") == ["A", "5"]
    assert c.get("customGames") == [{"exe": "x.exe", "name": "x", "image": ""}]
    (tmp_path / "c.json").write_text(json.dumps({"ignoredGames": "mal", "customGames": {"a": 1}}), encoding="utf-8")
    c2 = Config(tmp_path / "c.json")
    assert c2.get("ignoredGames") == [] and c2.get("customGames") == []


# ---------- detección ----------
def test_ignored_game_is_skipped_and_next_found(tmp_path, monkeypatch):
    g = make_games(tmp_path)
    fake_procs(monkeypatch, [(1, "cs2.exe"), (2, "RobloxPlayerBeta.exe")])
    assert g.running()["name"] == "Counter-Strike 2"
    assert g.running(ignored=["counter-strike 2"])["name"] == "ROBLOX"
    assert g.running(ignored=["CS2.EXE"])["name"] == "ROBLOX"
    assert g.running(ignored=["cs2.exe", "roblox"]) is None


def test_custom_game_has_priority_and_image(tmp_path, monkeypatch):
    g = make_games(tmp_path)
    fake_procs(monkeypatch, [(1, "cs2.exe"), (2, "mijuego.exe")])
    custom = [{"exe": "MiJuego.exe", "name": "Mi Juego", "image": "https://img/x.png"}]
    r = g.running(custom=custom)
    assert (r["name"], r["icon"], r["custom"], r["exe"], r["id"]) == ("Mi Juego", "https://img/x.png", True, "mijuego.exe", "custom:mijuego.exe")
    assert g.running(custom=custom, ignored=["Mi Juego"])["name"] == "Counter-Strike 2"
    assert g.running()["name"] == "Counter-Strike 2" and g.running()["custom"] is False


def test_custom_without_image_uses_discord_icon_and_needs_window(tmp_path, monkeypatch):
    g = make_games(tmp_path)
    fake_procs(monkeypatch, [(1, "cs2.exe")])
    r = g.running(custom=[{"exe": "cs2.exe", "name": "Mi CS", "image": ""}])
    assert r["name"] == "Mi CS" and r["icon"].endswith("/1/ic.png?size=512") if "/1/" in r["icon"] else r["icon"]
    fake_procs(monkeypatch, [(1, "cs2.exe")], visible={99})
    assert g.running(custom=[{"exe": "cs2.exe", "name": "Mi CS", "image": ""}]) is None   # sin ventana visible


def test_custom_works_before_index_loads(tmp_path, monkeypatch):
    g = games_mod.Games(tmp_path, fetch=lambda *a, **k: (_ for _ in ()).throw(OSError()))
    while g._loading:
        pass
    fake_procs(monkeypatch, [(1, "solo.exe")])
    assert g.running() is None
    assert g.running(custom=[{"exe": "solo.exe", "name": "Solo", "image": ""}])["icon"] == ""


# ---------- historial ----------
def test_stats_accumulate_sessions_and_persist(tmp_path):
    s = GameStats(tmp_path)
    for t in (1000, 1010, 1020):
        s.observe({"name": "Counter-Strike 2"}, t)
    s.observe(None, 1030)                              # se cerró
    s.observe({"name": "counter-strike 2"}, 5000)       # otra sesión (mismo juego)
    s.observe({"name": "counter-strike 2"}, 5010)
    s.close(5010)
    s2 = GameStats(tmp_path)
    top = s2.summary()["top"]
    assert top[0]["name"] == "Counter-Strike 2" and top[0]["sessions"] == 2 and top[0]["totalSeconds"] == 30
    assert top[0]["lastPlayed"] == 5010


def test_stats_gap_capped_and_ignored_hidden(tmp_path):
    s = GameStats(tmp_path)
    s.observe({"name": "A"}, 0)
    s.observe({"name": "A"}, 10)
    s.observe({"name": "A"}, 10 + 3600)                # PC suspendido: no suma la hora
    s.observe({"name": "B"}, 10 + 3601)
    s.close(4000)
    out = s.summary()
    assert {g["name"]: g["totalSeconds"] for g in out["top"]} == {"A": 10, "B": 0}
    assert [g["name"] for g in s.summary(ignored=["a"])["top"]] == ["B"]
    assert out["recent"][0]["name"] == "B" and out["total"] == 10


def test_stats_corrupt_file_and_clear(tmp_path):
    (tmp_path / "games_stats.json").write_text("{no json", encoding="utf-8")
    s = GameStats(tmp_path)
    assert s.summary()["top"] == []
    s.observe({"name": "X"}, 100)
    s.observe({"name": "X"}, 130)
    s.close(130)
    assert json.loads((tmp_path / "games_stats.json").read_text(encoding="utf-8"))["games"]["x"]["totalSeconds"] == 30
    assert not list(tmp_path.glob("*.tmp"))
    s.clear()
    assert GameStats(tmp_path).summary()["top"] == []
    (tmp_path / "games_stats.json").write_text(json.dumps({"games": {"a": 5, "b": {"name": "", "x": 1}}}), encoding="utf-8")
    assert GameStats(tmp_path).summary()["count"] == 0


def test_stats_in_memory_without_dir():
    s = GameStats(None)
    s.observe({"name": "Z"}, 1)
    s.observe({"name": "Z"}, 11)
    assert s.summary()["top"][0]["totalSeconds"] == 10


# ---------- servicio ----------
class Det:
    last_alive_ts = 0.0

    def state(self, cfg, now=None):
        return None


class Rpc:
    def __init__(self):
        self.connected, self.client_id, self.user = True, DEFAULT_CLIENT_ID, ""

    def connect(self, cid):
        return True

    def update(self, act):
        return True

    def clear(self):
        pass

    def close(self):
        self.connected = False


class FakeGames:
    def __init__(self, tmp):
        self.dir, self.game, self.calls = tmp, None, []

    def running(self, custom=None, ignored=None):
        self.calls.append((custom, ignored))
        return self.game

    def cover(self, *a):
        return ""

    def player_logo(self, *a):
        return ""


def test_service_passes_lists_tracks_stats_and_snapshot(tmp_path):
    c = Config(tmp_path / "c.json")
    c.update({"ignoredGames": ["x"], "customGames": [{"exe": "m.exe", "name": "M"}]})
    fg = FakeGames(tmp_path)
    now = [1000.0]
    s = Service(c, detector=Det(), rpc=Rpc(), media_fn=lambda *a: None, clock=lambda: now[0], games=fg)
    s.tick()
    assert fg.calls[-1] == ([{"exe": "m.exe", "name": "M", "image": ""}], ["x"])
    assert s.snapshot()["gameNow"] is None
    fg.game = {"id": "1", "name": "CS2", "icon": "https://i/x.png", "start": 1000, "exe": "cs2.exe", "custom": False}
    s.tick()
    now[0] = 1020.0
    s.tick()
    snap = s.snapshot()
    assert snap["gameNow"] == {"name": "CS2", "icon": "https://i/x.png", "exe": "cs2.exe", "custom": False}
    assert snap["layers"]["game"] == "CS2"
    assert s.game_stats()["top"][0]["totalSeconds"] == 20
    fg.game = None
    now[0] = 1030.0
    s.tick()
    assert s.snapshot()["gameNow"] is None and (tmp_path / "games_stats.json").exists()
    s.clear_game_stats()
    assert s.game_stats()["top"] == []


def test_service_free_games_off_does_not_track(tmp_path):
    c = Config(tmp_path / "c.json")
    c.update({"freeGames": False})
    fg = FakeGames(tmp_path)
    fg.game = {"id": "1", "name": "CS2", "icon": "", "start": 1}
    s = Service(c, detector=Det(), rpc=Rpc(), media_fn=lambda *a: None, clock=lambda: 5.0, games=fg)
    s.tick()
    assert fg.calls == [] and s.game_stats()["top"] == [] and s.snapshot()["gameNow"] is None


def test_api_game_methods(tmp_path):
    import app
    c = Config(tmp_path / "c.json")
    s = Service(c, detector=Det(), rpc=Rpc(), media_fn=lambda *a: None, games=FakeGames(tmp_path))
    api = app.Api(c, s)
    assert api.add_ignored_game("  ")["ok"] is False
    assert api.add_ignored_game("Roblox")["config"]["ignoredGames"] == ["Roblox"]
    assert api.remove_ignored_game("roblox")["config"]["ignoredGames"] == []
    assert api.save_custom_game("", "x")["error"] == "exe"
    assert api.save_custom_game("a.exe", "A", "http://mal")["error"] == "image"
    r = api.save_custom_game(r"C:\g\A.exe", "A", "https://i/a.png")
    assert r["config"]["customGames"] == [{"exe": "a.exe", "name": "A", "image": "https://i/a.png"}]
    assert api.remove_custom_game("a.exe")["config"]["customGames"] == []
    assert api.get_game_stats()["top"] == [] and api.clear_game_stats()["count"] == 0


def test_pause_clears_detected_game(tmp_path):
    class Rpc:
        connected, client_id, user = False, "", ""
        def close(self):
            pass
        def clear(self):
            return True
    c = Config(tmp_path / "c.json")
    c.update({"enabled": False})
    stats = GameStats(None)
    stats.observe({"name": "ROBLOX"}, 100)
    svc = Service(c, detector=object(), rpc=Rpc(), media_fn=lambda *a: None, clock=lambda: 200, games=object(), stats=stats)
    svc.rt.update(gameNow={"name": "ROBLOX"}, game={"name": "ROBLOX"}, layers={"game": "ROBLOX"})
    svc.tick()
    assert svc.rt["gameNow"] is None and svc.rt["game"] is None and svc.rt["layers"]["game"] is None
    assert stats._cur is None
