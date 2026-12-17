"""Horas de Steam: parser VDF, emparejado por nombre, cooldown de 6 h y sincronización."""
import json

from core import steam
from core.config import Config
from core.gamestats import GameStats
from core.service import Service

LOCALCONFIG = '''"UserLocalConfigStore"
{
\t"Software"
\t{
\t\t"Valve"
\t\t{
\t\t\t"Steam"
\t\t\t{
\t\t\t\t"apps"
\t\t\t\t{
\t\t\t\t\t"1030300"
\t\t\t\t\t{
\t\t\t\t\t\t"LastPlayed"\t\t"1700000000"
\t\t\t\t\t\t"Playtime"\t\t"1260"
\t\t\t\t\t}
\t\t\t\t\t"730"
\t\t\t\t\t{
\t\t\t\t\t\t"Playtime"\t\t"34200"
\t\t\t\t\t}
\t\t\t\t\t"999"
\t\t\t\t\t{
\t\t\t\t\t\t"LastPlayed"\t\t"1"
\t\t\t\t\t}
\t\t\t\t}
\t\t\t}
\t\t}
\t}
}
'''


def test_parse_vdf_nested_escapes_and_comments():
    d = steam.parse_vdf('"a" { "b" "x\\\\y" // comentario\n "c" { "d" "1" } "b" "ultimo" } "z" "9"')
    assert d == {"a": {"b": "ultimo", "c": {"d": "1"}}, "z": "9"}
    assert steam.parse_vdf("") == {} and steam.parse_vdf(None) == {}
    assert steam.parse_vdf('"a" { "b" "1"')["a"] == {"b": "1"}          # archivo cortado: lo leído se conserva
    assert steam.parse_vdf('} } "k" "v"') == {"k": "v"}                 # llaves sobrantes no rompen


def test_playtimes_from_localconfig_any_case():
    assert steam.playtimes(steam.parse_vdf(LOCALCONFIG)) == {"1030300": 1260, "730": 34200}
    low = LOCALCONFIG.replace('"Software"', '"software"').replace('"Steam"', '"steam"')
    assert steam.playtimes(steam.parse_vdf(low)) == {"1030300": 1260, "730": 34200}
    assert steam.playtimes({}) == {}


def test_normalize_and_match_names():
    assert steam.normalize("Hollow Knight: Silksong™") == "hollowknightsilksong"
    assert steam.normalize("Counter-Strike 2") == steam.normalize("counter strike 2")
    names = {"730": "Counter-Strike 2", "1030300": "Hollow Knight: Silksong", "5": "Otro"}
    mins = {"730": 34200, "1030300": 1260, "5": 0}
    got = steam.match_games(["COUNTER-STRIKE 2", "Hollow Knight Silksong", "Otro", "Desconocido", ""], names, mins)
    assert got == {"COUNTER-STRIKE 2": 34200, "Hollow Knight Silksong": 1260}     # solo juegos ya registrados y con horas


def test_cooldown_5min():
    assert steam.due(0, 100) and steam.due(None, 100)
    assert not steam.due(1000, 1000 + 5 * 60 - 1)
    assert steam.due(1000, 1000 + 5 * 60)
    assert not steam.due(1000, 1000 + 19, gap=steam.CLOSE_GAP) and steam.due(1000, 1000 + 20, gap=steam.CLOSE_GAP)
    assert steam.due(1000, 1000 + 10, force=True)
    assert steam.due(5000, 100)              # reloj atrasado: no se queda bloqueado


def make_steam(tmp_path):
    root = tmp_path / "Steam"
    (root / "steamapps").mkdir(parents=True)
    lib2 = tmp_path / "Juegos"
    (lib2 / "steamapps").mkdir(parents=True)
    (root / "steamapps" / "libraryfolders.vdf").write_text(
        '"libraryfolders" { "0" { "path" "%s" } "1" { "path" "%s" } }' % (str(root).replace("\\", "\\\\"), str(lib2).replace("\\", "\\\\")),
        encoding="utf-8")
    (root / "steamapps" / "appmanifest_730.acf").write_text('"AppState" { "appid" "730" "name" "Counter-Strike 2" }', encoding="utf-8")
    (lib2 / "steamapps" / "appmanifest_1030300.acf").write_text('"AppState" { "appid" "1030300" "name" "Hollow Knight: Silksong" }', encoding="utf-8")
    (root / "userdata" / "111" / "config").mkdir(parents=True)
    (root / "userdata" / "111" / "config" / "localconfig.vdf").write_text(LOCALCONFIG, encoding="utf-8")
    return root


