//! Historial de música (igual que core/musicstats.py). Archivo: music_stats.json.
//! La búsqueda de fotos de artistas (red) queda fuera: `summary` devuelve las peticiones y quien llama usa `set_art`.
use indexmap::IndexMap;
use regex::Regex;
use serde_json::{json, Value};
use std::collections::HashSet;
use std::path::PathBuf;
use std::sync::OnceLock;

const MAX_GAP: f64 = 120.0;
const MIN_PLAY: f64 = 30.0;
const SAVE_EVERY: f64 = 60.0;
const MAX_LISTENS: usize = 6000;
const ART_RETRY: f64 = 3600.0;

fn splitter() -> &'static Regex {
    static R: OnceLock<Regex> = OnceLock::new();
    R.get_or_init(|| Regex::new(r"(?i)\s*(?:,|&|;|/|\bfeat\.?|\bft\.?|\bx\b)\s*").unwrap())
}

/// «A, B & C» -> «A».
pub fn first_artist(name: &str) -> String {
    let n = name.trim();
    let first = match splitter().find(n) {
        Some(m) => &n[..m.start()],
        None => n,
    };
    first.trim().to_string()
}

fn clip(s: &str, n: usize) -> String {
    s.chars().take(n).collect()
}

fn num(v: Option<&Value>) -> f64 {
    v.and_then(|x| x.as_f64()).filter(|n| n.is_finite() && *n >= 0.0).unwrap_or(0.0)
}

fn text(v: Option<&Value>) -> String {
    v.and_then(|x| x.as_str()).unwrap_or("").to_string()
}

#[derive(Clone)]
pub struct Listen {
    pub t: f64,
    pub artist: String,
    pub title: String,
    pub album: String,
    pub secs: f64,
    pub cover: String,
    pub platform: String,
}

pub struct Playing<'a> {
    pub title: &'a str,
    pub artist: &'a str,
    pub album: &'a str,
    pub platform: &'a str,
    pub position: Option<f64>,
    pub duration: f64,
}

pub struct ArtistRow {
    pub name: String,
    pub plays: i64,
    pub seconds: i64,
    pub img: String, // nombre del archivo de la foto ("" = no hay)
}

pub struct Summary {
    pub artists: Vec<ArtistRow>,
    pub recent: Vec<Listen>,
    pub total: i64,
    pub range: String,
}

/// (clave en minúsculas, nombre) del artista cuya foto hay que buscar.
pub type ArtRequest = (String, String);

pub struct MusicStats {
    path: Option<PathBuf>,
    art_dir: Option<PathBuf>,
    listens: Vec<Listen>,
    art: IndexMap<String, String>,
    /// dirección de cada foto (para el perfil público)
    art_url: IndexMap<String, String>,
    art_try: IndexMap<String, f64>,
    cur: Option<((String, String), f64, Option<f64>)>,
    dirty: bool,
    last_save: f64,
}

impl MusicStats {
    pub fn new(data_dir: Option<&str>) -> Self {
        let mut s = MusicStats {
            path: data_dir.map(|d| PathBuf::from(d).join("music_stats.json")),
            art_dir: data_dir.map(|d| PathBuf::from(d).join("music_art")),
            listens: vec![],
            art: IndexMap::new(),
            art_url: IndexMap::new(),
            art_try: IndexMap::new(),
            cur: None,
            dirty: false,
            last_save: 0.0,
        };
        s.load();
        s
    }

    /// Escuchas guardadas (las más antiguas primero) y si la última sigue sonando.
    pub fn listens(&self) -> (&[Listen], bool) {
        (&self.listens, self.cur.is_some())
    }

    pub fn art_dir(&self) -> Option<&PathBuf> {
        self.art_dir.as_ref()
    }

