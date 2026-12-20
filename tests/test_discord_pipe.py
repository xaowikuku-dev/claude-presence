"""Conexión con Discord Phoenix: buscamos el pipe nosotros y reintentamos si está ocupado (sin Discord real)."""
import errno

import pytest

from core import discord as d


@pytest.fixture
def fake(monkeypatch):
    calls = []
    plan = {}  # ruta -> lista de resultados ("ok" | excepción), consumidos en orden

    def connect_at(cid, path):
        calls.append(path)
        res = plan.get(path, [FileNotFoundError(path)])
        r = res.pop(0) if len(res) > 1 else res[0]
        if isinstance(r, BaseException):
            raise r
        return ("presence", path)

    monkeypatch.setattr(d, "_connect_at", connect_at)
    monkeypatch.setattr(d, "_pipe_paths", lambda: ["p0", "p1", "p2"])
    monkeypatch.setattr(d, "BUSY_WAIT", 0)
    return calls, plan


def test_reintenta_si_el_pipe_esta_ocupado(fake):
    calls, plan = fake
    plan["p0"] = [OSError(errno.EINVAL, "busy"), OSError(errno.EINVAL, "busy"), "ok"]
    assert d.open_presence("1") == ("presence", "p0")
    assert calls == ["p0", "p0", "p0"]


def test_salta_al_siguiente_pipe_si_no_existe(fake):
    calls, plan = fake
    plan["p1"] = ["ok"]
    assert d.open_presence("1") == ("presence", "p1")
    assert calls == ["p0", "p1"]


def test_limite_de_reintentos_y_error_final(fake):
    calls, plan = fake
    plan["p0"] = [OSError(errno.EINVAL, "busy")]
    with pytest.raises(FileNotFoundError):
        d.open_presence("1")
    assert calls.count("p0") == d.BUSY_RETRIES + 1
    assert calls[-2:] == ["p1", "p2"]


def test_connect_at_no_usa_la_busqueda_de_pypresence(monkeypatch):
    import pypresence.baseclient as bc
    vistos = []

    class FakePresence:
        def __init__(self, cid):
            pass

        def connect(self):
            vistos.append(bc.get_ipc_path(None))

        def close(self):
            pass

    import pypresence
    monkeypatch.setattr(pypresence, "Presence", FakePresence)
    orig = bc.get_ipc_path
    d._connect_at("1", r"\\?\pipe\discord-ipc-3")
    assert vistos == [r"\\?\pipe\discord-ipc-3"]
    assert bc.get_ipc_path is orig
