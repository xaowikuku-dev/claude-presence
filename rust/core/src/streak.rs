//! Racha de días con presencia (igual que core/streak.py). Archivo: streak.json {"version":1,"days":{...},"best":N}.
use chrono::{Duration, Local, NaiveDate, TimeZone};
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::path::PathBuf;

pub const MIN_SECONDS: f64 = 15.0 * 60.0;
const MAX_GAP: f64 = 300.0;
const KEEP_DAYS: usize = 800;
const SAVE_EVERY: f64 = 60.0;

pub struct Week {
    pub day: u32,
    pub on: bool,
    pub today: bool,
    pub future: bool,
}

pub struct Summary {
    pub current: u32,
    pub best: u32,
    pub today_done: bool,
    pub today_seconds: i64,
    pub min_seconds: f64,
    pub week: Vec<Week>,
}

pub struct Streak {
    path: Option<PathBuf>,
    min_seconds: f64,
    days: BTreeMap<String, f64>,
    best: u32,
    last: Option<f64>,
    dirty: bool,
    last_save: f64,
}

fn day_of(ts: f64) -> NaiveDate {
    Local.timestamp_opt(ts as i64, 0).single().map(|d| d.date_naive()).unwrap_or_default()
}

fn key(d: NaiveDate) -> String {
    d.format("%Y-%m-%d").to_string()
}

impl Streak {
    pub fn new(data_dir: Option<&str>, min_seconds: f64) -> Self {
        let mut s = Streak {
            path: data_dir.map(|d| PathBuf::from(d).join("streak.json")),
            min_seconds,
            days: BTreeMap::new(),
            best: 0,
            last: None,
            dirty: false,
            last_save: 0.0,
        };
        s.load();
        s
    }

    fn load(&mut self) {
        let Some(p) = &self.path else { return };
        let Ok(b) = std::fs::read(p) else { return };
        let b = b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b);
        let Ok(v) = serde_json::from_slice::<Value>(b) else { return };
        if let Some(o) = v.get("days").and_then(|d| d.as_object()) {
            for (k, x) in o {
                if let Some(f) = x.as_f64().filter(|f| *f > 0.0) {
                    self.days.insert(k.chars().take(10).collect(), f);
                }
            }
        }
        self.best = v.get("best").and_then(|b| b.as_u64()).unwrap_or(0) as u32;
    }

    fn save(&mut self, now: f64) {
        self.last_save = now;
        self.dirty = false;
        let Some(p) = &self.path else { return };
        if let Some(dir) = p.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        let tmp = p.with_extension("tmp");
        let body = json!({"version": 1, "days": self.days, "best": self.best}).to_string();
        if std::fs::write(&tmp, body).is_ok() {
            let _ = std::fs::rename(&tmp, p);
        }
    }

    /// Llamar en cada revisión: active = la presencia se está mostrando en Discord.
    pub fn observe(&mut self, active: bool, now: f64) {
        if !active {
            if self.last.is_some() && self.dirty {
                self.save(now);
            }
            self.last = None;
            return;
        }
        if let Some(l) = self.last {
            if now - l > 0.0 && now - l <= MAX_GAP {
                *self.days.entry(key(day_of(now))).or_insert(0.0) += now - l;
                self.dirty = true;
                while self.days.len() > KEEP_DAYS {
                    let first = self.days.keys().next().cloned().unwrap();
                    self.days.remove(&first);
                }
                let (cur, _) = self.run(day_of(now));
                if cur > self.best {
                    self.best = cur;
                }
            }
        }
        self.last = Some(now);
        if self.dirty && now - self.last_save >= SAVE_EVERY {
            self.save(now);
        }
    }

    pub fn close(&mut self, now: f64) {
        self.last = None;
        if self.dirty {
            self.save(now);
        }
    }

    fn ok(&self, d: NaiveDate) -> bool {
        self.days.get(&key(d)).copied().unwrap_or(0.0) >= self.min_seconds
    }

    /// (racha actual, mejor racha de los datos)
    fn run(&self, today: NaiveDate) -> (u32, u32) {
        let (mut cur, mut d) = (0, if self.ok(today) { today } else { today - Duration::days(1) });
        while self.ok(d) {
            cur += 1;
            d -= Duration::days(1);
        }
        let (mut best, mut run, mut prev) = (0u32, 0u32, None::<NaiveDate>);
        for (k, v) in &self.days {
            if *v < self.min_seconds {
                continue;
            }
            let Ok(dd) = NaiveDate::parse_from_str(k, "%Y-%m-%d") else { continue };
            run = if prev.map(|p| (dd - p).num_days() == 1).unwrap_or(false) { run + 1 } else { 1 };
            best = best.max(run);
            prev = Some(dd);
        }
        (cur, best)
    }

    pub fn summary(&self, now: f64) -> Summary {
        let today = day_of(now);
        let (cur, best) = self.run(today);
        let mon = today - Duration::days(today.format("%u").to_string().parse::<i64>().unwrap() - 1);
        let week = (0..7)
            .map(|i| {
                let d = mon + Duration::days(i);
                Week { day: i as u32, on: self.ok(d), today: d == today, future: d > today }
            })
            .collect();
        Summary {
            current: cur,
            best: best.max(self.best).max(cur),
            today_done: self.ok(today),
            today_seconds: self.days.get(&key(today)).copied().unwrap_or(0.0) as i64,
            min_seconds: self.min_seconds,
            week,
        }
    }

    pub fn seconds_by_day(&self) -> BTreeMap<String, f64> {
        self.days.clone()
    }

    pub fn clear(&mut self) {
        self.days.clear();
        self.best = 0;
        self.last = None;
        self.save(0.0);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(d: &str, h: u32) -> f64 {
        let n = NaiveDate::parse_from_str(d, "%Y-%m-%d").unwrap().and_hms_opt(h, 0, 0).unwrap();
        Local.from_local_datetime(&n).unwrap().timestamp() as f64
    }

    #[test]
    fn cuenta_dias_seguidos_y_guarda() {
        let dir = std::env::temp_dir().join(format!("fp_streak_{}", std::process::id()));
        let dd = dir.to_str().unwrap();
        let mut s = Streak::new(Some(dd), 60.0);
        for day in ["2026-03-01", "2026-03-02", "2026-03-03"] {
            let t = at(day, 10);
            s.observe(true, t);
            s.observe(true, t + 120.0);
            s.observe(false, t + 130.0);
        }
        let r = s.summary(at("2026-03-03", 12));
        assert_eq!((r.current, r.best, r.today_done), (3, 3, true));
        assert_eq!(r.week.iter().filter(|w| w.on).count(), 2);
        assert_eq!(Streak::new(Some(dd), 60.0).summary(at("2026-03-03", 12)).current, 3);
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn ayer_mantiene_la_racha_y_un_hueco_la_rompe() {
        let mut s = Streak::new(None, 60.0);
        let t = at("2026-03-01", 10);
        s.observe(true, t);
        s.observe(true, t + 100.0);
        assert_eq!(s.summary(at("2026-03-02", 9)).current, 1);
        assert_eq!(s.summary(at("2026-03-03", 9)).current, 0);
    }
}