    fn load(&mut self) {
        let Some(p) = &self.path else { return };
        let Ok(b) = std::fs::read(p) else { return };
        let b = b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b);
        let Ok(v) = serde_json::from_slice::<Value>(b) else { return };
        for x in v.get("listens").and_then(|l| l.as_array()).into_iter().flatten() {
            let title = text(x.get("title"));
            if x.is_object() && !title.trim().is_empty() {
                self.listens.push(Listen {
                    t: num(x.get("t")),
                    artist: clip(&text(x.get("artist")), 100),
                    title: clip(&title, 150),
                    album: clip(&text(x.get("album")), 150),
                    secs: num(x.get("secs")),
                    cover: clip(&text(x.get("cover")), 400),
                    platform: clip(&text(x.get("platform")), 20),
                });
            }
        }
        if let Some(a) = v.get("art").and_then(|a| a.as_object()) {
            self.art = a.iter().map(|(k, x)| (k.clone(), clip(x.as_str().unwrap_or(""), 60))).collect();
        }
        if let Some(a) = v.get("artUrl").and_then(|a| a.as_object()) {
            self.art_url = a.iter().map(|(k, x)| (k.clone(), clip(x.as_str().unwrap_or(""), 300))).collect();
        }
    }

    fn save(&mut self, now: f64) {
        self.last_save = now;
        self.dirty = false;
        let Some(p) = &self.path else { return };
        if let Some(d) = p.parent() {
            let _ = std::fs::create_dir_all(d);
        }
        let listens: Vec<Value> = self
            .listens
            .iter()
            .map(|x| json!({"t": x.t, "artist": x.artist, "title": x.title, "album": x.album, "secs": x.secs, "cover": x.cover, "platform": x.platform}))
            .collect();
        let tmp = p.with_extension("tmp");
        if std::fs::write(&tmp, json!({"version": 1, "listens": listens, "art": self.art, "artUrl": self.art_url}).to_string()).is_ok() {
            let _ = std::fs::rename(&tmp, p);
        }
    }

    /// Llamar en cada revisión con lo que suena, o None.
    pub fn observe(&mut self, np: Option<&Playing>, now: f64, cover: &str) {
        let title = np.map(|n| n.title.trim().to_string()).unwrap_or_default();
        let Some(np) = np.filter(|_| !title.is_empty()) else {
            if self.cur.is_some() {
                self.save(now);
            }
            self.cur = None;
            return;
        };
        let artist = np.artist.trim().to_string();
        let key = (title.to_lowercase(), artist.to_lowercase());
        let (pos, dur) = (np.position, np.duration);
        let mut restart = false;
        if let Some(c) = &self.cur {
            if c.0 == key && dur > 0.0 {
                if let (Some(p), Some(cp)) = (pos, c.2) {
                    restart = p < 0.25 * dur && cp > 0.8 * dur;
                }
            }
        }
        let https = cover.starts_with("https://");
        if self.cur.as_ref().map(|c| c.0 != key).unwrap_or(true) || restart {
            self.listens.push(Listen {
                t: now,
                artist: clip(&artist, 100),
                title: clip(&title, 150),
                album: clip(np.album, 150),
                secs: 0.0,
                cover: if https { clip(cover, 400) } else { String::new() },
                platform: clip(np.platform, 20),
            });
            if self.listens.len() > MAX_LISTENS {
                let n = self.listens.len() - MAX_LISTENS;
                self.listens.drain(..n);
            }
        } else {
            let gap = now - self.cur.as_ref().unwrap().1;
            let cur = self.listens.last_mut().unwrap();
            if gap > 0.0 && gap <= MAX_GAP {
                cur.secs += gap;
            }
            if https && cur.cover.is_empty() {
                cur.cover = clip(cover, 400);
            }
        }
        self.cur = Some((key, now, pos));
        self.dirty = true;
        if now - self.last_save >= SAVE_EVERY {
            self.save(now);
        }
    }

    /// La canción más escuchada hoy (por reproducciones, luego por tiempo): (título, artista, portada, reproducciones, segundos).
    pub fn song_of_day(&self, now: f64) -> Option<(String, String, String, i64, i64)> {
        use chrono::{Local, TimeZone};
        let day = Local.timestamp_opt(now as i64, 0).single()?.date_naive().and_hms_opt(0, 0, 0)?;
        let start = Local.from_local_datetime(&day).earliest()?.timestamp() as f64;
        let mut m: IndexMap<(String, String), (String, String, String, i64, f64)> = IndexMap::new();
        for l in self.listens.iter().filter(|l| l.t >= start) {
            let e = m.entry((l.title.to_lowercase(), l.artist.to_lowercase())).or_insert((l.title.clone(), l.artist.clone(), String::new(), 0, 0.0));
            e.3 += 1;
            e.4 += l.secs;
            if e.2.is_empty() && !l.cover.is_empty() {
                e.2 = l.cover.clone();
            }
        }
        m.into_values().max_by(|a, b| (a.3, a.4 as i64).cmp(&(b.3, b.4 as i64))).map(|a| (a.0, a.1, a.2, a.3, a.4 as i64))
    }

    pub fn close(&mut self, now: f64) {
        self.cur = None;
        if self.dirty {
            self.save(now);
        }
    }

    fn want_art(&mut self, artist: &str, now: f64) -> Option<ArtRequest> {
        let name = first_artist(artist);
        let key = name.to_lowercase();
        let dir = self.art_dir.as_ref()?;
        if key.is_empty() {
            return None;
        }
        if let Some(f) = self.art.get(&key) {
            if f.is_empty() || dir.join(f).exists() {
                return None;
            }
        }
        if now - self.art_try.get(&key).copied().unwrap_or(-ART_RETRY) < ART_RETRY {
            return None;
        }
        self.art_try.insert(key.clone(), now);
        Some((key, name))
    }

    /// Foto de un artista para su insignia: (dirección, archivo, búsqueda pendiente). Las fotos antiguas no guardaban
    /// la dirección: se vuelven a buscar una vez.
    pub fn fan_art(&mut self, name: &str, now: f64) -> (String, String, Option<ArtRequest>) {
        let key = name.to_lowercase();
        let mut req = self.want_art(name, now);
        let file = self.art.get(&key).cloned().unwrap_or_default();
        let url = self.art_url.get(&key).cloned().unwrap_or_default();
        if req.is_none() && !file.is_empty() && url.is_empty() && now - self.art_try.get(&key).copied().unwrap_or(-ART_RETRY) >= ART_RETRY {
            self.art_try.insert(key.clone(), now);
            req = Some((key, name.to_string()));
        }
        (url, file, req)
    }

    /// La búsqueda terminó: file = archivo de la foto en art_dir, o "" si no hay foto.
    pub fn set_art(&mut self, key: &str, file: &str, url: &str) {
        self.art.insert(key.to_string(), file.to_string());
        self.art_url.insert(key.to_string(), url.to_string());
        if !file.is_empty() {
            let t = self.last_save;
            self.save(t);
        }
    }

    /// (resumen, fotos por buscar). rng: today | week | month | year | total.
    pub fn summary(&mut self, rng: &str, limit: usize, recent: usize, now: f64) -> (Summary, Vec<ArtRequest>) {
        let days = match rng {
            "today" => Some(1.0),
            "week" => Some(7.0),
            "month" => Some(30.0),
            "year" => Some(365.0),
            _ => None,
        };
        let since = days.map(|d| now - d * 86400.0).unwrap_or(0.0);
        let mut agg: IndexMap<String, ArtistRow> = IndexMap::new();
        for x in &self.listens {
            if x.t < since || x.artist.is_empty() {
                continue;
            }
            let fa = first_artist(&x.artist);
            let a = agg.entry(fa.to_lowercase()).or_insert(ArtistRow { name: fa, plays: 0, seconds: 0, img: String::new() });
            a.seconds += x.secs as i64;
            if x.secs >= MIN_PLAY {
                a.plays += 1;
            }
        }
        let total = agg.values().map(|a| a.seconds).sum();
        let mut top: Vec<ArtistRow> = agg.into_values().filter(|a| a.plays > 0 || a.seconds as f64 >= MIN_PLAY).collect();
        top.sort_by(|a, b| (b.seconds, b.plays).cmp(&(a.seconds, a.plays)));
        top.truncate(limit);
        let mut reqs = vec![];
        for a in top.iter_mut() {
            if let Some(r) = self.want_art(&a.name, now) {
                reqs.push(r);
            }
            a.img = self.art.get(&a.name.to_lowercase()).cloned().unwrap_or_default();
        }
        let mut last: Vec<Listen> = vec![];
        let mut seen: HashSet<(String, String)> = HashSet::new();
        let n = self.listens.len();
        for (i, x) in self.listens.iter().enumerate().rev() {
            if x.secs < 10.0 && i != n - 1 {
                continue;
            }
            if !seen.insert((x.title.to_lowercase(), x.artist.to_lowercase())) {
                continue;
            }
            last.push(x.clone());
            if last.len() >= recent {
                break;
            }
        }
        (Summary { artists: top, recent: last, total, range: if days.is_some() { rng.into() } else { "total".into() } }, reqs)
    }

    pub fn clear(&mut self) {
        self.listens.clear();
        self.art.clear();
        self.art_url.clear();
        self.cur = None;
        self.save(0.0);
        if let Some(d) = &self.art_dir {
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

    fn p<'a>(title: &'a str, artist: &'a str, pos: f64) -> Playing<'a> {
        Playing { title, artist, album: "", platform: "spotify", position: Some(pos), duration: 200.0 }
    }

    #[test]
    fn primer_artista_y_conteo_de_escuchas() {
        assert_eq!(first_artist("A, B & C"), "A");
        assert_eq!(first_artist("Daft Punk feat. Pharrell"), "Daft Punk");
        assert_eq!(first_artist("Max"), "Max");
        let dir = std::env::temp_dir().join(format!("fp_music_{}", std::process::id()));
        let dd = dir.to_str().unwrap();
        let mut m = MusicStats::new(Some(dd));
        let t = 1_700_000_000.0;
        m.observe(Some(&p("Uno", "Ana & Bo", 10.0)), t, "");
        m.observe(Some(&p("Uno", "Ana & Bo", 50.0)), t + 40.0, "https://x/c.jpg");
        m.observe(Some(&p("Dos", "Ana", 5.0)), t + 45.0, "");
        m.observe(Some(&p("Dos", "Ana", 100.0)), t + 100.0, "");
        m.observe(None, t + 101.0, "");
        let (s, reqs) = m.summary("total", 8, 8, t + 200.0);
        assert_eq!((s.artists.len(), s.artists[0].name.as_str(), s.artists[0].plays), (1, "Ana", 2));
        assert_eq!((s.total, s.recent.len(), reqs.len()), (95, 2, 1));
        assert_eq!(s.recent[1].cover, "https://x/c.jpg");
        assert_eq!(MusicStats::new(Some(dd)).summary("total", 8, 8, t + 200.0).0.total, 95);
        let _ = std::fs::remove_dir_all(dir);
    }
}
