//! Insignias en esta PC. Archivo: badges.json. Lo ganado se guarda para siempre con su fecha.
//! Umbrales: iguales a contador/src/badges.js (quien decide lo que se ve en la web es el servidor).
use crate::musicstats::{first_artist, Listen};
use chrono::{Local, TimeZone, Timelike};
use serde_json::{json, Map, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;

const MAX_ARTISTS: usize = 600;
/// (id, número del que sale, umbrales): solo las que salen de la app.
const LOCAL: [(&str, &str, &[i64]); 7] = [
    ("gamer", "hours", &[10, 50, 100, 500, 1000]),
    ("loyal", "topGame", &[25, 50, 100, 250, 500]),
    ("explorer", "games", &[3, 10, 25, 50, 100]),
    ("music", "songs", &[100, 1000, 5000, 10000, 25000]),
    ("artists", "artists", &[10, 50, 100, 250, 500]),
    ("night", "night", &[1]),
    ("duo", "duo", &[1]),
];

#[derive(Default)]
pub struct Badges {
    path: Option<PathBuf>,
    songs: i64,
    last_t: f64,
    artists: BTreeSet<String>,
    /// insignias por artista: clave en minúsculas -> (nombre, segundos). None = falta sumar el historial que ya había
    fans: Option<BTreeMap<String, (String, f64)>>,
    night: bool,
    duo: bool,
    /// mejor racha de esta PC (no se guarda: sale de streak.json)
    streak: i64,
    /// "id:nivel" -> fecha
    earned: Map<String, Value>,
    /// insignias elegidas para el perfil (hasta 6)
    show: Vec<String>,
    /// números del servidor (minutos, días…) para el progreso
    server: Value,
    seeded: bool,
}

impl Badges {
    pub fn new(data_dir: Option<&str>) -> Self {
        let mut b = Badges { path: data_dir.map(|d| PathBuf::from(d).join("badges.json")), ..Default::default() };
        let v: Value = b.path.as_ref().and_then(|p| std::fs::read(p).ok()).and_then(|x| serde_json::from_slice(&x).ok()).unwrap_or(Value::Null);
        let strings = |k: &str| v[k].as_array().into_iter().flatten().filter_map(|x| x.as_str().map(String::from)).collect::<Vec<_>>();
        b.songs = v["songs"].as_i64().unwrap_or(0).max(0);
        b.last_t = v["lastT"].as_f64().unwrap_or(0.0);
        b.artists = strings("artists").into_iter().collect();
        b.fans = v["fans"].as_object().map(|m| m.iter().map(|(k, x)| (k.clone(), (x[0].as_str().unwrap_or(k).to_string(), x[1].as_f64().unwrap_or(0.0).max(0.0)))).collect());
        b.night = v["night"].as_bool().unwrap_or(false);
        b.duo = v["duo"].as_bool().unwrap_or(false);
        b.earned = v["earned"].as_object().cloned().unwrap_or_default();
        b.show = strings("show");
        b.server = v["server"].clone();
        b.seeded = v["seeded"].as_bool().unwrap_or(false);
        b
    }

    fn save(&self) {
        let Some(p) = &self.path else { return };
        let mut v = json!({"songs": self.songs, "lastT": self.last_t, "artists": self.artists, "night": self.night, "duo": self.duo,
            "earned": self.earned, "show": self.show, "server": self.server, "seeded": self.seeded});
        if let Some(f) = &self.fans {
            v["fans"] = json!(f);
        }
        let tmp = p.with_extension("tmp");
        if std::fs::write(&tmp, v.to_string()).is_ok() {
            let _ = std::fs::rename(&tmp, p);
        }
    }

    /// Cada revisión: Nocturno (jugar de 3 a 5, hora local) y Dúo (juego y música a la vez).
    pub fn observe(&mut self, game: bool, music: bool, now: f64) {
        if !game {
            return;
        }
        let hour = Local.timestamp_opt(now as i64, 0).single().map(|d| d.hour()).unwrap_or(12);
        let (night, duo) = (self.night || (3..5).contains(&hour), self.duo || music);
        if (night, duo) != (self.night, self.duo) {
            self.night = night;
            self.duo = duo;
            self.save();
        }
    }

    /// Cuenta las canciones ya terminadas (el historial se recorta; este total no).
    pub fn count_songs(&mut self, listens: &[Listen], playing: bool) {
        let done = &listens[..listens.len().saturating_sub(playing as usize)];
        let first = self.fans.is_none();
        let mut fans = self.fans.take().unwrap_or_default();
        for l in done.iter().filter(|l| (first || l.t > self.last_t) && l.secs >= 30.0) {
            let name: String = first_artist(&l.artist).chars().take(60).collect();
            let key = name.to_lowercase();
            if !key.is_empty() && (fans.contains_key(&key) || fans.len() < MAX_ARTISTS) {
                fans.entry(key).or_insert((name, 0.0)).1 += l.secs;
            }
        }
        self.fans = Some(fans);
        for l in done.iter().filter(|l| l.t > self.last_t && l.secs >= 30.0) {
            self.songs += 1;
            let artist = first_artist(&l.artist).to_lowercase();
            if !artist.is_empty() && self.artists.len() < MAX_ARTISTS {
                self.artists.insert(artist);
            }
        }
        if let Some(l) = done.last() {
            self.last_t = self.last_t.max(l.t);
        }
    }

    /// Artistas con más horas: (nombre, horas). Desde 1 hora.
    pub fn top_fans(&self, n: usize) -> Vec<(String, i64)> {
        let mut v: Vec<&(String, f64)> = self.fans.iter().flat_map(|m| m.values()).filter(|a| a.1 >= 3600.0).collect();
        v.sort_by(|a, b| b.1.total_cmp(&a.1));
        v.into_iter().take(n).map(|a| (a.0.clone(), (a.1 / 3600.0) as i64)).collect()
    }

    /// Se borró el historial de música.
    pub fn clear_fans(&mut self) {
        self.fans = Some(BTreeMap::new());
        self.save();
    }

    /// Lo que se envía al perfil: solo números. `games` = segundos de cada juego.
    pub fn numbers(&self, games: &[i64]) -> Value {
        json!({"hours": games.iter().sum::<i64>() / 3600, "topGame": games.iter().max().copied().unwrap_or(0) / 3600,
            "games": games.iter().filter(|s| **s >= 60).count(), "songs": self.songs, "artists": self.artists.len(), "night": self.night, "duo": self.duo})
    }

    fn add(&mut self, id: &str, lvl: usize, now: f64, new: &mut Vec<(String, usize)>) {
        let key = format!("{id}:{lvl}");
        if !self.earned.contains_key(&key) {
            self.earned.insert(key, json!(now as i64));
            new.push((id.to_string(), lvl));
        }
    }

    /// La racha que se ve en Inicio: las insignias usan la misma, aunque el servidor vaya por detrás.
    pub fn set_streak(&mut self, best: u32) {
        self.streak = i64::from(best);
    }

    /// Anota lo ganado con los números de esta PC. Devuelve lo nuevo.
    pub fn refresh(&mut self, games: &[i64], now: f64) -> Vec<(String, usize)> {
        let nums = self.numbers(games);
        let mut new = vec![];
        for (id, key, steps) in LOCAL {
            let n = nums[key].as_i64().unwrap_or_else(|| nums[key].as_bool().unwrap_or(false) as i64);
            for (i, step) in steps.iter().enumerate() {
                if n >= *step {
                    self.add(id, i + 1, now, &mut new);
                }
            }
        }
        for (i, step) in [1, 3, 7, 14, 30, 60, 100, 200, 365].iter().enumerate() {
            if self.streak >= *step {
                self.add("streak", i + 1, now, &mut new);
            }
        }
        self.save();
        new
    }

    /// Lo que dice el servidor ({stats, earned: {id: {lvl, ts}}}). Devuelve lo nuevo.
    pub fn from_server(&mut self, r: &Value, now: f64) -> Vec<(String, usize)> {
        let mut new = vec![];
        for (id, x) in r["earned"].as_object().into_iter().flatten() {
            let top = x["lvl"].as_u64().unwrap_or(0).min(9) as usize;
            for lvl in 1..=top {
                self.add(id, lvl, x["ts"].as_f64().unwrap_or(now), &mut new);
            }
        }
        self.server = r["stats"].clone();
        self.save();
        new
    }

    /// Primera vez: true una sola vez (para no llenar la campana con todo lo antiguo).
    pub fn first_time(&mut self) -> bool {
        let first = !self.seeded;
        if first {
            self.seeded = true;
            self.save();
        }
        first
    }

    pub fn set_show(&mut self, ids: Vec<String>) {
        self.show = ids.into_iter().take(6).collect();
        self.save();
    }

    pub fn show(&self) -> &[String] {
        &self.show
    }

    /// Para la interfaz.
    pub fn view(&self, games: &[i64]) -> Value {
        let mut nums = self.server.as_object().cloned().unwrap_or_default();
        nums.extend(self.numbers(games).as_object().cloned().unwrap_or_default());
        let best = self.streak.max(nums.get("best").and_then(|v| v.as_i64()).unwrap_or(0));
        nums.insert("best".into(), json!(best));
        json!({"nums": nums, "earned": self.earned, "show": self.show})
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn horas_por_artista() {
        let l = |t: f64, artist: &str, secs: f64| Listen { t, artist: artist.into(), title: "x".into(), album: String::new(), secs, cover: String::new(), platform: String::new() };
        let mut b = Badges { last_t: 2.0, ..Default::default() }; // PC que ya contaba canciones: suma el historial una vez
        let mut h = vec![l(1.0, "IVE", 3600.0), l(2.0, "IVE, aespa", 3600.0), l(3.0, "aespa", 3000.0)];
        b.count_songs(&h, true); // la última aún suena
        assert_eq!(b.top_fans(8), vec![("IVE".to_string(), 2)]);
        h[2].secs = 3700.0;
        b.count_songs(&h, false);
        b.count_songs(&h, false);
        assert_eq!(b.top_fans(8), vec![("IVE".to_string(), 2), ("aespa".to_string(), 1)]);
        b.clear_fans();
        b.count_songs(&h, false);
        assert!(b.top_fans(8).is_empty());
    }

    #[test]
    fn umbrales_y_no_se_pierde_lo_ganado() {
        let mut b = Badges::new(None);
        let new = b.refresh(&[30 * 3600, 25 * 3600, 90], 1.0);
        assert!(new.contains(&("gamer".into(), 2)) && new.contains(&("loyal".into(), 1)) && new.contains(&("explorer".into(), 1)));
        assert!(!new.contains(&("gamer".into(), 3)));
        assert!(b.refresh(&[], 2.0).is_empty()); // borrar el historial no quita ni repite nada
        assert_eq!(b.view(&[])["earned"]["gamer:2"], 1);
        assert_eq!(b.from_server(&json!({"earned": {"podium": {"lvl": 2, "ts": 5}}}), 9.0).len(), 2);
    }
}
