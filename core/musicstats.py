"""Historial de música: artistas más escuchados y últimas canciones (pestaña Música).

Se guarda en music_stats.json (carpeta de datos): una lista de «escuchas» {t, artist, title, album, secs, cover}.
Una escucha es una canción seguida; cuenta como reproducción si se oyó al menos MIN_PLAY segundos.
La foto de cada artista se busca una vez en Deezer (gratis, sin cuenta), se guarda en music_art/ y se entrega
a la interfaz como data: URL. Escritura atómica; un archivo dañado se ignora.
"""
import base64
import hashlib
import json
import os
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

MAX_GAP = 120          # una revisión que llegue más de 2 min después no suma el hueco (PC suspendido, pausa)
MIN_PLAY = 30          # segundos para que una escucha cuente como reproducción
SAVE_EVERY = 60
MAX_LISTENS = 6000
MAX_ART = 400_000      # bytes
ART_RETRY = 3600       # si falla la búsqueda de la foto, se reintenta pasada 1 h
RANGE_DAYS = {"today": 1, "week": 7, "month": 30, "year": 365}      # «total» = sin filtro
UA = {"User-Agent": "FreePresence"}


def _fetch_json(url, timeout=8):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return json.loads(r.read())


def _fetch_bytes(url, timeout=10):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read(MAX_ART + 1)


def first_artist(name):
    """«A, B & C» -> «A»: la foto y el conteo se hacen por el primer artista."""
    import re
    s = re.split(r"\s*(?:,|&|;|/|\bfeat\.?|\bft\.?|\bx\b)\s*", str(name or "").strip(), maxsplit=1, flags=re.I)[0]
    return s.strip()


