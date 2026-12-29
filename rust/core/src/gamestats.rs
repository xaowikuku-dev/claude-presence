//! Historial y tiempo jugado (igual que core/gamestats.py). Archivo: games_stats.json.
//! La descarga de iconos queda fuera: `observe` devuelve la petición y quien llama (red) la resuelve con `set_icon`.
use chrono::{Local, TimeZone};
use indexmap::IndexMap;
use serde_json::{json, Map, Value};
use std::collections::HashSet;
use std::path::PathBuf;

const MAX_GAP: f64 = 300.0;
const SAVE_EVERY: f64 = 60.0;
const MAX_GAMES: usize = 500;
const ICON_RETRY: f64 = 600.0;
const KEEP_DAYS: usize = 400;

pub fn day_key(ts: f64) -> String {
    Local.timestamp_opt(ts as i64, 0).single().map(|d| d.format("%Y-%m-%d").to_string()).unwrap_or_default()
}

fn range_days(r: &str) -> Option<i64> {
    Some(match r {
        "today" => 1,
        "3d" => 3,
        "week" => 7,
        "month" => 30,
        "year" => 365,
        _ => return None,
    })
}

fn num(v: Option<&Value>) -> f64 {
    v.and_then(|x| x.as_f64()).filter(|n| n.is_finite() && *n >= 0.0).unwrap_or(0.0)
}

fn clip(s: &str, n: usize) -> String {
    s.chars().take(n).collect()
}

#[derive(Clone, Default)]
pub struct Game {
    pub name: String,
    pub total_seconds: f64,
    pub last_played: f64,
    pub sessions: i64,
    pub icon: String,
    /// Dirección pública del logo (para las insignias de juegos del perfil).
    pub url: String,
    pub steam_minutes: i64,
    pub daily: IndexMap<String, f64>,
}

pub struct Row {
    pub name: String,
    pub total_seconds: i64,
    pub period_seconds: i64,
    pub last_played: i64,
    pub sessions: i64,
    pub icon: String,
    pub steam_minutes: i64,
}

pub struct Summary {
    pub recent: Vec<Row>,
    pub top: Vec<Row>,
    pub total: i64,
    pub count: usize,
    pub range: String,
}

/// Icono que hay que descargar: (clave del juego, url).
pub type IconRequest = (String, String);

pub struct GameStats {
    path: Option<PathBuf>,
    icons_dir: Option<PathBuf>,
    games: IndexMap<String, Game>,
    cur: Option<(String, f64)>,
    sess_start: f64,
    ended: Option<(String, f64)>,
    dirty: bool,
    last_save: f64,
    icon_busy: IndexMap<String, f64>,
}

impl GameStats {
    pub fn new(data_dir: Option<&str>) -> Self {
        let mut s = GameStats {
            path: data_dir.map(|d| PathBuf::from(d).join("games_stats.json")),
            icons_dir: data_dir.map(|d| PathBuf::from(d).join("icons")),
            games: IndexMap::new(),
            cur: None,
            sess_start: 0.0,
            ended: None,
            dirty: false,
            last_save: 0.0,
            icon_busy: IndexMap::new(),
        };
        s.load();
        s
    }

    pub fn icons_dir(&self) -> Option<&PathBuf> {
        self.icons_dir.as_ref()
    }

