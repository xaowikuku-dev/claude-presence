import json
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core import detect
from core.config import DEFAULT_CLIENT_ID, Config
from core.detect import Detector, ProcState, format_model, parse_tail
from core.media import clean_artist
from core.presence import build_activity, expand_template, get_mood
from core.service import Service


# ---------- config ----------
def test_config_defaults_and_clientid(tmp_path):
    c = Config(tmp_path / "c.json")
    assert c.client_id() == DEFAULT_CLIENT_ID
    c.update({"clientId": "123456789012345678", "updateSeconds": 1, "idleSeconds": "abc"})
    assert c.client_id() == "123456789012345678"
    assert c.get("updateSeconds") == 2            # mínimo
    assert c.get("idleSeconds") == 45             # inválido → valor por defecto
    c.update({"clientId": "no-es-numero"})
    assert c.client_id() == DEFAULT_CLIENT_ID


def test_config_roundtrip_and_reset(tmp_path):
    p = tmp_path / "c.json"
    c = Config(p)
    c.update({"details": "hola", "ui": {"theme": "oled"}, "clientId": "123456789012345678"})
    c2 = Config(p)
    assert c2.get("details") == "hola" and c2.get("ui")["theme"] == "oled"
    c2.reset()
    assert c2.get("details") != "hola" and c2.get("clientId") == "123456789012345678"


def test_config_ignores_unknown_and_bad_json(tmp_path):
    p = tmp_path / "c.json"
    p.write_text("{no json", encoding="utf-8")
    assert Config(p).get("enabled") is True
    p.write_text(json.dumps({"zzz": 1, "enabled": False}), encoding="utf-8-sig")
    c = Config(p)
    assert c.get("enabled") is False and "zzz" not in c.all()


# ---------- plantillas ----------
def test_format_model():
    assert format_model("claude-opus-5-5-20260101") == "Opus 5.5"
    assert format_model("claude-sonnet-5-5") == "Sonnet 5.5"
    assert format_model("claude-3-5-sonnet-20241022") == "Sonnet 3.5"
    assert format_model("") == ""


def test_expand_template_cleans_separators():
    v = {"app": "Claude Code", "model": "", "project": "Mi", "status": "Trabajando", "subagents": ""}
    assert expand_template("{app} · {model}", v) == "Claude Code"
    assert expand_template("{status} · {project} {subagents}", v) == "Trabajando · Mi"
    assert expand_template("{status} · {model} · {project}", v) == "Trabajando · Mi"
    assert expand_template("{nada}", v) == ""


def _cfg(tmp_path, **kw):
    c = Config(tmp_path / "x.json")
    c.update(kw)
    return c.all()


def test_build_activity_basic(tmp_path):
    cfg = _cfg(tmp_path)
    st = {"source": "code", "status": "working", "model": "Opus 5.5", "project": "P", "subagents": 2, "sessions": 1}
    now = time.time()
    act, mood = build_activity(st, cfg, None, int(now) - 120, now)
    assert act["details"] == "Claude Code · Opus 5.5"
    assert act["state"] == "Trabajando · P +2 subagentes"
    assert mood == "subagents" and act["small_image"] == "claude_work"
    assert act["start"] == int(now) - 120 and act["large_image"] == "claude"


def test_mood_rules():
    now = 1000
    assert get_mood("code", "working", 0, now - 5, now) == "hello"
    assert get_mood("code", "working", 0, now - 60, now) == "working"
    assert get_mood("code", "idle", 0, now - 60, now) == "idle"
    assert get_mood("desktop", "open", 0, now - 5, now) == "open"
    assert get_mood("web", "open", 0, now - 60, now) == "web"


def test_music_in_hover_and_state(tmp_path):
    cfg = _cfg(tmp_path, musicInState=True)
    st = {"source": "code", "status": "idle", "model": "", "project": "", "subagents": 0, "sessions": 0}
    np = {"title": "Canción", "artist": "Artista", "album": "Álbum"}
    act, _ = build_activity(st, cfg, np, 0, 10_000)
    assert act["large_text"] == "♪ Canción - Artista"
    assert act["state"].endswith("♪ Canción - Artista")
    cfg2 = _cfg(tmp_path, showMusic=False)
    act2, _ = build_activity(st, cfg2, np, 0, 10_000)
    assert act2["large_text"] == "FreePresence"


