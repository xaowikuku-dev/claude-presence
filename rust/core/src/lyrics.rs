//! Letras (pestaña «Letras»): LRCLIB, caché en disco y colores de la portada. Equivale a core/lyrics.py.
//! Nada bloquea la revisión principal: la descarga va en un hilo y, mientras tanto, el estado es «loading».
use serde_json::{json, Value};
use sha1::{Digest, Sha1};
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

const API: &str = "https://lrclib.net/api";
const UA: &str = "FreePresence (https://claude-presence.willig.workers.dev)";
const NONE_RETRY: f64 = 3.0 * 86400.0;
const ERROR_RETRY: f64 = 60.0;
pub const APP_PURPLE: [&str; 2] = ["#7c5cff", "#3b2a7a"];

pub fn key(title: &str, artist: &str) -> String {
    let base = format!("{}\n{}", title.trim().to_lowercase(), artist.trim().to_lowercase());
    let h = Sha1::digest(base.as_bytes());
    h.iter().map(|b| format!("{b:02x}")).collect::<String>()[..20].to_string()
}

/// Índice de la línea que suena en la posición dada (segundos); -1 antes de la primera.
pub fn line_index(lines: &[(f64, String)], pos: Option<f64>) -> i64 {
    let Some(pos) = pos else { return -1 };
    if lines.is_empty() || pos < lines[0].0 {
        return -1;
    }
    let (mut lo, mut hi) = (0usize, lines.len() - 1);
    while lo < hi {
        let mid = (lo + hi + 1) / 2;
        if lines[mid].0 <= pos { lo = mid } else { hi = mid - 1 }
    }
    lo as i64
}

/// Segundos hasta la próxima línea.
pub fn next_change(lines: &[(f64, String)], pos: Option<f64>) -> Option<f64> {
    let p = pos?;
    if lines.is_empty() {
        return None;
    }
    let i = line_index(lines, pos);
    lines.get((i + 1) as usize).map(|l| (l.0 - p).max(0.0))
}

fn lines_of(d: &Value) -> Vec<(f64, String)> {
    d["lines"].as_array().map(|a| a.iter().filter_map(|x| Some((x.get(0)?.as_f64()?, x.get(1)?.as_str()?.to_string()))).collect()).unwrap_or_default()
}

fn enc(s: &str) -> String {
    let mut o = String::new();
    for b in s.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'.' | b'-' | b'_' | b'~' => o.push(b as char),
            b' ' => o.push('+'),
            _ => o.push_str(&format!("%{b:02X}")),
        }
    }
    o
}

fn agent() -> ureq::Agent {
    ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(6)))
        .http_status_as_error(true)
        .tls_config(ureq::tls::TlsConfig::builder().provider(ureq::tls::TlsProvider::NativeTls).root_certs(ureq::tls::RootCerts::PlatformVerifier).build())
        .build()
        .into()
}

