"""Estadísticas de uso (Avanzado → «Compartir resumen»): todo sale de los historiales locales, nada se envía a internet."""
import time
from datetime import date, datetime, timedelta

RANGES = ("today", "week", "month", "year", "total")
DAYS = {"today": 1, "week": 7, "month": 30}
MAX_POINTS = 24


def _dk(d):
    return d.isoformat()


def _month_start(d, back=0):
    y, m = d.year, d.month - back
    while m < 1:
        y, m = y - 1, m + 12
    return date(y, m, 1)


def _series(by_day: dict, rng: str, today: date):
    """Puntos de la gráfica: {key, seconds, today}. Día a día (hoy/semana/mes: los últimos 7/7/30 días), por mes (año/total)."""
    if rng in ("today", "week", "month"):
        n = 30 if rng == "month" else 7
        days = [today - timedelta(days=i) for i in range(n - 1, -1, -1)]
        return [{"key": _dk(d), "seconds": int(by_day.get(_dk(d), 0)), "today": d == today} for d in days]
    if rng == "year":
        months = [_month_start(today, i) for i in range(11, -1, -1)]
    else:
        firsts = sorted(k[:7] for k in by_day) or []
        if firsts:
            y, m = int(firsts[0][:4]), int(firsts[0][5:7])
            n = (today.year - y) * 12 + today.month - m + 1
        else:
            n = 1
        n = max(1, min(MAX_POINTS, n))
        months = [_month_start(today, i) for i in range(n - 1, -1, -1)]
    out = []
    for ms in months:
        pre = ms.isoformat()[:7]
        out.append({"key": pre, "seconds": int(sum(v for k, v in by_day.items() if k.startswith(pre))),
                    "today": ms == _month_start(today)})
    return out


def summary(streak, stats, music, rng="week", now=None, steam=False) -> dict:
    """{range, start, end, presenceSeconds, prevSeconds, series, peak, games, artists, streak}."""
    rng = rng if rng in RANGES else "week"
    now = time.time() if now is None else now
    today = datetime.fromtimestamp(now).date()
    by_day = streak.seconds_by_day() if streak is not None else {}
    series = _series(by_day, rng, today)
    if rng in ("today", "week", "month"):
        n = DAYS[rng]
        cur_days = [today - timedelta(days=i) for i in range(n)]
        prev_days = [today - timedelta(days=i) for i in range(n, 2 * n)]
        total = int(sum(by_day.get(_dk(d), 0) for d in cur_days))
        prev = int(sum(by_day.get(_dk(d), 0) for d in prev_days))
        start = cur_days[-1]
    elif rng == "year":
        total = int(sum(by_day.get(_dk(today - timedelta(days=i)), 0) for i in range(365)))
        prev = int(sum(by_day.get(_dk(today - timedelta(days=i)), 0) for i in range(365, 730)))
        start = today - timedelta(days=364)
    else:
        total, prev = int(sum(by_day.values())), 0
        start = min((date.fromisoformat(k) for k in by_day), default=today)
    peak = max(range(len(series)), key=lambda i: series[i]["seconds"]) if any(p["seconds"] for p in series) else -1
    g = stats.summary(limit=12, rng=rng, steam=steam, now=now) if stats is not None else {"top": [], "total": 0, "count": 0}
    m = music.summary(rng=rng, limit=12, recent=0, now=now) if music is not None else {"artists": [], "total": 0}
    sk = streak.summary(now) if streak is not None else {"current": 0, "best": 0}
    return {
        "range": rng, "start": _dk(start), "end": _dk(today), "presenceSeconds": total, "prevSeconds": prev,
        "series": series, "peak": peak,
        "games": [{"name": x["name"], "seconds": x["periodSeconds"], "sessions": x.get("sessions", 0), "icon": x.get("icon") or ""}
                  for x in g["top"]],
        "gamesTotal": int(g["total"]), "gamesCount": int(g["count"]),
        "artists": [{"name": a["name"], "plays": a["plays"], "seconds": a["seconds"], "img": a.get("img") or ""}
                    for a in m["artists"]],
        "musicTotal": int(m["total"]), "plays": sum(a["plays"] for a in m["artists"]),
        "streak": {"current": sk["current"], "best": sk["best"]},
    }
