"""Sonidos de aviso: qué evento suena en cada cambio."""
from pathlib import Path

from core.sounds import EVENTS, PACKS, Notifier

ROOT = Path(__file__).resolve().parent.parent


class Cfg:
    def __init__(self, **kw):
        self.d = {"sounds": True, "soundsDay": 0, "soundsUpdate": "", "enabled": True, **kw}

    def get(self, k):
        return self.d.get(k)

    def update(self, p):
        self.d.update(p)


def mk(**kw):
    n = Notifier(Cfg(**kw), None, ROOT / "sonidos", player=lambda p, v: None)
    return n


def sk(cur, best=None):
    return {"current": cur, "best": cur if best is None else best}


def test_all_wavs_exist():
    for pack in PACKS:
        for ev in EVENTS:
            assert (ROOT / "sonidos" / pack / f"{ev}.wav").is_file()


def test_plays_chosen_pack():
    heard = []
    n = Notifier(Cfg(soundPack="retro", soundVolume=30), None, ROOT / "sonidos", player=lambda p, v: heard.append((p, v)))
    n._play_now("on")
    n.cfg.update({"soundPack": "nope"})
    n._play_now("off")
    assert [(p.parent.name, p.name, v) for p, v in heard] == [("retro", "on.wav", 30), ("bell", "off.wav", 30)]


def test_volume_scales_samples():
    import array, io, wave
    from core.sounds import scaled_wav
    path = ROOT / "sonidos" / "bell" / "unlock.wav"

    def peak(data):
        with wave.open(io.BytesIO(data), "rb") as r:
            return max(abs(v) for v in array.array("h", r.readframes(r.getnframes())))
    full = peak(scaled_wav(path, 100))
    assert abs(peak(scaled_wav(path, 50)) - full / 2) <= 1
    assert peak(scaled_wav(path, 0)) == 0


def test_first_check_is_silent_and_remembers_days():
    n = mk()
    assert n.check("active", True, sk(9)) == []
    assert n.cfg.get("soundsDay") == 9


def test_discord_disconnect_and_connect():
    n = mk(soundsDay=5)
    n.check("active", True, sk(5))
    assert n.check("discord_off", True, sk(5)) == ["disconnect"]
    assert n.check("active", True, sk(5)) == ["connect"]
    assert n.check("starting", True, sk(5)) == []


def test_show_hide_activity():
    n = mk(soundsDay=5)
    n.check("active", True, sk(5))
    assert n.check("paused", False, sk(5)) == ["off"]
    assert n.check("active", True, sk(5)) == ["on"]


def test_unlock_beats_streak_and_plain_streak_day():
    n = mk(soundsDay=6)
    n.check("active", True, sk(6))
    assert n.check("active", True, sk(7)) == ["unlock"]       # día 7: llama azul + Noche
    assert n.check("active", True, sk(8)) == ["streak"]       # día 8: nada nuevo, solo racha
    assert n.cfg.get("soundsDay") == 8


def test_update_once_per_version_and_switch_off():
    n = mk()
    n.update_available("1.8.0")
    n.update_available("1.8.0")
    assert n._q.qsize() == 1
    n.cfg.update({"sounds": False})
    n.update_available("1.9.0")
    assert n._q.qsize() == 1
