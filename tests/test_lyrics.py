"""Pestaña Letras: LRCLIB (sin red en las pruebas), caché en disco, estado para la interfaz y letra en Discord."""
from core import lyrics as L
from core.config import Config
from core.service import Service
from tests.test_layers import Det, Games, Rpc

LRC = "[00:01.00] primera\n[00:05.50] segunda\n[00:09.00]\n[00:12.25][00:20.00] repetida"
SONG = {"title": "Luces", "artist": "Demo", "album": "A", "platform": "spotify", "position": 6.0, "duration": 30}


def test_parse_y_linea_actual():
    ls = L.parse_lrc(LRC)
    assert [x[0] for x in ls] == [1.0, 5.5, 9.0, 12.25, 20.0] and ls[2][1] == "" and ls[4][1] == "repetida"
    assert L.line_index(ls, 0.5) == -1 and L.line_index(ls, 5.5) == 1 and L.line_index(ls, 99) == 4
    assert L.next_change(ls, 6.0) == 3.0 and L.next_change(ls, 25) is None


def test_busca_en_search_si_get_no_la_tiene():
    urls = []

    def gj(url):
        urls.append(url)
        if "/get?" in url:
            return None
        return [{"trackName": "Otra", "artistName": "Demo", "syncedLyrics": "[00:01.00] no"},
                {"trackName": "Luces (Remix)", "artistName": "Demo", "duration": 31, "syncedLyrics": "[00:01.00] sí"}]
    r = L.fetch_lrclib("Luces", "Demo", "A", 30, get_json=gj)
    assert r["synced"] == "[00:01.00] sí" and len(urls) == 2 and "duration=30" in urls[0]


def test_cache_en_disco_y_sin_letra(tmp_path):
    calls = []

    def fetch(title, artist, album, dur):
        calls.append(title)
        return {"synced": LRC, "plain": ""} if title == "Luces" else {}
    ly = L.Lyrics(tmp_path, fetch=fetch, threaded=False)
    assert ly.get("Luces", "Demo")["status"] == "synced"
    assert ly.get("Nada", "Demo")["status"] == "none"
    ly2 = L.Lyrics(tmp_path, fetch=fetch, threaded=False)          # otra sesión: sale del disco, sin red
    assert ly2.get("Luces", "Demo")["status"] == "synced" and ly2.saved_count() == 2 and calls == ["Luces", "Nada"]
    ly2.clear()
    assert ly2.saved_count() == 0


def test_error_de_red_no_se_guarda(tmp_path):
    def fetch(*a):
        raise OSError("sin internet")
    ly = L.Lyrics(tmp_path, fetch=fetch, threaded=False)
    assert ly.get("Luces", "Demo")["status"] == "error" and ly.saved_count() == 0


def _svc(tmp_path, game=None, np=SONG, **cfg):
    c = Config(tmp_path / "c.json")
    c.update({"claudeEnabled": False, **cfg})
    s = Service(c, detector=Det(None), rpc=Rpc(), media_fn=lambda *a: dict(np) if np else None, clock=lambda: 1000.0,
                games=Games(game))
    s.lyrics = L.Lyrics(tmp_path / "lyrics", fetch=lambda *a: {"synced": LRC}, threaded=False, clock=lambda: 1000.0)
    s.lyrics._pal["x"] = ["#000000", "#000000"]
    return s


def test_estado_para_la_pestana(tmp_path):
    s = _svc(tmp_path)
    s.tick()
    r = s.lyrics_state()
    assert r["state"] == "ok" and r["status"] == "synced" and r["lines"][1] == [5.5, "segunda"]
    assert r["lyricNow"] == "segunda" and r["palette"] == L.APP_PURPLE     # sin portada: morado de la app
    assert "lines" not in s.lyrics_state(have=r["key"])                   # no se reenvía la letra que ya tiene


def test_con_juego_o_apagado_estado_vacio(tmp_path):
    s = _svc(tmp_path, game={"id": "1", "name": "Minecraft", "icon": "", "start": 1})
    s.tick()
    assert s.lyrics_state()["state"] == "game"
    s = _svc(tmp_path, lyricsShow=False)
    s.tick()
    assert s.lyrics_state()["state"] == "off"
    assert _svc(tmp_path, np=None, lyricsShow=True).lyrics_state()["state"] == "idle"


def test_letra_en_discord_solo_con_el_ajuste(tmp_path):
    s = _svc(tmp_path)
    s.tick()
    assert s.rpc.sent[-1]["state"] == "Demo"                              # apagado: el artista, como siempre
    s.cfg.update({"lyricsDiscord": True})
    s.tick()
    act = s.rpc.sent[-1]
    assert act["state"] == "♪ segunda" and act["large_text"] == "Demo — A" and act["details"] == "Luces"
    assert s._interval() == 5.0                                            # próxima línea en 3 s: nunca antes de 5 s
    n = len(s.rpc.sent)
    s.tick()
    assert len(s.rpc.sent) == n                                            # misma línea: no se reenvía


def test_letra_en_discord_no_con_juego(tmp_path):
    s = _svc(tmp_path, game={"id": "1", "name": "Minecraft", "icon": "", "start": 1}, lyricsDiscord=True)
    s.tick()
    assert "segunda" not in str(s.rpc.sent[-1]) and s._lyric_next is None


def test_paleta_de_portada():
    from io import BytesIO
    from PIL import Image
    buf = BytesIO()
    Image.new("RGB", (20, 20), (200, 30, 40)).save(buf, "PNG")
    cols = L.palette_of(buf.getvalue())
    assert len(cols) == 2 and all(c.startswith("#") and len(c) == 7 for c in cols)


def test_migracion_v3_abre_la_ventana_al_encender(tmp_path):
    import json
    from core.config import CONFIG_VERSION
    p = tmp_path / "c.json"
    p.write_text(json.dumps({"configVersion": 2, "startMinimized": True}), encoding="utf-8")
    c = Config(p)
    assert c.get("startMinimized") is False and CONFIG_VERSION == 3
    c.update({"startMinimized": True})                     # si luego lo vuelve a activar, se respeta
    assert Config(p).get("startMinimized") is True


def test_soltar_memoria_sin_borrar_el_disco(tmp_path):
    ly = L.Lyrics(tmp_path, fetch=lambda *a: {"synced": LRC}, threaded=False)
    ly.get("Luces", "Demo")
    ly._pal["u"] = ["#000000", "#000000"]
    ly.release()
    assert not ly._mem and not ly._pal and ly.saved_count() == 1
    assert ly.get("Luces", "Demo")["status"] == "synced"          # vuelve del disco


def test_consejos_vistos_se_guardan_limpios(tmp_path):
    c = Config(tmp_path / "c.json")
    c.update({"tipsSeen": ["own_app", 5, "x" * 99]})
    assert c.get("tipsSeen") == ["own_app", "5", "x" * 40] and c.get("tips") is True
    c.update({"tipsSeen": "nada"})
    assert c.get("tipsSeen") == []