def test_read_hours_end_to_end(tmp_path):
    root = make_steam(tmp_path)
    assert steam.installed_names(root) == {"730": "Counter-Strike 2", "1030300": "Hollow Knight: Silksong"}
    r = steam.read_hours(["Hollow Knight: Silksong", "Nada"], steam=root)
    assert r == {"ok": True, "error": "", "matches": {"Hollow Knight: Silksong": 1260}}
    assert steam.read_hours(["x"], steam=tmp_path / "vacio")["error"] == "nodata"


def test_read_hours_without_steam(monkeypatch):
    monkeypatch.setattr(steam, "steam_path", lambda: None)
    assert steam.read_hours(["x"]) == {"ok": False, "error": "nosteam", "matches": {}}


class Det:
    last_alive_ts = 0.0

    def state(self, cfg, now=None):
        return None


def make_service(tmp_path, reader, now):
    c = Config(tmp_path / "c.json")
    stats = GameStats(None)
    stats.observe({"name": "Hollow Knight: Silksong"}, 1)
    s = Service(c, detector=Det(), rpc=object(), media_fn=lambda *a: None, clock=lambda: now[0], games=object(), stats=stats)
    s.steam_read = reader
    return c, s, stats


def test_service_connect_sync_and_cooldown(tmp_path):
    calls, now = [], [100000.0]

    def reader(names):
        calls.append(list(names))
        return {"ok": True, "error": "", "matches": {"Hollow Knight: Silksong": 1260}}
    c, s, stats = make_service(tmp_path, reader, now)
    r = s.steam_connect()
    assert r["ok"] and r["matched"] == 1 and c.get("steamConnected") is True and c.get("steamSyncAt") == 100000
    assert s.game_stats()["top"][0]["steamMinutes"] == 1260 and s.game_stats()["steam"] is True
    now[0] += 200
    assert s.steam_sync()["skipped"] and s.steam_connect()["skipped"] and len(calls) == 1      # dentro de 5 min no relee
    now[0] += 200
    assert not s.steam_sync()["skipped"] and len(calls) == 2
    assert s.steam_connect(False)["ok"] and c.get("steamConnected") is False


def test_service_connect_fails_without_steam(tmp_path):
    now = [1000.0]
    c, s, stats = make_service(tmp_path, lambda names: {"ok": False, "error": "nosteam", "matches": {}}, now)
    r = s.steam_connect()
    assert r["error"] == "nosteam" and c.get("steamConnected") is False and c.get("steamSyncAt") == 0


def test_service_connect_with_no_registered_games(tmp_path):
    c = Config(tmp_path / "c.json")
    s = Service(c, detector=Det(), rpc=object(), media_fn=lambda *a: None, games=object(), stats=GameStats(None))
    s.steam_read = lambda names: (_ for _ in ()).throw(AssertionError("no debe leer"))
    assert s.steam_connect()["error"] == "nogames" and c.get("steamConnected") is True


def test_auto_sync_only_when_connected_and_due(tmp_path):
    started, now = [], [10 ** 6]
    c, s, stats = make_service(tmp_path, lambda names: {"ok": True, "error": "", "matches": {}}, now)
    import threading
    real = threading.Thread
    s.steam_sync = lambda *a, **k: started.append(1)
    s._steam_auto(now[0])
    assert started == []                                   # no conectado
    c.update({"steamConnected": True})
    s._steam_auto(now[0])
    import time
    time.sleep(0.2)
    assert started == [1]
    c.update({"steamSyncAt": int(now[0])})
    s._steam_auto(now[0] + 60)
    time.sleep(0.2)
    assert started == [1]                                  # aún en cooldown


def test_steam_read_when_game_closes(tmp_path, monkeypatch):
    monkeypatch.setattr(steam, "CLOSE_DELAY", 0)
    calls, now = [], [10 ** 6]
    c, s, stats = make_service(tmp_path, lambda names: calls.append(1) or {"ok": True, "error": "", "matches": {}}, now)
    import time
    s._steam_on_close({"name": "X"})
    s._steam_on_close(None)
    time.sleep(0.2)
    assert calls == []                                     # Steam no conectado: no lee
    c.update({"steamConnected": True})
    s._steam_on_close({"name": "X"})
    s._steam_on_close({"name": "X"})
    time.sleep(0.2)
    assert calls == []                                     # el juego sigue abierto
    s._steam_on_close(None)
    time.sleep(0.2)
    assert calls == [1]                                    # se cerró: lee
    s._steam_on_close({"name": "Y"})
    s._steam_on_close(None)
    time.sleep(0.2)
    assert calls == [1]                                    # otro cierre a los pocos segundos: no relee
    now[0] += 25
    s._steam_on_close({"name": "Y"})
    s._steam_on_close(None)
    time.sleep(0.2)
    assert calls == [1, 1]