def test_button_needs_https(tmp_path):
    st = {"source": "web", "status": "open", "model": "", "project": "", "subagents": 0, "sessions": 0}
    assert "buttons" not in build_activity(st, _cfg(tmp_path, buttonLabel="Hola", buttonUrl="ftp://x"), None, 0, 1e9)[0]
    a = build_activity(st, _cfg(tmp_path, buttonLabel="Hola", buttonUrl="https://x.com"), None, 0, 1e9)[0]
    assert a["buttons"] == [{"label": "Hola", "url": "https://x.com"}]


def test_clean_artist_apple_music():
    assert clean_artist("Artista — Álbum", "") == ("Artista", "Álbum")
    assert clean_artist("Artista — Álbum", "Otro") == ("Artista", "Otro")
    assert clean_artist("Solo", "") == ("Solo", "")


# ---------- detección ----------
def _write_transcript(path, model="claude-opus-5-5", cwd=r"C:\\Users\\x\\Mi Proyecto", age=0):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps({"cwd": cwd, "message": {"model": model}}) + "\n", encoding="utf-8")
    t = time.time() - age
    os.utime(path, (t, t))


def test_parse_tail():
    line = json.dumps({"cwd": r"C:\Users\x\Mi Proyecto", "message": {"model": "claude-sonnet-5-5"}})
    assert parse_tail(line) == ("Sonnet 5.5", "Mi Proyecto")


def _det(tmp_path):
    root = tmp_path / "projects"
    return Detector(roots_fn=lambda cfg: [(str(root), "code")]), root


def test_active_session_shows_working(tmp_path, monkeypatch):
    det, root = _det(tmp_path)
    _write_transcript(root / "p" / "s.jsonl", age=3)
    cfg = _cfg(tmp_path)
    st = det.state(cfg, ps=ProcState(cli=True))
    assert st.source == "code" and st.status == "working"
    assert st.model == "Opus 5.5" and st.project == "Mi Proyecto"


def test_idle_when_cli_open_but_quiet(tmp_path):
    det, root = _det(tmp_path)
    _write_transcript(root / "p" / "s.jsonl", age=300)
    st = det.state(_cfg(tmp_path), ps=ProcState(cli=True))
    assert st.status == "idle"


def test_closed_claude_is_not_detected(tmp_path):
    """El fallo del usuario: al cerrar Claude, la actividad seguía en Discord."""
    det, root = _det(tmp_path)
    _write_transcript(root / "p" / "s.jsonl", age=120)      # hace 2 min, sin proceso
    assert det.state(_cfg(tmp_path), ps=ProcState()) is None
    _write_transcript(root / "p" / "s.jsonl", age=30)       # activa hace 30 s pero Claude cerrado
    assert det.state(_cfg(tmp_path), ps=ProcState()) is None


def test_background_sessions_dont_keep_claude_open(tmp_path):
    """Con Claude cerrado, una sesión en segundo plano que escribe ahora mismo no cuenta."""
    det, root = _det(tmp_path)
    _write_transcript(root / "p" / "s.jsonl", age=1)
    assert det.state(_cfg(tmp_path), ps=ProcState()) is None


def test_desktop_only_and_web(tmp_path):
    det, _ = _det(tmp_path)
    assert det.state(_cfg(tmp_path), ps=ProcState(desktop=True)).source == "desktop"
    assert det.state(_cfg(tmp_path), ps=ProcState(web=True)).source == "web"
    assert det.state(_cfg(tmp_path, detectDesktop=False), ps=ProcState(desktop=True)) is None


def test_subagents_counted(tmp_path):
    det, root = _det(tmp_path)
    _write_transcript(root / "p" / "s.jsonl", age=3)
    _write_transcript(root / "p" / "s" / "subagents" / "agent-1.jsonl", age=2)
    _write_transcript(root / "p" / "s" / "subagents" / "agent-2.jsonl", age=1)
    st = det.state(_cfg(tmp_path), ps=ProcState(cli=True))
    assert st.subagents == 2 and st.sessions == 1


# ---------- procesos: qué cuenta como «Claude abierto» ----------
_WA = r"C:\Program Files\WindowsApps\Claude_1.0_x64__abc\app\claude.exe"
_CC = r"C:\Users\U\AppData\Local\Claude-Data\claude_abc\claude-code\2.1\x\claude.exe"
_CP = r"C:\Users\U\AppData\Local\Programs\Claude Presence\ClaudePresence.exe"


