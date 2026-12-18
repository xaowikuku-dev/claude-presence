"""Racha de días con presencia (como Duolingo): un día cuenta si Discord mostró tu presencia al menos MIN_SECONDS.

Se guarda en streak.json (carpeta de datos): {"days": {"AAAA-MM-DD": segundos}, "best": récord}.
Si hoy aún no llega al mínimo, la racha de ayer sigue viva (no se rompe hasta que pase un día entero sin presencia).
"""
import json
import os
import threading
import time
from datetime import date, timedelta
from pathlib import Path

MIN_SECONDS = 15 * 60  # tiempo mínimo con presencia para que el día cuente
MAX_GAP = 300          # una revisión que llegue más de 5 min después no suma el hueco
KEEP_DAYS = 800
SAVE_EVERY = 60


def _key(d):
    return d.isoformat()


class Streak:
    def __init__(self, data_dir=None, min_seconds=MIN_SECONDS):
        self.path = Path(data_dir) / "streak.json" if data_dir else None
        self.min_seconds = min_seconds
        self._lock = threading.RLock()
        self._days = {}
        self._best = 0
        self._last = None           # última vez que se vio la presencia activa
        self._dirty = False
        self._last_save = 0.0
        self._load()

    def _load(self):
        if not self.path:
            return
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            self._days = {str(k)[:10]: float(v) for k, v in (raw.get("days") or {}).items() if float(v) > 0}
            self._best = int(raw.get("best") or 0)
        except (OSError, ValueError, AttributeError, TypeError):
            self._days, self._best = {}, 0

    def _save(self, now):
        self._last_save, self._dirty = now, False
        if not self.path:
            return
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(json.dumps({"version": 1, "days": self._days, "best": self._best}), encoding="utf-8")
            os.replace(tmp, self.path)
        except OSError:
            pass

    def observe(self, active, now):
        """Llamar en cada revisión: active = la presencia se está mostrando en Discord."""
        with self._lock:
            if not active:
                if self._last is not None and self._dirty:
                    self._save(now)
                self._last = None
                return
            if self._last is not None and 0 < now - self._last <= MAX_GAP:
                k = _key(date.fromtimestamp(now))
                self._days[k] = self._days.get(k, 0.0) + (now - self._last)
                self._dirty = True
                if len(self._days) > KEEP_DAYS:
                    for old in sorted(self._days)[:len(self._days) - KEEP_DAYS]:
                        self._days.pop(old, None)
                cur, best = self._run(date.fromtimestamp(now))
                if cur > self._best:
                    self._best = cur
            self._last = now
            if self._dirty and now - self._last_save >= SAVE_EVERY:
                self._save(now)

    def close(self, now):
        with self._lock:
            self._last = None
            if self._dirty:
                self._save(now)

    def _ok(self, d):
        return self._days.get(_key(d), 0.0) >= self.min_seconds

    def _run(self, today):
        """(racha actual, mejor racha de los datos)."""
        cur, d = 0, today if self._ok(today) else today - timedelta(days=1)
        while self._ok(d):
            cur += 1
            d -= timedelta(days=1)
        best = run = 0
        prev = None
        for k in sorted(x for x in self._days if self._days[x] >= self.min_seconds):
            dd = date.fromisoformat(k)
            run = run + 1 if prev and (dd - prev).days == 1 else 1
            best, prev = max(best, run), dd
        return cur, best

    def summary(self, now=None):
        """{current, best, todayDone, todaySeconds, minSeconds, week: [{day, on, today}] (lunes a domingo)}."""
        now = time.time() if now is None else now
        today = date.fromtimestamp(now)
        with self._lock:
            cur, best = self._run(today)
            best = max(best, self._best, cur)
            mon = today - timedelta(days=today.weekday())
            week = [{"day": i, "on": self._ok(mon + timedelta(days=i)), "today": mon + timedelta(days=i) == today,
                     "future": mon + timedelta(days=i) > today} for i in range(7)]
            return {"current": cur, "best": best, "todayDone": self._ok(today),
                    "todaySeconds": int(self._days.get(_key(today), 0)), "minSeconds": self.min_seconds, "week": week}

    def seconds_by_day(self):
        """{"AAAA-MM-DD": segundos con presencia} (copia), para las estadísticas de uso."""
        with self._lock:
            return dict(self._days)

    def clear(self):
        with self._lock:
            self._days, self._best, self._last = {}, 0, None
            self._save(0.0)