/// Ok(None) = LRCLIB no la tiene (404); Err = fallo de red.
fn get_json(url: &str) -> Result<Option<Value>, String> {
    match agent().get(url).header("User-Agent", UA).call() {
        Ok(mut r) => r.body_mut().read_json().map(Some).map_err(|e| e.to_string()),
        Err(ureq::Error::StatusCode(404)) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

fn close(a: &str, b: &str) -> bool {
    let f = |s: &str| s.to_lowercase().chars().filter(|c| c.is_alphanumeric() || *c == '_').collect::<String>();
    let (a, b) = (f(a), f(b));
    !a.is_empty() && !b.is_empty() && (a.contains(&b) || b.contains(&a))
}

/// {synced, plain, instrumental} o None si no hay letra. Err si falla la red.
pub fn fetch_lrclib(title: &str, artist: &str, album: &str, duration: f64) -> Result<Option<Value>, String> {
    let mut q = format!("track_name={}&artist_name={}", enc(title), enc(artist));
    if !album.is_empty() {
        q += &format!("&album_name={}", enc(album));
    }
    if duration > 0.0 {
        q += &format!("&duration={}", duration.round() as i64);
    }
    let mut hit = get_json(&format!("{API}/get?{q}"))?;
    if hit.is_none() {
        let res = get_json(&format!("{API}/search?track_name={}&artist_name={}", enc(title), enc(artist)))?.unwrap_or(json!([]));
        let mut c: Vec<Value> = res.as_array().cloned().unwrap_or_default().into_iter().filter(|r| r.is_object() && close(r["trackName"].as_str().unwrap_or(""), title) && (artist.is_empty() || close(r["artistName"].as_str().unwrap_or(""), artist))).collect();
        if duration > 0.0 {
            let near: Vec<Value> = c.iter().filter(|r| (r["duration"].as_f64().unwrap_or(0.0) - duration).abs() <= 8.0).cloned().collect();
            if !near.is_empty() {
                c = near;
            }
        }
        let has = |r: &Value, k: &str| r[k].as_str().map(|s| !s.is_empty()).unwrap_or(false);
        c.sort_by_key(|r| (!has(r, "syncedLyrics"), !has(r, "plainLyrics")));
        hit = c.into_iter().next();
    }
    Ok(hit.map(|h| json!({"synced": h["syncedLyrics"].as_str().unwrap_or(""), "plain": h["plainLyrics"].as_str().unwrap_or(""), "instrumental": h["instrumental"].as_bool().unwrap_or(false)})))
}

/// Dos colores dominantes (hex) de una portada, oscurecidos lo justo para que el texto blanco se lea (median cut de 6 colores).
pub fn palette_of(bytes: &[u8]) -> Option<[String; 2]> {
    let im = image::load_from_memory(bytes).ok()?.resize_exact(48, 48, image::imageops::FilterType::Triangle).to_rgb8();
    let mut boxes: Vec<Vec<[u8; 3]>> = vec![im.pixels().map(|p| p.0).collect()];
    while boxes.len() < 6 {
        let (i, ch) = {
            let mut best = (0usize, 0usize, 0i32);
            for (i, b) in boxes.iter().enumerate() {
                if b.len() < 2 {
                    continue;
                }
                for c in 0..3 {
                    let (mn, mx) = b.iter().fold((255i32, 0i32), |(mn, mx), p| (mn.min(p[c] as i32), mx.max(p[c] as i32)));
                    if mx - mn > best.2 {
                        best = (i, c, mx - mn);
                    }
                }
            }
            (best.0, best.1)
        };
        if boxes[i].len() < 2 {
            break;
        }
        let mut b = boxes.swap_remove(i);
        b.sort_by_key(|p| p[ch]);
        let hi = b.split_off(b.len() / 2);
        boxes.push(b);
        boxes.push(hi);
    }
    let mut cols: Vec<(f64, [f64; 3])> = boxes.iter().filter(|b| !b.is_empty()).map(|b| {
        let n = b.len() as f64;
        let m = [0, 1, 2].map(|c| b.iter().map(|p| p[c] as f64).sum::<f64>() / n);
        let sat = m.iter().cloned().fold(0.0, f64::max) - m.iter().cloned().fold(255.0, f64::min);
        (n * (1.0 + sat / 64.0), m)
    }).collect();
    cols.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap_or(std::cmp::Ordering::Equal));
    let mut picked: Vec<[f64; 3]> = cols.iter().take(2).map(|c| c.1).collect();
    if picked.is_empty() {
        picked.push([124.0, 92.0, 255.0]);
    }
    if picked.len() == 1 {
        picked.push(picked[0]);
    }
    let dark = |c: [f64; 3], k: f64| {
        let lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        let f = if lum > 0.0 { (k / lum).min(1.0) } else { 1.0 };
        format!("#{:02x}{:02x}{:02x}", (c[0] * f).clamp(0.0, 255.0) as u8, (c[1] * f).clamp(0.0, 255.0) as u8, (c[2] * f).clamp(0.0, 255.0) as u8)
    };
    Some([dark(picked[0], 120.0), dark(picked[1], 70.0)])
}

#[derive(Default)]
struct Inner {
    mem: HashMap<String, Value>,
    busy: HashSet<String>,
    err: HashMap<String, f64>,
    pal: HashMap<String, [String; 2]>,
    count: Option<usize>,
}

#[derive(Clone)]
pub struct Lyrics {
    dir: PathBuf,
    inner: Arc<Mutex<Inner>>,
    pub threaded: bool,
}

fn now() -> f64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs_f64()).unwrap_or(0.0)
}

