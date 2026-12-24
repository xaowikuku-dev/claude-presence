"""Letras de canciones (pestaña «Letras»): LRCLIB (https://lrclib.net, sin clave), caché en disco y colores de la portada.

Nada aquí bloquea la revisión principal: la descarga va en un hilo y, mientras tanto, el estado es «loading».
Se guarda una letra por canción en <datos>/lyrics/ (también «sin letra», para no preguntar otra vez cada vez)."""
import hashlib
import json
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from . import rustcore

API = "https://lrclib.net/api"
UA = {"User-Agent": "FreePresence (https://claude-presence.willig.workers.dev)"}
NONE_RETRY = 3 * 86400          # «sin letra»: se vuelve a preguntar a los 3 días
ERROR_RETRY = 60                # sin internet / LRCLIB caído: reintento al minuto
APP_PURPLE = ["#7c5cff", "#3b2a7a"]

_TAG = re.compile(r"\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]")


def parse_lrc(text: str) -> list:
    """«[01:02.50] línea» -> [[62.5, "línea"], …] ordenado. Una línea con varias marcas se repite; las vacías se quedan
    (son pausas instrumentales)."""
    fn = rustcore.get("parse_lrc")
    if fn:
        try:
            r = [list(x) for x in fn(str(text or ""))]
            rustcore.ok("parse_lrc")
            return r
        except Exception:
            rustcore.failed("parse_lrc")
    out = []
    for raw in (text or "").splitlines():
        tags = list(_TAG.finditer(raw))
        if not tags:
            continue
        line = raw[tags[-1].end():].strip()
        for m in tags:
            frac = m.group(3) or "0"
            t = int(m.group(1)) * 60 + int(m.group(2)) + int(frac) / (10 ** len(frac))
            out.append([round(t, 2), line])
    out.sort(key=lambda x: x[0])
    return out


def line_index(lines: list, pos) -> int:
    """Índice de la línea que suena en la posición dada (segundos); -1 antes de la primera."""
    if pos is None or not lines:
        return -1
    lo, hi = 0, len(lines) - 1
    if pos < lines[0][0]:
        return -1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if lines[mid][0] <= pos:
            lo = mid
        else:
            hi = mid - 1
    return lo


def next_change(lines: list, pos) -> float | None:
    """Segundos hasta la próxima línea (None si no hay más)."""
    if pos is None or not lines:
        return None
    i = line_index(lines, pos)
    if i + 1 < len(lines):
        return max(0.0, lines[i + 1][0] - pos)
    return None


def _key(title, artist) -> str:
    base = f"{(title or '').strip().lower()}\n{(artist or '').strip().lower()}"
    return hashlib.sha1(base.encode("utf-8")).hexdigest()[:20]


def _get_json(url, timeout=6):
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None                       # LRCLIB no la tiene
        raise


def _close(a, b) -> bool:
    a, b = re.sub(r"\W+", "", (a or "").lower()), re.sub(r"\W+", "", (b or "").lower())
    return bool(a and b) and (a in b or b in a)


def fetch_lrclib(title, artist, album="", duration=0, get_json=_get_json) -> dict:
    """{"synced": "...", "plain": "...", "instrumental": bool} o {} si no hay letra. Lanza excepción si falla la red."""
    q = {"track_name": title, "artist_name": artist}
    if album:
        q["album_name"] = album
    if duration:
        q["duration"] = int(round(float(duration)))
    hit = get_json(f"{API}/get?{urllib.parse.urlencode(q)}")
    if not hit:
        res = get_json(f"{API}/search?{urllib.parse.urlencode({'track_name': title, 'artist_name': artist})}") or []
        cands = [r for r in res if isinstance(r, dict) and _close(r.get("trackName"), title)
                 and (not artist or _close(r.get("artistName"), artist))]
        if duration:
            cands = [r for r in cands if abs(float(r.get("duration") or 0) - float(duration)) <= 8] or cands
        cands.sort(key=lambda r: (not r.get("syncedLyrics"), not r.get("plainLyrics")))
        hit = cands[0] if cands else None
    if not hit:
        return {}
    return {"synced": hit.get("syncedLyrics") or "", "plain": hit.get("plainLyrics") or "",
            "instrumental": bool(hit.get("instrumental"))}


def palette_of(img_bytes: bytes) -> list:
    """Dos colores dominantes (hex) de una portada, oscurecidos lo justo para que el texto blanco se lea."""
    from io import BytesIO
    from PIL import Image
    im = Image.open(BytesIO(img_bytes)).convert("RGB").resize((48, 48))
    q = im.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    counts = sorted(q.getcolors() or [], reverse=True)
    cols = []
    for n, idx in counts:
        r, g, b = pal[idx * 3: idx * 3 + 3]
        sat = max(r, g, b) - min(r, g, b)
        cols.append(((n * (1 + sat / 64)), (r, g, b)))
    cols.sort(reverse=True)
    picked = [c for _w, c in cols[:2]] or [(124, 92, 255)]
    if len(picked) == 1:
        picked.append(picked[0])

    def dark(c, k):
        lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
        f = min(1.0, k / lum) if lum > 0 else 1.0
        return "#%02x%02x%02x" % tuple(int(max(0, min(255, v * f))) for v in c)
    return [dark(picked[0], 120), dark(picked[1], 70)]


