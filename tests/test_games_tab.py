"""Pestaña Juegos: detección, historial de tiempo, iconos locales y tarjeta «detectado ahora»."""
import json
import types

import core.games as games_mod
from core.config import DEFAULT_CLIENT_ID, Config
from core.gamestats import GameStats
from core.service import Service

DETECTABLE = [
    {"id": "1", "name": "Counter-Strike 2", "executables": [{"name": "cs2.exe", "os": "win32", "is_launcher": False}]},
    {"id": "2", "name": "ROBLOX", "executables": [{"name": "robloxplayerbeta.exe", "os": "win32", "is_launcher": False}]},
]


def fake_procs(monkeypatch, procs, visible=None):
    """procs: [(pid, nombre)]. visible: pids con ventana (None = todos)."""
    monkeypatch.setattr(games_mod.procs_mod, "snapshot", lambda: [(pid, 0, n) for pid, n in procs])
    monkeypatch.setattr(games_mod.procs_mod, "exe_of", lambda pid, name="": "C:/x/" + name)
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


# ---------- detección ----------
def test_exe_base_and_old_lists_are_ignored(tmp_path):
    assert games_mod.exe_base(r'"C:\Juegos\Mi Juego.EXE"') == "mi juego.exe" and games_mod.exe_base("") == ""
    (tmp_path / "c.json").write_text(json.dumps({"ignoredGames": ["a"], "customGames": [{"exe": "x.exe"}]}), encoding="utf-8")
    c = Config(tmp_path / "c.json")      # un config viejo con esas listas no rompe nada
    assert "ignoredGames" not in c.all() and "customGames" not in c.all() and c.get("steamConnected") is False


def test_running_finds_visible_game_with_icon(tmp_path, monkeypatch):
    g = make_games(tmp_path)
    fake_procs(monkeypatch, [(1, "cs2.exe"), (2, "RobloxPlayerBeta.exe")])
    r = g.running()
    assert (r["name"], r["exe"], r["id"]) == ("Counter-Strike 2", "cs2.exe", "1") and r["icon"].endswith("/1/ic.png?size=512")
    assert "custom" not in r
    fake_procs(monkeypatch, [(1, "cs2.exe")], visible={99})
    assert g.running() is None                           # sin ventana visible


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


def test_stats_gap_capped(tmp_path):
    s = GameStats(tmp_path)
    s.observe({"name": "A"}, 0)
    s.observe({"name": "A"}, 10)
    s.observe({"name": "A"}, 10 + 3600)                # PC suspendido: no suma la hora
    s.observe({"name": "B"}, 10 + 3601)
    s.close(4000)
    out = s.summary()
    assert {g["name"]: g["totalSeconds"] for g in out["top"]} == {"A": 10, "B": 0}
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

    def running(self):
        self.calls.append(1)
        return self.game

    def cover(self, *a):
        return ""

    def player_logo(self, *a):
        return ""


def test_service_tracks_stats_and_snapshot(tmp_path):
    c = Config(tmp_path / "c.json")
    fg = FakeGames(tmp_path)
    now = [1000.0]
    s = Service(c, detector=Det(), rpc=Rpc(), media_fn=lambda *a: None, clock=lambda: now[0], games=fg)
    s.tick()
    assert fg.calls
    assert s.snapshot()["gameNow"] is None
    fg.game = {"id": "1", "name": "CS2", "icon": "https://i/x.png", "start": 1000, "exe": "cs2.exe"}
    s.tick()
    now[0] = 1020.0
    s.tick()
    snap = s.snapshot()
    assert snap["gameNow"] == {"name": "CS2", "icon": "https://i/x.png", "exe": "cs2.exe"}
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


# ---------- iconos ----------
PNG = b"\x89PNG\r\n\x1a\n" + b"x" * 40


def make_stats(tmp_path, fetch):
    s = GameStats(tmp_path, fetch_bytes=fetch)
    s.sync = lambda fn: fn()                       # descarga síncrona para probar
    return s


def test_icon_downloaded_once_saved_locally_and_served_as_data_url(tmp_path):
    calls = []
    s = make_stats(tmp_path, lambda url: calls.append(url) or PNG)
    g = {"name": "CS2", "icon": "https://cdn/x.png"}
    s.observe(g, 100)
    s.observe(g, 110)
    s.observe(None, 120)
    s.observe(g, 5000)
    assert calls == ["https://cdn/x.png"]            # solo la primera vez
    files = list((tmp_path / "icons").glob("*.png"))
    assert len(files) == 1 and files[0].read_bytes() == PNG
    icon = s.summary()["top"][0]["icon"]
    assert icon.startswith("data:image/png;base64,")
    assert GameStats(tmp_path).summary()["top"][0]["icon"] == icon      # persiste tras reiniciar
    s.clear()
    assert not list((tmp_path / "icons").glob("*")) and s.summary()["top"] == []


def test_icon_failures_do_not_break_and_retry_later(tmp_path):
    state = {"n": 0}

    def fetch(url):
        state["n"] += 1
        if state["n"] == 1:
            raise OSError("sin internet")
        if state["n"] == 2:
            return b"<html>no es imagen</html>"
        return PNG
    s = make_stats(tmp_path, fetch)
    g = {"name": "A", "icon": "https://cdn/a.png"}
    s.observe(g, 0)
    assert s.summary()["top"][0]["icon"] == ""       # sin icono: la interfaz pone la inicial
    s.observe(g, 10)                                   # dentro de los 10 min: no reintenta
    assert state["n"] == 1
    s.observe(g, 700)
    assert state["n"] == 2 and s.summary()["top"][0]["icon"] == ""
    s.observe(g, 1400)
    assert state["n"] == 3 and s.summary()["top"][0]["icon"].startswith("data:image/png")


def test_icon_ignores_non_https_and_missing(tmp_path):
    called = []
    s = make_stats(tmp_path, lambda url: called.append(url) or PNG)
    s.observe({"name": "A", "icon": "http://x/a.png"}, 0)
    s.observe({"name": "B", "icon": ""}, 1)
    assert called == [] and all(g["icon"] == "" for g in s.summary()["top"])