def _desktop_procs():
    return [
        (10, 1, "claude.exe", _WA, []),                # proceso principal de la app
        (11, 10, "claude.exe", _WA, ["--type=utility"]),
        (20, 11, "claude.exe", _CC, ["--output-format", "stream-json"]),  # sesión Code / Remote Control
        (30, 1, "ClaudePresence.exe", _CP, []),
    ]


def test_closed_desktop_in_background_is_not_open():
    """El fallo de la v1.1.0: Claude cerrado (en segundo plano, con Remote Control) seguía «abierto»."""
    ps = detect.classify(_desktop_procs(), [(30, "Claude Presence")], {})
    assert not ps.desktop and not ps.cli and not ps.alive


def test_visible_desktop_counts_with_its_sessions():
    ps = detect.classify(_desktop_procs(), [(10, "Claude")], {})
    assert ps.desktop and ps.cli


def test_claude_presence_itself_is_never_claude():
    ps = detect.classify([(30, 1, "ClaudePresence.exe", _CP, [])], [(30, "Claude Presence")], {})
    assert not ps.alive


def test_terminal_cli_counts_without_desktop():
    procs = _desktop_procs() + [(40, 5, "claude.exe", r"C:\Users\U\.local\bin\claude.exe", [])]
    ps = detect.classify(procs, [], {})
    assert ps.cli and not ps.desktop


# ---------- servicio: verificador de cierre ----------
class FakeRpc:
    def __init__(self):
        self.connected = False
        self.client_id = ""
        self.user = "u"
        self.updates, self.clears = [], 0

    def connect(self, cid):
        self.connected, self.client_id = True, cid
        return True

    def update(self, act):
        self.updates.append(act)
        return True

    def clear(self):
        self.clears += 1
        return True

    def close(self):
        self.connected = False


class FakeDet:
    def __init__(self):
        self.ps = ProcState(cli=True)
        self.cand = detect.Candidate("code", 4, "working", "Opus 5.5", "P")
        self.last_activity_ts = 0.0
        self.last_alive_ts = 0.0

    def process_state(self, cfg):
        return self.ps

    def state(self, cfg, now=None, ps=None):
        return self.cand


def test_liveness_wakes_tick_when_claude_closes(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    clock = [1000.0]
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None, clock=lambda: clock[0])
    svc.tick()
    assert svc.rt["shown"] and rpc.updates
    svc.liveness_tick()                    # Claude sigue abierto: nada cambia
    assert svc.rt["shown"] and rpc.clears == 0 and not svc._wake.is_set()
    det.ps = ProcState()                   # se cierra Claude: el verificador despierta el ciclo principal
    det.cand = None
    svc.liveness_tick()
    assert svc._wake.is_set() and rpc.clears == 0
    svc.tick()                             # el tick limpia (sin juego, música ni Claude, y «ocultar si no hay nada»)
    assert not svc.rt["shown"] and rpc.clears == 1 and svc.rt["code"] == "nothing"


def test_tick_clears_when_nothing_detected_and_resumes(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None)
    svc.tick()
    det.cand = None
    svc.tick()
    assert rpc.clears == 1 and not svc.rt["shown"]
    det.cand = detect.Candidate("code", 4, "working", "Opus 5.5", "P")
    svc.tick()
    assert svc.rt["shown"] and len(rpc.updates) == 2


def test_paused_clears(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None)
    svc.tick()
    cfg.update({"enabled": False})
    svc.tick()
    assert rpc.clears == 1 and svc.rt["code"] == "paused"


def test_same_activity_not_resent(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None)
    for _ in range(3):
        svc.tick()
    assert len(rpc.updates) == 1


def test_discord_off_then_connects(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    ok = [False]
    rpc.connect = lambda cid: (ok[0] and setattr(rpc, "connected", True)) or ok[0]
    clock = [1000.0]
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None, clock=lambda: clock[0])
    svc.tick()
    assert svc.rt["code"] == "discord_off"
    ok[0] = True
    clock[0] += 20
    svc.tick()
    assert svc.rt["code"] == "active"


