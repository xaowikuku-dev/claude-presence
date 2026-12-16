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

    def running(self):
        return self.game

    def cover(self, *a):
        return ""

    def player_logo(self, *a):
        return ""


def svc(tmp_path, game=None, **cfg):
    c = Config(tmp_path / "c.json")
    c.update({"freeMode": False, **cfg})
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


def test_hide_claude_normal_mode_clears(tmp_path):
    s, _ = svc(tmp_path, hideWhenNothing=False, hiddenLayers={"claude": True})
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
    assert s.preview({})["hidden"] is True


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
