//! Racha de días con presencia. Archivo: streak.json {"version":1,"days":{...},"best":N}.
//! Escudo: uno por semana (lunes a domingo, no se acumula). El primer día fallado de la semana no rompe la racha ni suma;
//! el segundo la reinicia. No se guarda nada: sale siempre de los días. El servidor hace lo mismo (contador/src/streak.js).
use chrono::{Datelike, Duration, Local, NaiveDate, TimeZone};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;

pub const MIN_SECONDS: f64 = 15.0 * 60.0;
const MAX_GAP: f64 = 300.0;
const KEEP_DAYS: usize = 800;
const SAVE_EVERY: f64 = 60.0;
/// Los días fallados antes de esta fecha no los salva el escudo: las rachas viejas no cambian (igual en el servidor).
const SHIELD_FROM: (i32, u32, u32) = (2026, 12, 28);

pub struct Week {
    pub day: u32,
    pub on: bool,
    pub today: bool,
    pub future: bool,
    /// lo salvó el escudo
    pub saved: bool,
    /// aquí se rompió la racha
    pub lost: bool,
}

/// Resultado de recorrer todos los días.
#[derive(Default)]
struct Walk {
    cur: u32,
    best: u32,
    saved: BTreeSet<NaiveDate>,
    lost: BTreeSet<NaiveDate>,
}

pub struct Summary {
    pub current: u32,
    pub best: u32,
    pub today_done: bool,
    pub today_seconds: i64,
    pub min_seconds: f64,
    pub week: Vec<Week>,
    /// último día salvado que sostiene la racha actual: (AAAA-MM-DD, hace cuántos días)
    pub saved: Option<(String, i64)>,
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

fn monday(d: NaiveDate) -> NaiveDate {
    d - Duration::days(d.weekday().num_days_from_monday() as i64)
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
                self.best = self.best.max(self.walk(day_of(now)).cur);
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

    /// Recorre los días hasta hoy. Hoy, si aún no cuenta, no se toma como fallado.
    fn walk(&self, today: NaiveDate) -> Walk {
        let from = NaiveDate::from_ymd_opt(SHIELD_FROM.0, SHIELD_FROM.1, SHIELD_FROM.2).unwrap_or_default();
        let mut w = Walk::default();
        let mut prev: Option<NaiveDate> = None;
        // días fallados desde el último que contó hasta antes de «to»
        let gap = |w: &mut Walk, prev: Option<NaiveDate>, to: NaiveDate| {
            let Some(mut d) = prev.map(|p| p + Duration::days(1)) else { return };
            while d < to && w.cur > 0 {
                let used = w.saved.iter().next_back().is_some_and(|s| monday(*s) == monday(d));
                if d >= from && !used {
                    w.saved.insert(d);
                } else {
                    w.lost.insert(d);
                    w.cur = 0;
                }
                d += Duration::days(1);
            }
        };
        for (k, v) in &self.days {
            if *v < self.min_seconds {
                continue;
            }
            let Ok(d) = NaiveDate::parse_from_str(k, "%Y-%m-%d") else { continue };
            if d > today {
                break;
            }
            gap(&mut w, prev, d);
            w.cur += 1;
            w.best = w.best.max(w.cur);
            prev = Some(d);
        }
        gap(&mut w, prev, today);
        w
    }

    pub fn summary(&self, now: f64) -> Summary {
        let today = day_of(now);
        let w = self.walk(today);
        let (cur, best) = (w.cur, w.best);
        let mon = monday(today);
        let week = (0..7)
            .map(|i| {
                let d = mon + Duration::days(i);
                Week { day: i as u32, on: self.ok(d), today: d == today, future: d > today, saved: w.saved.contains(&d), lost: w.lost.contains(&d) }
            })
            .collect();
        Summary {
            current: cur,
            best: best.max(self.best).max(cur),
            today_done: self.ok(today),
            today_seconds: self.days.get(&key(today)).copied().unwrap_or(0.0) as i64,
            min_seconds: self.min_seconds,
            week,
            saved: w.saved.iter().next_back().filter(|d| cur > 0 && w.lost.iter().next_back().is_none_or(|l| l < d)).map(|d| (key(*d), (today - *d).num_days())),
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

    fn con(dias: &[&str]) -> Streak {
        let mut s = Streak::new(None, 60.0);
        for d in dias {
            s.days.insert(d.to_string(), 100.0);
        }
        s
    }

    #[test]
    fn el_escudo_salva_un_dia_por_semana() {
        // lunes 4 y martes 5; falla el miércoles 6; jueves 7 cuenta
        let s = con(&["2027-01-04", "2027-01-05", "2027-01-07"]);
        let r = s.summary(at("2027-01-07", 12));
        assert_eq!(r.current, 3); // el día salvado no suma
        assert!(r.week[2].saved && !r.week[2].on && !r.week[2].lost);
        assert_eq!(r.saved, Some(("2027-01-06".into(), 1)));
        // segundo fallo en la misma semana (viernes): se reinicia
        let r = s.summary(at("2027-01-09", 12));
        assert!(r.current == 0 && r.week[4].lost && r.saved.is_none());
        // el escudo ya usado no vuelve aunque la racha empiece de nuevo
        let r = con(&["2027-01-04", "2027-01-07", "2027-01-09"]).summary(at("2027-01-09", 12));
        assert_eq!((r.current, r.best), (1, 1));
    }

    #[test]
    fn el_escudo_se_recarga_el_lunes_y_no_se_acumula() {
        // falla domingo 10 y lunes 11: un escudo de cada semana
        let r = con(&["2027-01-09", "2027-01-12"]).summary(at("2027-01-12", 12));
        assert_eq!(r.current, 2);
        // tras una semana entera sin usarlo, dos fallos seguidos siguen rompiendo
        let r = con(&["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10", "2027-01-13"]).summary(at("2027-01-13", 12));
        assert_eq!((r.current, r.best), (1, 7));
    }

    #[test]
    fn los_huecos_antiguos_no_se_salvan() {
        assert_eq!(con(&["2026-12-24", "2026-12-26"]).summary(at("2026-12-26", 12)).current, 1);
        // hoy sin contar todavía no es un fallo
        assert_eq!(con(&["2027-01-04"]).summary(at("2027-01-05", 8)).saved, None);
    }
}