# ---------- idioma, actualizaciones y contador de horas ----------
def test_lang_switch_swaps_untouched_status_texts(tmp_path):
    from core.config import Config
    c = Config(tmp_path / "c.json")
    c.update({"statusIdle": "Pausita"})
    c.set_lang("en")
    assert c.get("statusWorking") == "Working" and c.get("statusOpen") == "Open"
    assert c.get("statusIdle") == "Pausita"            # lo editado por el usuario no se toca
    assert c.lang() == "en"
    c.set_lang("es")
    assert c.get("statusWorking") == "Trabajando"


def test_subagents_word_follows_language():
    from core.config import DEFAULTS
    from core.presence import build_activity
    st = {"source": "code", "status": "working", "model": "M", "project": "P", "subagents": 2, "sessions": 1}
    cfg = {**DEFAULTS, "ui": {**DEFAULTS["ui"], "lang": "en"}}
    act, _ = build_activity(st, cfg, None, 0, now=100)
    assert "+2 subagents" in act["state"]
    act, _ = build_activity(st, DEFAULTS, None, 0, now=100)
    assert "+2 subagentes" in act["state"]


def test_split_release_notes():
    from core.system import split_notes
    es, en = split_notes("- Nuevo: algo\n+ New: something\n\notro texto\n- Arreglo")
    assert es == ["Nuevo: algo", "Arreglo"] and en == ["New: something"]


class _Svc:
    def __init__(self, code="active"):
        self.code = code

    def snapshot(self):
        return {"code": self.code}


def test_counter_accumulates_and_flushes(tmp_path, monkeypatch):
    from core.config import Config
    from core.counter import Counter
    c = Config(tmp_path / "c.json")
    k = Counter(c, _Svc(), "1.0.0", url="http://x")
    sent = []

    def fake(path, body=None):
        sent.append((path, body))
        return {"minutes": 125, "hours": 2, "people": 3}
    monkeypatch.setattr(k, "_call", fake)
    k.add_minute(); k.add_minute()
    assert c.get("pendingMinutes") == 2
    res = k.flush()
    assert res["hours"] == 2 and c.get("pendingMinutes") == 0
    assert sent[0][0] == "/hours" and sent[0][1]["m"] == 2 and len(sent[0][1]["id"]) == 36
    assert k.get()["online"] is True


def test_counter_off_sends_nothing(tmp_path, monkeypatch):
    from core.config import Config
    from core.counter import Counter
    c = Config(tmp_path / "c.json")
    c.update({"onlineCounter": False})
    k = Counter(c, _Svc(), "1.0.0", url="http://x")
    monkeypatch.setattr(k, "_call", lambda *a, **kw: (_ for _ in ()).throw(AssertionError("no debe llamar")))
    k.add_minute()
    assert c.get("pendingMinutes") == 0 and k.flush() is None and k.get()["online"] is False


def test_music_platform_detection_and_text():
    from core.config import DEFAULTS
    from core.media import platform_of
    from core.presence import build_activity
    assert platform_of("AppleInc.AppleMusicWin_nzyj5cx40ttqa!App") == "apple"
    assert platform_of("Spotify.exe") == "spotify"
    assert platform_of("MSEdge") == "browser"
    assert platform_of("vlc.exe") == "other"
    st = {"source": "code", "status": "working", "model": "M", "project": "P", "subagents": 0, "sessions": 1}
    np = {"title": "Song", "artist": "Art", "album": "", "platform": "apple"}
    act, _ = build_activity(st, DEFAULTS, np, 0, now=100)
    assert act["large_text"] == "♪ Song - Art · Apple Music"
    act, _ = build_activity(st, {**DEFAULTS, "musicPlatform": False}, np, 0, now=100)
    assert act["large_text"] == "♪ Song - Art"


def test_music_apps_toggle_merges(tmp_path):
    from core.config import Config
    c = Config(tmp_path / "c.json")
    c.update({"musicApps": {"spotify": False}})
    apps = Config(tmp_path / "c.json").get("musicApps")
    assert apps["spotify"] is False and apps["apple"] is True