class MusicStats:
    def __init__(self, data_dir=None, fetch_json=_fetch_json, fetch_bytes=_fetch_bytes):
        self.path = Path(data_dir) / "music_stats.json" if data_dir else None
        self.art_dir = Path(data_dir) / "music_art" if data_dir else None
        self._fj, self._fb = fetch_json, fetch_bytes
        self.sync = lambda fn: threading.Thread(target=fn, daemon=True).start()   # las pruebas lo hacen síncrono
        self._lock = threading.RLock()
        self._listens = []
        self._art = {}              # artista (minúsculas) -> archivo de la foto ("" = no hay)
        self._art_try = {}          # artista -> momento del último intento
        self._art_data = {}         # archivo -> data: URL
        self._cur = None            # (clave, última vez, última posición) de la canción que suena
        self._dirty = False
        self._last_save = 0.0
        self._load()

    # ---------- disco ----------
    def _load(self):
        if not self.path:
            return
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            for x in (raw.get("listens") if isinstance(raw, dict) else None) or []:
                if isinstance(x, dict) and str(x.get("title") or "").strip():
                    self._listens.append({"t": _num(x.get("t")), "artist": str(x.get("artist") or "")[:100],
                                          "title": str(x["title"])[:150], "album": str(x.get("album") or "")[:150],
                                          "secs": _num(x.get("secs")), "cover": str(x.get("cover") or "")[:400],
                                          "platform": str(x.get("platform") or "")[:20]})
            art = raw.get("art") if isinstance(raw, dict) else None
            self._art = {str(k): str(v)[:60] for k, v in (art or {}).items()}
        except (OSError, ValueError, AttributeError, TypeError):
            self._listens, self._art = [], {}

    def _save(self, now):
        self._last_save = now
        self._dirty = False
        if not self.path:
            return
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(json.dumps({"version": 1, "listens": self._listens, "art": self._art},
                                      ensure_ascii=False), encoding="utf-8")
            os.replace(tmp, self.path)
        except OSError:
            pass

    # ---------- seguimiento ----------
    def observe(self, np, now, cover=""):
        """Llamar en cada revisión con lo que suena ({title, artist, album, platform, position, duration}) o None."""
        with self._lock:
            title = str((np or {}).get("title") or "").strip()
            if not title:
                if self._cur:
                    self._save(now)
                self._cur = None
                return
            artist = str(np.get("artist") or "").strip()
            key = (title.lower(), artist.lower())
            pos, dur = np.get("position"), np.get("duration") or 0
            restart = False
            if self._cur and self._cur[0] == key and pos is not None and self._cur[2] is not None and dur:
                restart = pos < 0.25 * dur and self._cur[2] > 0.8 * dur          # la misma canción empezó otra vez
            if not self._cur or self._cur[0] != key or restart:
                self._listens.append({"t": now, "artist": artist[:100], "title": title[:150],
                                      "album": str(np.get("album") or "")[:150], "secs": 0.0,
                                      "cover": cover[:400] if str(cover).startswith("https://") else "",
                                      "platform": str(np.get("platform") or "")[:20]})
                if len(self._listens) > MAX_LISTENS:
                    del self._listens[:len(self._listens) - MAX_LISTENS]
            else:
                gap = now - self._cur[1]
                cur = self._listens[-1]
                if 0 < gap <= MAX_GAP:
                    cur["secs"] += gap
                if cover and not cur["cover"] and str(cover).startswith("https://"):
                    cur["cover"] = cover[:400]
            self._cur = (key, now, pos)
            self._dirty = True
            if now - self._last_save >= SAVE_EVERY:
                self._save(now)

    def close(self, now):
        with self._lock:
            self._cur = None
            if self._dirty:
                self._save(now)

    # ---------- fotos de artistas ----------
    def _want_art(self, artist, now):
        key = first_artist(artist).lower()
        if not key or not self.art_dir:
            return
        if key in self._art and (not self._art[key] or (self.art_dir / self._art[key]).exists()):
            return
        if now - self._art_try.get(key, -ART_RETRY) < ART_RETRY:
            return
        self._art_try[key] = now
        self.sync(lambda: self._download_art(key, first_artist(artist)))

    def _download_art(self, key, name):
        try:
            res = self._fj("https://api.deezer.com/search/artist?limit=3&q=" + urllib.parse.quote_plus(name))
            url = ""
            for it in res.get("data") or []:
                if str(it.get("name") or "").strip().lower() == name.lower():
                    url = it.get("picture_medium") or ""
                    break
            else:
                items = res.get("data") or []
                url = (items[0].get("picture_medium") or "") if items and len(name) > 3 else ""
            if not url.startswith("https://") or "/images/artist//" in url:
                with self._lock:
                    self._art[key] = ""
                return
            data = self._fb(url)
            if not data or len(data) > MAX_ART or data[:3] != b"\xff\xd8\xff":
                return
            fname = hashlib.sha1(key.encode("utf-8")).hexdigest()[:16] + ".jpg"
            self.art_dir.mkdir(parents=True, exist_ok=True)
            tmp = self.art_dir / (fname + ".tmp")
            tmp.write_bytes(data)
            os.replace(tmp, self.art_dir / fname)
            with self._lock:
                self._art[key] = fname
                self._art_data.pop(fname, None)
                self._save(self._last_save)
        except Exception:
            pass

    def _art_url(self, key):
        name = self._art.get(key)
        if not name or not self.art_dir:
            return ""
        if name not in self._art_data:
            try:
                data = (self.art_dir / name).read_bytes()
            except OSError:
                return ""
            self._art_data[name] = "data:image/jpeg;base64," + base64.b64encode(data).decode("ascii")
        return self._art_data[name]

    # ---------- lectura ----------
    def summary(self, rng="week", limit=8, recent=8, now=None):
        """{artists: [{name, plays, seconds, img}], recent: [{title, artist, cover, t}], total: segundos, range}."""
        now = time.time() if now is None else now
        days = RANGE_DAYS.get(rng)
        since = now - days * 86400 if days else 0
        with self._lock:
            ls = list(self._listens)
        agg = {}
        for x in ls:
            if x["t"] < since or not x["artist"]:
                continue
            a = agg.setdefault(first_artist(x["artist"]).lower(), {"name": first_artist(x["artist"]), "plays": 0, "seconds": 0})
            a["seconds"] += int(x["secs"])
            if x["secs"] >= MIN_PLAY:
                a["plays"] += 1
        top = sorted((a for a in agg.values() if a["plays"] or a["seconds"] >= MIN_PLAY),
                     key=lambda a: (a["seconds"], a["plays"]), reverse=True)[:limit]
        for a in top:
            self._want_art(a["name"], now)
            a["img"] = self._art_url(a["name"].lower())
        last, seen = [], set()
        for x in reversed(ls):
            if x["secs"] < 10 and x is not ls[-1]:
                continue
            k = (x["title"].lower(), x["artist"].lower())
            if k in seen:
                continue
            seen.add(k)
            last.append({"title": x["title"], "artist": x["artist"], "album": x["album"], "cover": x["cover"],
                         "platform": x["platform"], "t": int(x["t"])})
            if len(last) >= recent:
                break
        return {"artists": top, "recent": last, "total": sum(a["seconds"] for a in agg.values()),
                "range": rng if days else "total"}

    def clear(self):
        with self._lock:
            self._listens, self._art, self._art_data, self._cur = [], {}, {}, None
            self._save(0.0)
            if self.art_dir:
                for f in self.art_dir.glob("*"):
                    try:
                        f.unlink()
                    except OSError:
                        pass


def _num(v):
    try:
        n = float(v)
    except (TypeError, ValueError):
        return 0.0
    return n if n == n and n >= 0 else 0.0