impl Lyrics {
    pub fn new(dir: PathBuf) -> Self {
        Lyrics { dir, inner: Arc::new(Mutex::new(Inner::default())), threaded: true }
    }

    fn path(&self, k: &str) -> PathBuf {
        self.dir.join(format!("{k}.json"))
    }

    pub fn saved_count(&self) -> usize {
        let mut g = self.inner.lock().unwrap();
        *g.count.get_or_insert_with(|| std::fs::read_dir(&self.dir).map(|d| d.filter_map(|e| e.ok()).filter(|e| e.path().extension().map(|x| x == "json").unwrap_or(false) && e.file_name() != "palettes.json").count()).unwrap_or(0))
    }

    /// Suelta la memoria; lo guardado en disco se queda.
    pub fn release(&self) {
        let mut g = self.inner.lock().unwrap();
        g.mem.clear();
        g.pal.clear();
    }

    pub fn clear(&self) {
        let mut g = self.inner.lock().unwrap();
        if let Ok(d) = std::fs::read_dir(&self.dir) {
            for e in d.filter_map(|e| e.ok()) {
                if e.path().extension().map(|x| x == "json").unwrap_or(false) {
                    let _ = std::fs::remove_file(e.path());
                }
            }
        }
        g.mem.clear();
        g.pal.clear();
        g.count = Some(0);
    }

    /// Letra ya conocida (memoria o disco), sin ir a internet.
    pub fn cached(&self, title: &str, artist: &str) -> Option<Value> {
        let k = key(title, artist);
        let mut g = self.inner.lock().unwrap();
        if let Some(d) = g.mem.get(&k) {
            return Some(d.clone());
        }
        let d: Value = serde_json::from_slice(&std::fs::read(self.path(&k)).ok()?).ok()?;
        g.mem.insert(k, d.clone());
        Some(d)
    }

    /// status = synced | plain | none | loading | error. Pide a LRCLIB en segundo plano.
    pub fn get(&self, title: &str, artist: &str, album: &str, duration: f64) -> Value {
        if title.is_empty() {
            return json!({"status": "none"});
        }
        let k = key(title, artist);
        let t = now();
        if let Some(d) = self.cached(title, artist) {
            if !(d["status"] == "none" && t - d["at"].as_f64().unwrap_or(0.0) > NONE_RETRY) {
                return d;
            }
        }
        {
            let mut g = self.inner.lock().unwrap();
            if g.busy.contains(&k) {
                return json!({"status": "loading"});
            }
            if t - g.err.get(&k).copied().unwrap_or(-1e9) < ERROR_RETRY {
                return json!({"status": "error"});
            }
            g.busy.insert(k.clone());
        }
        let (me, title, artist, album) = (self.clone(), title.to_string(), artist.to_string(), album.to_string());
        let run = move || me.load(&k, &title, &artist, &album, duration);
        if self.threaded {
            std::thread::spawn(run);
            json!({"status": "loading"})
        } else {
            run();
            self.cached_by_args().unwrap_or(json!({"status": "error"}))
        }
    }

    fn cached_by_args(&self) -> Option<Value> {
        None
    }