def test_default_button_and_toggle(tmp_path):
    import json as _j
    from core.config import DEFAULTS, Config
    from core.presence import build_activity
    st = {"source": "code", "status": "working", "model": "M", "project": "P", "subagents": 0, "sessions": 1}
    act, _ = build_activity(st, DEFAULTS, None, 0, now=100)
    assert act["buttons"] == [{"label": "Descargar FreePresence", "url": "https://claude-presence.willig.workers.dev"}]
    act, _ = build_activity(st, {**DEFAULTS, "showButton": False}, None, 0, now=100)
    assert "buttons" not in act
    p = tmp_path / "c.json"
    p.write_text(_j.dumps({"buttonLabel": "", "buttonUrl": ""}), encoding="utf-8")   # config vieja
    assert Config(p).get("buttonLabel") == "Descargar FreePresence"
    p.write_text(_j.dumps({"buttonLabel": "Get Claude Presence",                     # botón antiguo sin tocar
                           "buttonUrl": "https://github.com/xaowikuku-dev/claude-presence"}), encoding="utf-8")
    old = Config(p)
    assert old.get("buttonLabel") == "Get FreePresence" and old.get("buttonUrl") == "https://claude-presence.willig.workers.dev"
    p.write_text(_j.dumps({"buttonLabel": "Mi botón", "buttonUrl": "https://ejemplo.com"}), encoding="utf-8")
    assert Config(p).get("buttonLabel") == "Mi botón" and Config(p).get("buttonUrl") == "https://ejemplo.com"
    p.write_text(_j.dumps({"buttonLabel": "", "buttonUrl": ""}), encoding="utf-8")
    c = Config(p)
    c.set_lang("en")
    assert c.get("buttonLabel") == "Get FreePresence"


class FakeGames:
    def running(self, custom=None, ignored=None):
        return {"id": "1", "name": "Counter-Strike 2", "icon": "https://cdn/icon.png", "start": 100}

    def cover(self, title, artist):
        return ""

    def player_logo(self, platform):
        return ""


def _toggle_off_like_the_app(cfg, svc):
    """Lo que hace la app al apagar «Presencia en Discord»: guarda la opción y pide revisar ya."""
    was_on = cfg.get("enabled")
    cfg.update({"enabled": False})
    if was_on:
        svc.clear_presence("paused", disconnect=True)
    svc.refresh()                                   # refresh() vaciaba la marca y el borrado no se enviaba


def test_switch_off_clears_discord_even_after_refresh(tmp_path):
    cfg = Config(tmp_path / "c.json")
    det, rpc = FakeDet(), FakeRpc()
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: None)
    svc.tick()
    assert svc.rt["shown"]
    cfg.update({"enabled": False})
    svc.refresh()                                   # camino antiguo: sin borrar antes
    svc.tick()
    assert rpc.clears == 1 and not rpc.connected and svc.rt["code"] == "paused"
    for _ in range(3):
        svc.tick()                                  # apagado no vuelve a conectarse
    assert not rpc.connected and len(rpc.updates) == 1


def test_switch_off_clears_discord_in_free_mode(tmp_path):
    cfg = Config(tmp_path / "c.json")
    cfg.update({"freeMode": True})
    det, rpc = FakeDet(), FakeRpc()
    song = {"title": "LOVE DIVE", "artist": "IVE", "album": "LOVE DIVE", "platform": "apple"}
    svc = Service(cfg, detector=det, rpc=rpc, media_fn=lambda only, apps=None: song, games=FakeGames())
    svc.tick()
    assert svc.rt["shown"] and rpc.updates
    _toggle_off_like_the_app(cfg, svc)
    assert rpc.clears == 1 and not rpc.connected and not svc.rt["shown"]
    svc.tick()
    assert not rpc.connected and len(rpc.updates) == 1
    cfg.update({"enabled": True})                   # al volver a encenderla, reaparece
    svc.refresh()
    svc.tick()
    assert rpc.connected and svc.rt["shown"] and len(rpc.updates) == 2


# ---------- v1.2.0: anuncios de Spotify y barra de progreso ----------
def test_spotify_ads_are_detected():
    from core.media import is_ad
    assert is_ad("spotify", "Advertisement", "", "")
    assert is_ad("spotify", "Anuncio", "Spotify", "")
    assert is_ad("spotify", "Spotify", "", "")
    assert not is_ad("spotify", "Anuncio", "Una banda", "Un disco")
    assert not is_ad("spotify", "Bohemian Rhapsody", "Queen", "A Night at the Opera")
    assert not is_ad("apple", "Advertisement", "", "")


