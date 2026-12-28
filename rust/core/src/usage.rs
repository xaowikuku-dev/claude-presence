//! Estadísticas de uso (igual que core/usage.py): todo sale de los historiales locales.
use crate::{gamestats::GameStats, musicstats::MusicStats, streak::Streak};
use chrono::{Datelike, Duration, Local, NaiveDate, TimeZone};
use serde_json::{json, Value};
use std::collections::BTreeMap;

const MAX_POINTS: i64 = 24;

fn dk(d: NaiveDate) -> String {
    d.format("%Y-%m-%d").to_string()
}

fn month_start(d: NaiveDate, back: i64) -> NaiveDate {
    let (mut y, mut m) = (d.year() as i64, d.month() as i64 - back);
    while m < 1 {
        y -= 1;
        m += 12;
    }
    NaiveDate::from_ymd_opt(y as i32, m as u32, 1).unwrap()
}

fn series(by_day: &BTreeMap<String, f64>, rng: &str, today: NaiveDate) -> Vec<Value> {
    let get = |d: NaiveDate| by_day.get(&dk(d)).copied().unwrap_or(0.0) as i64;
    if matches!(rng, "today" | "week" | "month") {
        let n = if rng == "month" { 30 } else { 7 };
        return (0..n).rev().map(|i| today - Duration::days(i)).map(|d| json!({"key": dk(d), "seconds": get(d), "today": d == today})).collect();
    }
    let months: Vec<NaiveDate> = if rng == "year" {
        (0..12).rev().map(|i| month_start(today, i)).collect()
    } else {
        let n = by_day
            .keys()
            .map(|k| k.chars().take(7).collect::<String>())
            .min()
            .map(|f| (today.year() as i64 - f[..4].parse::<i64>().unwrap_or(0)) * 12 + today.month() as i64 - f[5..7].parse::<i64>().unwrap_or(0) + 1)
            .unwrap_or(1)
            .clamp(1, MAX_POINTS);
        (0..n).rev().map(|i| month_start(today, i)).collect()
    };
    months
        .into_iter()
        .map(|ms| {
            let pre: String = dk(ms).chars().take(7).collect();
            let secs: f64 = by_day.iter().filter(|(k, _)| k.starts_with(&pre)).map(|(_, v)| v).sum();
            json!({"key": pre, "seconds": secs as i64, "today": ms == month_start(today, 0)})
        })
        .collect()
}

/// La última semana completa (lunes a domingo) comparada con la anterior.
pub fn last_week(streak: &Streak, stats: &GameStats, now: f64) -> Value {
    let today = Local.timestamp_opt(now as i64, 0).single().map(|d| d.date_naive()).unwrap_or_default();
    let monday = today - Duration::days(today.weekday().num_days_from_monday() as i64);
    let by_day = streak.seconds_by_day();
    let week = |start: NaiveDate| -> Vec<i64> { (0..7).map(|i| by_day.get(&dk(start + Duration::days(i))).copied().unwrap_or(0.0) as i64).collect() };
    let from = monday - Duration::days(7);
    let days = week(from);
    let keys: Vec<String> = (0..7).map(|i| dk(from + Duration::days(i))).collect();
    let game = stats.top_between(&keys).map(|(name, seconds, icon)| json!({"name": name, "seconds": seconds, "icon": icon}));
    json!({
        "monday": dk(monday), "from": dk(from), "to": dk(from + Duration::days(6)), "days": days,
        "total": days.iter().sum::<i64>(), "prev": week(from - Duration::days(7)).iter().sum::<i64>(),
        "game": game, "streak": streak.summary(now).current, "isMonday": today == monday,
    })
}

pub fn summary(streak: &Streak, stats: &GameStats, music: &mut MusicStats, rng: &str, now: f64, steam: bool) -> Value {
    let rng = if ["today", "week", "month", "year", "total"].contains(&rng) { rng } else { "week" };
    let today = Local.timestamp_opt(now as i64, 0).single().map(|d| d.date_naive()).unwrap_or_default();
    let by_day = streak.seconds_by_day();
    let ser = series(&by_day, rng, today);
    let sum_days = |from: i64, to: i64| -> i64 { (from..to).map(|i| by_day.get(&dk(today - Duration::days(i))).copied().unwrap_or(0.0)).sum::<f64>() as i64 };
    let (total, prev, start) = match rng {
        "today" | "week" | "month" => {
            let n = match rng { "today" => 1, "week" => 7, _ => 30 };
            (sum_days(0, n), sum_days(n, 2 * n), today - Duration::days(n - 1))
        }
        "year" => (sum_days(0, 365), sum_days(365, 730), today - Duration::days(364)),
        _ => (
            by_day.values().sum::<f64>() as i64,
            0,
            by_day.keys().filter_map(|k| NaiveDate::parse_from_str(k, "%Y-%m-%d").ok()).min().unwrap_or(today),
        ),
    };
    let secs = |p: &Value| p["seconds"].as_i64().unwrap_or(0);
    let peak: i64 = if ser.iter().any(|p| secs(p) != 0) {
        // max() de Python devuelve el primero en empate
        let mut best = 0;
        for (i, p) in ser.iter().enumerate() {
            if secs(p) > secs(&ser[best]) {
                best = i;
            }
        }
        best as i64
    } else {
        -1
    };
    let g = stats.summary(12, rng, steam, now);
    let (m, _) = music.summary(rng, 12, 0, now);
    let sk = streak.summary(now);
    json!({
        "range": rng, "start": dk(start), "end": dk(today), "presenceSeconds": total, "prevSeconds": prev,
        "series": ser, "peak": peak,
        "calendar": (0..371).filter_map(|i| { let d = today - Duration::days(i); by_day.get(&dk(d)).filter(|v| **v > 0.0).map(|v| (dk(d), json!(*v as i64))) }).collect::<serde_json::Map<String, Value>>(),
        "games": g.top.iter().map(|x| json!({"name": x.name, "seconds": x.period_seconds, "sessions": x.sessions, "icon": x.icon})).collect::<Vec<_>>(),
        "gamesTotal": g.total, "gamesCount": g.count,
        "artists": m.artists.iter().map(|a| json!({"name": a.name, "plays": a.plays, "seconds": a.seconds, "img": a.img})).collect::<Vec<_>>(),
        "musicTotal": m.total, "plays": m.artists.iter().map(|a| a.plays).sum::<i64>(),
        "streak": {"current": sk.current, "best": sk.best},
    })
}