    fn load(&self, k: &str, title: &str, artist: &str, album: &str, duration: f64) {
        let r = match fetch_lrclib(title, artist, album, duration) {
            Ok(r) => r,
            Err(_) => {
                let mut g = self.inner.lock().unwrap();
                g.err.insert(k.to_string(), now());
                g.busy.remove(k);
                return;
            }
        };
        let r = r.unwrap_or(Value::Null);
        let lines = crate::lrc::parse_lrc(r["synced"].as_str().unwrap_or(""));
        let plain = match r["plain"].as_str().filter(|p| !p.is_empty()) {
            Some(p) => p.to_string(),
            None => lines.iter().map(|l| l.1.clone()).collect::<Vec<_>>().join("\n"),
        };
        let st = if !lines.is_empty() { "synced" } else if !plain.trim().is_empty() { "plain" } else { "none" };
        let d = json!({"status": st, "lines": lines.iter().map(|l| json!([l.0, l.1])).collect::<Vec<_>>(), "plain": plain, "instrumental": r["instrumental"].as_bool().unwrap_or(false),
                       "title": title, "artist": artist, "at": now() as i64, "source": "LRCLIB"});
        let _ = std::fs::create_dir_all(&self.dir);
        let new = !self.path(k).exists();
        let _ = std::fs::write(self.path(k), d.to_string());
        let mut g = self.inner.lock().unwrap();
        if new {
            if let Some(c) = g.count.as_mut() {
                *c += 1;
            }
        }
        g.mem.insert(k.to_string(), d);
        g.busy.remove(k);
    }

    /// Línea que suena ahora (para Discord), solo con lo ya guardado.
    pub fn current_line(&self, title: &str, artist: &str, position: Option<f64>) -> String {
        if title.is_empty() {
            return String::new();
        }
        let Some(d) = self.cached(title, artist).filter(|d| d["status"] == "synced") else { return String::new() };
        let lines = lines_of(&d);
        let i = line_index(&lines, position);
        if i >= 0 { lines[i as usize].1.clone() } else { String::new() }
    }

    /// Colores de la portada; None mientras se calculan. Sin portada: morado de la app.
    pub fn palette(&self, url: &str) -> Option<Vec<String>> {
        if !url.starts_with("https://") {
            return Some(APP_PURPLE.iter().map(|s| s.to_string()).collect());
        }
        {
            let mut g = self.inner.lock().unwrap();
            if let Some(p) = g.pal.get(url) {
                return Some(p.to_vec());
            }
            if g.busy.contains(&format!("pal:{url}")) {
                return None;
            }
            g.busy.insert(format!("pal:{url}"));
        }
        let (me, url) = (self.clone(), url.to_string());
        std::thread::spawn(move || {
            // iTunes: pedir la miniatura
            let small = regex::Regex::new(r"/\d+x\d+bb\.(jpg|png)$").unwrap().replace(&url, "/64x64bb.$1").to_string();
            let cols = crate::net::get_bytes(&small, 6, 400_000).and_then(|b| palette_of(&b)).unwrap_or([APP_PURPLE[0].to_string(), APP_PURPLE[1].to_string()]);
            let mut g = me.inner.lock().unwrap();
            if g.pal.len() > 300 {
                g.pal.clear();
            }
            g.pal.insert(url.clone(), cols);
            g.busy.remove(&format!("pal:{url}"));
        });
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clave_linea_y_colores() {
        assert_eq!(key(" Hola ", "ANA"), key("hola", "ana"));
        assert_eq!(key("a", "b").len(), 20);
        let l = vec![(1.0, "a".to_string()), (5.0, "b".to_string()), (9.0, "c".to_string())];
        assert_eq!((line_index(&l, Some(0.5)), line_index(&l, Some(5.0)), line_index(&l, Some(99.0))), (-1, 1, 2));
        assert_eq!(next_change(&l, Some(6.0)), Some(3.0));
        assert_eq!(next_change(&l, Some(10.0)), None);
        assert!(close("Hola Mundo!", "hola mundo") && !close("a", "b"));
        let mut img = image::RgbImage::new(8, 8);
        for p in img.pixels_mut() {
            *p = image::Rgb([200, 40, 40]);
        }
        let mut png = std::io::Cursor::new(vec![]);
        image::DynamicImage::ImageRgb8(img).write_to(&mut png, image::ImageFormat::Png).unwrap();
        let pal = palette_of(png.get_ref()).unwrap();
        assert!(pal[0].starts_with('#') && pal[0].len() == 7);
    }
}
