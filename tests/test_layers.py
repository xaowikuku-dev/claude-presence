"""Panel «Conexiones»: los ojos ocultan cada fuente (Claude, Juego, Música) de la presencia."""
from core.config import DEFAULT_CLIENT_ID, Config
from core.detect import Candidate
from core.service import Service

SONG = {"title": "LOVE DIVE", "artist": "IVE", "album": "LOVE DIVE", "platform": "apple"}
GAME = {"id": "1", "name": "Counter-Strike 2", "icon": "https://cdn/icon.png", "start": 100}


class Det:
    last_alive_ts = 0.0

    def __init__(self, st):
        self.st = st

    def state(self, cfg, now=None):
        return self.st


class Rpc:
    def __init__(self):
        self.connected, self.client_id, self.user, self.sent = True, DEFAULT_CLIENT_ID, "", []

    def connect(self, cid):
        return True

    def update(self, act):
        self.sent.append(act)
        return True

    def clear(self):
        self.sent.append(None)

    def close(self):
        self.connected = False


class Games:
    def __init__(self, game):
        self.game = game

    def running(self, custom=None, ignored=None):
        return self.game

    def cover(self, *a):
        return ""

    def player_logo(self, *a):
        return ""


def svc(tmp_path, game=None, **cfg):
    c = Config(tmp_path / "c.json")
    c.update(cfg)
    st = Candidate("code", 1, "working", model="Opus 5.5", project="P")
    s = Service(c, detector=Det(st), rpc=Rpc(), media_fn=lambda *a: dict(SONG), clock=lambda: 1000.0, games=Games(game))
    return s, c


def test_default_shows_claude_and_music(tmp_path):
    s, _ = svc(tmp_path, musicInState=True)
    s.tick()
    rt = s.snapshot()
    assert rt["code"] == "active" and rt["layersShown"] == ["claude", "music"]
    assert rt["layers"]["claude"] == "Claude Code" and rt["layers"]["music"] == "LOVE DIVE - IVE"


def test_hide_music(tmp_path):
    s, _ = svc(tmp_path, musicInState=True, hiddenLayers={"music": True})
    s.tick()
    rt = s.snapshot()
    assert rt["layersShown"] == ["claude"] and "LOVE DIVE" not in repr(s.rpc.sent[-1])
    assert rt["music"]["title"] == "LOVE DIVE"            # la app sigue viendo la canción


def test_hide_claude_and_music_clears(tmp_path):
    s, _ = svc(tmp_path, hideWhenNothing=True, hiddenLayers={"claude": True, "music": True})
    s.tick()
    assert s.snapshot()["code"] == "nothing" and not s.rpc.sent


def test_free_mode_layers(tmp_path):
    s, c = svc(tmp_path, game=GAME, freeMode=True)
    s.tick()
    assert s.rpc.sent[-1]["name"] == "Counter-Strike 2" and s.snapshot()["layersShown"] == ["game", "music"]
    c.update({"hiddenLayers": {"game": True}})             # sin juego: pasa Claude
    s.tick()
    assert s.rpc.sent[-1]["name"] == "Claude Code" and s.snapshot()["layers"]["game"] == "Counter-Strike 2"
    c.update({"hiddenLayers": {"claude": True}})           # se combina con lo anterior: solo música
    s.tick()
    assert s.rpc.sent[-1]["activity_type"] == 2 and s.snapshot()["layersShown"] == ["music"]
    c.update({"hiddenLayers": {"music": True}})            # todo oculto
    s.tick()
    assert s.snapshot()["code"] == "nothing" and s.rpc.sent[-1] is None
    c.update({"hiddenLayers": {"claude": False, "game": False, "music": False}})   # Restablecer
    s.tick()
    assert s.rpc.sent[-1]["name"] == "Counter-Strike 2"


def test_preview_respects_hidden(tmp_path):
    s, _ = svc(tmp_path, hiddenLayers={"claude": True})
    assert "Claude Code" not in repr(s.preview({})["activity"])