def _get_bytes(url, timeout=6):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read(400_000)


class Lyrics:
    def __init__(self, folder, fetch=fetch_lrclib, get_bytes=_get_bytes, clock=time.time, threaded=True):
        self.dir = Path(folder)
        self.fetch = fetch
        self.get_bytes = get_bytes
        self.clock = clock
        self.threaded = threaded
        self._lock = threading.Lock()
        self._mem = {}                  # clave -> datos de la letra (lo último pedido)
        self._busy = set()
        self._err = {}                  # clave -> momento del último error de red
        self._pal = {}                  # url de portada -> colores
        self._count = None

    # ---------- disco ----------
    def _path(self, key):
        return self.dir / f"{key}.json"

    def saved_count(self) -> int:
        if self._count is None:
            try:
                self._count = sum(1 for p in self.dir.glob("*.json") if p.name != "palettes.json")
            except OSError:
                self._count = 0
        return self._count

    def release(self):
        """Suelta la memoria (letras y colores); lo guardado en disco se queda. La letra que suena se vuelve a leer al usarse."""
        with self._lock:
            self._mem.clear()
            self._pal.clear()

    def clear(self):
        with self._lock:
            for p in list(self.dir.glob("*.json")):
                try:
                    p.unlink()
                except OSError:
                    pass
            self._mem.clear()
            self._pal.clear()
            self._count = 0

    def _read(self, key):
        try:
            return json.loads(self._path(key).read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return None

    def _write(self, key, data):
        try:
            self.dir.mkdir(parents=True, exist_ok=True)
            new = not self._path(key).exists()
            self._path(key).write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            if new and self._count is not None:
                self._count += 1
        except OSError:
            pass

    # ---------- letras ----------
    def cached(self, title, artist):
        """Letra ya conocida (memoria o disco), sin ir a internet. None si aún no se sabe."""
        key = _key(title, artist)
        with self._lock:
            d = self._mem.get(key)
        if d is None:
            d = self._read(key)
            if d is not None:
                with self._lock:
                    self._mem[key] = d
        return d

    def get(self, title, artist, album="", duration=0) -> dict:
        """Estado de la letra: status = synced | plain | none | loading | error. Pide a LRCLIB en segundo plano."""
        if not title:
            return {"status": "none"}
        key = _key(title, artist)
        d = self.cached(title, artist)
        now = self.clock()
        if d is not None and not (d.get("status") == "none" and now - d.get("at", 0) > NONE_RETRY):
            return d
        with self._lock:
            if key in self._busy:
                return {"status": "loading"}
            if now - self._err.get(key, -1e9) < ERROR_RETRY:
                return {"status": "error"}
            self._busy.add(key)
        args = (key, title, artist, album, duration)
        if self.threaded:
            threading.Thread(target=self._load, args=args, daemon=True).start()
            return {"status": "loading"}
        self._load(*args)
        return self.cached(title, artist) or {"status": "error"}

    def _load(self, key, title, artist, album, duration):
        try:
            r = self.fetch(title, artist, album, duration)
        except Exception:
            with self._lock:
                self._err[key] = self.clock()
                self._busy.discard(key)
            return
        lines = parse_lrc(r.get("synced", "")) if r else []
        plain = (r or {}).get("plain", "") or "\n".join(x[1] for x in lines)
        if lines:
            st = "synced"
        elif plain.strip():
            st = "plain"
        else:
            st = "none"
        d = {"status": st, "lines": lines, "plain": plain, "instrumental": bool((r or {}).get("instrumental")),
             "title": title, "artist": artist, "at": int(self.clock()), "source": "LRCLIB"}
        self._write(key, d)
        with self._lock:
            self._mem[key] = d
            self._busy.discard(key)

    def current_line(self, np, synced_only=True):
        """Línea que suena ahora (para Discord), solo con lo ya guardado. "" si no hay."""
        if not np or not np.get("title"):
            return ""
        d = self.cached(np.get("title"), np.get("artist", ""))
        if not d or d.get("status") != "synced":
            return ""
        i = line_index(d["lines"], np.get("position"))
        return d["lines"][i][1] if i >= 0 else ""

    # ---------- colores de la portada ----------
    def palette(self, url) -> list | None:
        """Colores de la portada; None mientras se calculan (en segundo plano). Sin portada: morado de la app."""
        if not url or not url.startswith("https://"):
            return list(APP_PURPLE)
        with self._lock:
            if url in self._pal:
                return self._pal[url]
            if ("pal:" + url) in self._busy:
                return None
            self._busy.add("pal:" + url)
        if self.threaded:
            threading.Thread(target=self._load_pal, args=(url,), daemon=True).start()
            return None
        self._load_pal(url)
        return self._pal.get(url)

    def _load_pal(self, url):
        small = re.sub(r"/\d+x\d+bb\.(jpg|png)$", r"/64x64bb.\1", url)    # iTunes: pedir la miniatura
        try:
            cols = palette_of(self.get_bytes(small))
        except Exception:
            cols = list(APP_PURPLE)
        with self._lock:
            if len(self._pal) > 300:
                self._pal.clear()
            self._pal[url] = cols
            self._busy.discard("pal:" + url)