    fn load(&mut self) {
        let Some(p) = &self.path else { return };
        let Ok(b) = std::fs::read(p) else { return };
        let b = b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b);
        let Ok(v) = serde_json::from_slice::<Value>(b) else { return };
        let Some(games) = v.get("games").and_then(|g| g.as_object()) else { return };
        for (k, g) in games {
            let Some(o) = g.as_object() else { continue };
            let name = o.get("name").and_then(|n| n.as_str()).unwrap_or("").trim().to_string();
            if name.is_empty() {
                continue;
            }
            let daily = o
                .get("daily")
                .and_then(|d| d.as_object())
                .map(|d| d.iter().map(|(k, x)| (clip(k, 10), num(Some(x)))).filter(|(_, v)| *v > 0.0).collect())
                .unwrap_or_default();
            self.games.insert(
                k.to_lowercase(),
                Game {
                    name: clip(&name, 100),
                    total_seconds: num(o.get("totalSeconds")),
                    last_played: num(o.get("lastPlayed")),
                    sessions: num(o.get("sessions")) as i64,
                    icon: clip(o.get("icon").and_then(|i| i.as_str()).unwrap_or(""), 80),
                    url: clip(o.get("url").and_then(|i| i.as_str()).unwrap_or(""), 300),
                    steam_minutes: num(o.get("steamMinutes")) as i64,
                    daily,
                },
            );
        }
    }

    fn save(&mut self, now: f64) {
        self.last_save = now;
        self.dirty = false;
        let Some(p) = &self.path else { return };
        if let Some(d) = p.parent() {
            let _ = std::fs::create_dir_all(d);
        }
        let mut games = Map::new();
        for (k, g) in &self.games {
            games.insert(
                k.clone(),
                json!({"name": g.name, "totalSeconds": g.total_seconds, "lastPlayed": g.last_played, "sessions": g.sessions,
                       "icon": g.icon, "url": g.url, "steamMinutes": g.steam_minutes, "daily": g.daily}),
            );
        }
        let tmp = p.with_extension("tmp");
        if std::fs::write(&tmp, json!({"version": 1, "games": games}).to_string()).is_ok() {
            let _ = std::fs::rename(&tmp, p);
        }
    }

    /// Llamar en cada revisión con el juego abierto (nombre, url del icono) o None. Devuelve el icono a descargar, si toca.
    pub fn observe(&mut self, game: Option<(&str, &str)>, now: f64) -> Option<IconRequest> {
        let key = game.map(|g| g.0.trim().to_lowercase()).unwrap_or_default();
        if self.cur.is_some() && (key.is_empty() || self.cur.as_ref().unwrap().0 != key) {
            self.save(now);
            self.end_session();
        }
        if key.is_empty() {
            return None;
        }
        let (name, url) = game.unwrap();
        if self.cur.is_none() {
            self.cur = Some((key.clone(), now));
            self.sess_start = now;
            let g = self.games.entry(key.clone()).or_insert_with(|| Game { name: clip(name.trim(), 100), ..Default::default() });
            g.sessions += 1;
            g.last_played = now;
            self.prune();
            self.dirty = true;
        } else {
            let gap = now - self.cur.as_ref().unwrap().1;
            let g = self.games.get_mut(&key).unwrap();
            if gap > 0.0 && gap <= MAX_GAP {
                g.total_seconds += gap;
                *g.daily.entry(day_key(now)).or_insert(0.0) += gap;
                if g.daily.len() > KEEP_DAYS {
                    let mut ks: Vec<String> = g.daily.keys().cloned().collect();
                    ks.sort();
                    for old in ks.iter().take(g.daily.len() - KEEP_DAYS) {
                        g.daily.shift_remove(old);
                    }
                }
            }
            g.last_played = now;
            self.cur = Some((key.clone(), now));
            self.dirty = true;
        }
        if url.starts_with("https://") && url.len() <= 300 {
            if let Some(g) = self.games.get_mut(&key).filter(|g| g.url != url) {
                g.url = url.to_string();
                self.dirty = true;
            }
        }
        let req = self.want_icon(&key, url, now);
        if self.dirty && now - self.last_save >= SAVE_EVERY {
            self.save(now);
        }
        req
    }

    fn want_icon(&mut self, key: &str, url: &str, now: f64) -> Option<IconRequest> {
        let dir = self.icons_dir.as_ref()?;
        if !url.starts_with("https://") || url.len() > 500 {
            return None;
        }
        let g = self.games.get(key)?;
        if !g.icon.is_empty() && dir.join(&g.icon).exists() {
            return None;
        }
        if now - self.icon_busy.get(key).copied().unwrap_or(-ICON_RETRY) < ICON_RETRY {
            return None;
        }
        self.icon_busy.insert(key.to_string(), now);
        Some((key.to_string(), url.to_string()))
    }

    /// El icono ya está en disco con este nombre.
    pub fn set_icon(&mut self, key: &str, name: &str) {
        if let Some(g) = self.games.get_mut(key) {
            g.icon = name.to_string();
            self.dirty = true;
            let t = self.last_save;
            self.save(t);
        }
    }

    pub fn names(&self) -> Vec<String> {
        self.games.values().map(|g| g.name.clone()).collect()
    }

    /// matches {nombre: minutos en Steam}; solo juegos ya registrados.
    pub fn set_steam(&mut self, matches: &[(String, i64)]) {
        for g in self.games.values_mut() {
            if let Some(m) = matches.iter().find(|m| m.0 == g.name) {
                g.steam_minutes = m.1;
            }
        }
        let t = self.last_save;
        self.save(t);
    }

    pub fn close(&mut self, now: f64) {
        self.end_session();
        if self.dirty {
            self.save(now);
        }
    }

    /// Cierra la sesión en curso y, si duró al menos 1 min, la deja lista para el resumen «Jugaste X a Y».
    fn end_session(&mut self) {
        if let Some((key, last)) = self.cur.take() {
            let secs = last - self.sess_start;
            if secs >= 60.0 {
                if let Some(g) = self.games.get(&key) {
                    self.ended = Some((g.name.clone(), secs));
                }
            }
        }
    }

    /// Última sesión terminada (nombre, segundos), una sola vez.
    pub fn take_ended(&mut self) -> Option<(String, f64)> {
        self.ended.take()
    }

    /// (clave, nombre, segundos jugados) de todos los juegos.
    pub fn all_totals(&self) -> Vec<(String, String, i64)> {
        self.games.iter().map(|(k, g)| (k.clone(), g.name.clone(), g.total_seconds as i64)).collect()
    }

    /// Los juegos con más horas: (nombre, horas, url del logo, archivo del logo). Sin los ocultos en Conexiones.
    pub fn top_games(&self, hidden: &Value, n: usize) -> Vec<(String, i64, String, String)> {
        let mut v: Vec<&Game> = self.games.iter().filter(|(k, g)| g.total_seconds >= 3600.0 && hidden.get(k.as_str()).is_none()).map(|(_, g)| g).collect();
        v.sort_by(|a, b| b.total_seconds.partial_cmp(&a.total_seconds).unwrap_or(std::cmp::Ordering::Equal));
        v.into_iter().take(n).map(|g| (g.name.clone(), (g.total_seconds / 3600.0) as i64, g.url.clone(), g.icon.clone())).collect()
    }

    fn prune(&mut self) {
        if self.games.len() > MAX_GAMES {
            let mut ks: Vec<(String, f64)> = self.games.iter().map(|(k, g)| (k.clone(), g.last_played)).collect();
            ks.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap());
            let n = self.games.len() - MAX_GAMES;
            for (k, _) in ks.into_iter().take(n) {
                self.games.shift_remove(&k);
            }
        }
    }

    pub fn summary(&self, limit: usize, rng: &str, steam: bool, now: f64) -> Summary {
        let days = range_days(rng);
        let keys: Option<HashSet<String>> = days.map(|d| (0..d).map(|i| day_key(now - (i * 86400) as f64)).collect());
        let mut out: Vec<Row> = vec![];
        for g in self.games.values() {
            let fp = match &keys {
                None => g.total_seconds,
                Some(k) => g.daily.iter().filter(|(d, _)| k.contains(*d)).map(|(_, v)| v).sum(),
            };
            if keys.is_some() && fp <= 0.0 {
                continue;
            }
            let per = if steam && keys.is_none() { fp.max(g.steam_minutes as f64 * 60.0) } else { fp };
            out.push(Row {
                name: g.name.clone(),
                total_seconds: g.total_seconds as i64,
                period_seconds: per as i64,
                last_played: g.last_played as i64,
                sessions: g.sessions,
                icon: g.icon.clone(),
                steam_minutes: g.steam_minutes,
            });
        }
        let pick = |mut v: Vec<&Row>, f: &dyn Fn(&Row) -> i64| -> Vec<Row> {
            v.sort_by_key(|r| std::cmp::Reverse(f(r)));
            v.into_iter().take(limit).map(|r| Row { name: r.name.clone(), icon: r.icon.clone(), ..*r }).collect()
        };
        let refs: Vec<&Row> = out.iter().collect();
        Summary {
            recent: pick(refs.clone(), &|r| r.last_played),
            top: pick(refs, &|r| r.period_seconds),
            total: out.iter().map(|r| r.period_seconds).sum(),
            count: out.len(),
            range: if days.is_some() { rng.to_string() } else { "total".into() },
        }
    }

    /// El juego más jugado en esos días: (nombre, segundos, icono).
    pub fn top_between(&self, days: &[String]) -> Option<(String, i64, String)> {
        self.games
            .values()
            .map(|g| (g.name.clone(), days.iter().filter_map(|d| g.daily.get(d)).sum::<f64>() as i64, g.icon.clone()))
            .filter(|x| x.1 >= 60)
            .max_by_key(|x| x.1)
    }

    pub fn total_seconds(&self, name: &str, steam: bool) -> i64 {
        match self.games.get(&name.trim().to_lowercase()) {
            None => 0,
            Some(g) => (if steam { g.total_seconds.max(g.steam_minutes as f64 * 60.0) } else { g.total_seconds }) as i64,
        }
    }

    pub fn clear(&mut self) {
        self.games.clear();
        self.cur = None;
        self.icon_busy.clear();
        self.save(0.0);
        if let Some(d) = &self.icons_dir {
            if let Ok(rd) = std::fs::read_dir(d) {
                for e in rd.flatten() {
                    let _ = std::fs::remove_file(e.path());
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn suma_tiempo_cuenta_sesiones_y_guarda() {
        let dir = std::env::temp_dir().join(format!("fp_games_{}", std::process::id()));
        let dd = dir.to_str().unwrap();
        let mut s = GameStats::new(Some(dd));
        let t = 1_700_000_000.0;
        s.observe(Some(("Hollow Knight", "")), t);
        s.observe(Some(("Hollow Knight", "")), t + 60.0);
        s.observe(Some(("Hollow Knight", "")), t + 4000.0); // hueco enorme: no suma
        s.observe(None, t + 4010.0);
        s.observe(Some(("Hollow Knight", "")), t + 5000.0);
        let r = s.summary(10, "total", false, t + 6000.0);
        assert_eq!((r.count, r.top[0].total_seconds, r.top[0].sessions), (1, 60, 2));
        s.set_steam(&[("Hollow Knight".into(), 10)]);
        assert_eq!(s.summary(10, "total", true, t + 6000.0).total, 600);
        assert_eq!(s.summary(10, "today", true, t + 6000.0).total, 60);
        let b = GameStats::new(Some(dd));
        assert_eq!(b.total_seconds("hollow knight", false), 60);
        let _ = std::fs::remove_dir_all(dir);
    }
}