def test_layer_images_follow_game_and_song(tmp_path):
    class G(Games):
        def cover(self, title, artist):
            return "https://cover/" + title.replace(" ", "")

    c = Config(tmp_path / "c.json")
    c.update({"freeMode": True})
    s = Service(c, detector=Det(None), rpc=Rpc(), media_fn=lambda *a: dict(SONG), clock=lambda: 1000.0, games=G(GAME))
    s.tick()
    img = s.snapshot()["layerImg"]
    assert img == {"game": "https://cdn/icon.png", "music": "https://cover/LOVEDIVE"}
    s.media_fn = lambda *a: None
    s.games.game = None
    s.tick()
    assert s.snapshot()["layerImg"] == {"game": "", "music": ""}


# ---------- Presence libre: Claude opcional y texto propio ----------
def test_claude_disabled_ignores_claude_completely(tmp_path):
    s, _ = svc(tmp_path, claudeEnabled=False, game=None)
    s.media_fn = lambda *a: None
    s.detector = Det(Candidate("code", 1, "working", model="Opus 5.5", project="P"))
    s.tick()                                        # sin Claude, sin música y hideWhenNothing: nada
    assert s.snapshot()["code"] == "nothing" and not s.rpc.sent
    assert s.snapshot()["layers"]["claude"] is None


def test_claude_disabled_keeps_game_and_music(tmp_path):
    s, _ = svc(tmp_path, game=GAME, claudeEnabled=False)
    s.tick()
    assert s.rpc.sent[-1]["name"] == "Counter-Strike 2" and s.snapshot()["layersShown"] == ["game", "music"]
    s.games.game = None
    s.tick()
    assert s.rpc.sent[-1]["activity_type"] == 2 and "Claude" not in repr(s.rpc.sent[-1])


def test_own_text_when_nothing(tmp_path):
    s, _ = svc(tmp_path, claudeEnabled=False, hideWhenNothing=False, ownDetails="Hola mundo", ownState="Mi estado",
               largeText="Mi texto")
    s.media_fn = lambda *a: None
    s.tick()
    act = s.rpc.sent[-1]
    assert s.snapshot()["code"] == "active" and s.snapshot()["mood"] == "own"
    assert act["details"] == "Hola mundo" and act["state"] == "Mi estado" and act["large_text"] == "Mi texto"
    assert "buttons" in act and "small_image" not in act


def test_hide_when_nothing_beats_own_text(tmp_path):
    s, _ = svc(tmp_path, claudeEnabled=False, hideWhenNothing=True, ownDetails="Hola mundo")
    s.media_fn = lambda *a: None
    s.tick()
    assert s.snapshot()["code"] == "nothing" and not s.rpc.sent


def test_own_text_preview_when_claude_off(tmp_path):
    s, _ = svc(tmp_path, claudeEnabled=False, hideWhenNothing=True, ownDetails="Hola mundo")
    s.media_fn = lambda *a: None
    s.tick()
    pv = s.preview({})
    assert pv["activity"] is None and pv["empty"] == "nothing" and pv["ownPreview"]["details"] == "Hola mundo"


def test_free_mode_migration_and_forced(tmp_path):
    import json
    p = tmp_path / "old.json"
    p.write_text(json.dumps({"freeMode": False, "details": "x"}), encoding="utf-8")
    c = Config(p)
    assert c.get("freeMode") is True and c.get("claudeEnabled") is True and c.get("details") == "x"
    c.update({"freeMode": False, "claudeEnabled": False})
    assert c.get("freeMode") is True and c.get("claudeEnabled") is False
    p.write_text(json.dumps({"details": "y"}), encoding="utf-8")        # falta la clave
    assert Config(p).get("freeMode") is True