def test_song_timestamps_are_stable_and_follow_seeks():
    from core.service import Service
    from core.config import Config
    import tempfile, os
    os.environ["CLAUDEPRESENCE_DATA"] = tempfile.mkdtemp()
    svc = Service(Config())
    np = {"title": "A", "artist": "B", "position": 30.0, "duration": 200.0}
    a = svc._stamp(np, 1000.0)
    assert a["tsEnd"] - a["tsStart"] == 200
    b = svc._stamp({**np, "position": 35.9}, 1005.0)       # avance normal (jitter < 4 s)
    assert (b["tsStart"], b["tsEnd"]) == (a["tsStart"], a["tsEnd"])
    c = svc._stamp({**np, "position": 120.0}, 1010.0)      # salto en la canción
    assert c["tsStart"] != a["tsStart"]
    assert svc._stamp({**np, "duration": 0}, 1015.0)["duration"] == 0 and svc._song_ts is None


def test_music_only_activity_has_progress_bar():
    from core.presence import build_free_activity
    from core.config import DEFAULTS
    cfg = {**DEFAULTS, "showMusic": True, "freeMode": True}
    np = {"title": "A", "artist": "B", "album": "C", "platform": "spotify", "tsStart": 1000, "tsEnd": 1200}
    act, mood = build_free_activity(None, cfg, np, None, "", 0)
    assert act["activity_type"] == 2 and act["start"] == 1000 and act["end"] == 1200


# ---------- renombre a FreePresence ----------
def test_large_text_rename_migration(tmp_path):
    import json as _j
    p = tmp_path / "c.json"
    p.write_text(_j.dumps({"largeText": "Claude Presence"}), encoding="utf-8")   # valor por defecto antiguo
    assert Config(p).get("largeText") == "FreePresence"
    p.write_text(_j.dumps({"largeText": "Mi texto"}), encoding="utf-8")          # personalizado: se respeta
    assert Config(p).get("largeText") == "Mi texto"
    from core.config import DEFAULTS
    assert DEFAULTS["largeText"] == "FreePresence"


def test_own_exe_names_ignored():
    from core import detect, games
    assert "freepresence.exe" in games.IGNORE_EXES and "claudepresence.exe" in games.IGNORE_EXES
    fp = r"C:\Users\U\AppData\Local\Programs\FreePresence\FreePresence.exe"
    ps = detect.classify([(30, 1, "FreePresence.exe", fp, [])], [(30, "FreePresence")], {})
    assert not ps.claude_procs


def test_autostart_migrates_old_run_entry(monkeypatch):
    import sys as _sys
    import pytest
    if _sys.platform != "win32":
        pytest.skip("solo Windows")
    import winreg
    from core import system
    key = r"Software\FreePresenceTest\Run"
    monkeypatch.setattr(system, "RUN_KEY", key)
    monkeypatch.setattr(system, "launch_command", lambda: '"C:\\x\\FreePresence.exe" --minimized')

    def vals():
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key) as k:
                out, i = {}, 0
                while True:
                    try:
                        n, v, _ = winreg.EnumValue(k, i)
                    except OSError:
                        return out
                    out[n] = v
                    i += 1
        except OSError:
            return {}
    try:
        winreg.CreateKey(winreg.HKEY_CURRENT_USER, key).Close()
        assert system.migrate_autostart() is False and vals() == {}           # sin entrada vieja: no activa nada
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key, 0, winreg.KEY_SET_VALUE) as k:
            winreg.SetValueEx(k, "ClaudePresence", 0, winreg.REG_SZ, '"C:\\old\\ClaudePresence.exe" --minimized')
        assert system.migrate_autostart() is True
        assert vals() == {"FreePresence": '"C:\\x\\FreePresence.exe" --minimized'}
        assert system.autostart_enabled() is True
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key, 0, winreg.KEY_SET_VALUE) as k:
            winreg.SetValueEx(k, "ClaudePresence", 0, winreg.REG_SZ, "old")
        assert system.set_autostart(False) is True and vals() == {}           # apagar borra ambas
    finally:
        for sub in (key, r"Software\FreePresenceTest"):
            try:
                winreg.DeleteKey(winreg.HKEY_CURRENT_USER, sub)
            except OSError:
                pass