def test_own_text_ignores_claude_templates(tmp_path):
    # Los textos de Claude ({app} · {model}) no se usan en el texto propio: antes salían líneas vacías.
    s, c = svc(tmp_path, claudeEnabled=False, hideWhenNothing=False)
    s.media_fn = lambda *a: None
    s.tick()
    act = s.rpc.sent[-1]
    assert act["details"] == "Pasando el rato" and "Claude Code" not in repr(act) and "name" not in act
    c.update({"ownName": "Mi mundo", "ownDetails": "", "ownState": "Línea 2"})
    s.tick()
    act = s.rpc.sent[-1]
    assert act["name"] == "Mi mundo" and act["state"] == "Línea 2" and "details" not in act


def test_own_text_empty_falls_back_to_hover_text(tmp_path):
    s, _ = svc(tmp_path, claudeEnabled=False, hideWhenNothing=False, ownDetails="", ownState="", largeText="Hola")
    s.media_fn = lambda *a: None
    s.tick()
    assert s.rpc.sent[-1]["details"] == "Hola"


def test_claude_templates_still_used_for_claude(tmp_path):
    s, _ = svc(tmp_path, details="{app} con {model}", ownDetails="Otra cosa")
    s.media_fn = lambda *a: None
    s.tick()
    act = s.rpc.sent[-1]
    assert act["name"] == "Claude Code" and act["details"] == "Claude Code con Opus 5.5"


def test_preview_nothing_shows_own_text_not_claude_sample(tmp_path):
    s, _ = svc(tmp_path, ownDetails="Hola mundo")
    s.media_fn = lambda *a: None
    s.detector = Det(None)
    s.tick()
    pv = s.preview({})
    assert pv["activity"] is None and pv["empty"] == "nothing" and pv["ownPreview"]["details"] == "Hola mundo"
    assert "Claude" not in repr(pv["ownPreview"])
    pv = s.preview({"hideWhenNothing": False})
    assert pv["own"] is True and pv["activity"]["details"] == "Hola mundo"


def test_preview_hidden_source_shows_nothing(tmp_path):
    s, _ = svc(tmp_path, hiddenLayers={"claude": True, "music": True})
    s.tick()
    pv = s.preview({})
    assert pv["hidden"] is True and pv["activity"] is None and pv["empty"] == "hidden"


def test_preview_paused_is_empty(tmp_path):
    s, _ = svc(tmp_path, ownDetails="Hola")
    s.media_fn = lambda *a: None
    s.tick()
    pv = s.preview({"enabled": False})
    assert pv["activity"] is None and pv["empty"] == "paused" and pv["ownPreview"]["details"] == "Hola"


def test_own_text_migration_keeps_custom_texts(tmp_path):
    import json
    p = tmp_path / "old.json"
    # usuario que mostraba su propio texto sin Claude: pasa a ser su texto propio
    p.write_text(json.dumps({"hideWhenNothing": False, "details": "Mi texto", "state": "Mi estado"}), encoding="utf-8")
    c = Config(p)
    assert (c.get("ownDetails"), c.get("ownState"), c.get("details")) == ("Mi texto", "Mi estado", "Mi texto")
    # con los textos de Claude por defecto u ocultando si no hay nada: texto propio neutro
    p.write_text(json.dumps({"hideWhenNothing": False, "details": "{app} · {model}",
                             "state": "{status} · {project} {subagents}"}), encoding="utf-8")
    assert Config(p).get("ownDetails") == "Pasando el rato"
    p.write_text(json.dumps({"hideWhenNothing": True, "details": "Mi texto"}), encoding="utf-8")
    assert Config(p).get("ownDetails") == "Pasando el rato"
    # ya migrado: no se vuelve a tocar
    p.write_text(json.dumps({"hideWhenNothing": False, "details": "X", "ownDetails": "Y", "ownState": ""}), encoding="utf-8")
    assert Config(p).get("ownDetails") == "Y"


def test_own_text_follows_language(tmp_path):
    c = Config(tmp_path / "c.json")
    assert c.set_lang("en")["ownDetails"] == "Hanging out"
    c.update({"ownDetails": "Mine"})
    assert c.set_lang("es")["ownDetails"] == "Mine"
