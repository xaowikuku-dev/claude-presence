//! Descargas en segundo plano: iconos de juegos y fotos de artistas (equivale a _download_icon / _download_art de Python).
use serde_json::Value;
use sha1::{Digest, Sha1};
use std::path::Path;

const MAX_ICON: u64 = 600_000;
const MAX_ART: u64 = 300_000;

#[derive(Clone, Debug)]
pub enum Fetch {
    Icon { key: String, url: String },
    Art { key: String, name: String },
}

pub enum Done {
    /// archivo del icono (en la carpeta de iconos)
    Icon { key: String, file: String },
    /// archivo de la foto, o "" si el artista no tiene
    Art { key: String, file: String, url: String },
}

fn h16(key: &str) -> String {
    Sha1::digest(key.as_bytes()).iter().map(|b| format!("{b:02x}")).collect::<String>()[..16].to_string()
}

fn save(dir: &Path, name: &str, data: &[u8]) -> bool {
    let _ = std::fs::create_dir_all(dir);
    let tmp = dir.join(format!("{name}.tmp"));
    std::fs::write(&tmp, data).is_ok() && std::fs::rename(&tmp, dir.join(name)).is_ok()
}

fn enc(s: &str) -> String {
    s.bytes().map(|b| if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) { (b as char).to_string() } else if b == b' ' { "+".into() } else { format!("%{b:02X}") }).collect()
}

/// Bloquea (red): llamar desde un hilo. None = no se pudo; se reintentará más tarde.
pub fn run(f: &Fetch, icons_dir: &Path, art_dir: &Path) -> Option<Done> {
    match f {
        Fetch::Icon { key, url } => {
            let data = crate::net::get_bytes(url, 10, MAX_ICON)?;
            if data.len() as u64 > MAX_ICON {
                return None;
            }
            let ext = if data.starts_with(b"\x89PNG") { "png" } else if data.starts_with(b"RIFF") { "webp" } else if data.starts_with(&[0xff, 0xd8, 0xff]) { "jpg" } else { return None };
            let file = format!("{}.{ext}", h16(key));
            save(icons_dir, &file, &data).then(|| Done::Icon { key: key.clone(), file })
        }
        Fetch::Art { key, name } => {
            let res = crate::net::get_json(&format!("https://api.deezer.com/search/artist?limit=3&q={}", enc(name)), 8)?;
            let items = res["data"].as_array().cloned().unwrap_or_default();
            let exact = items.iter().find(|it| it["name"].as_str().unwrap_or("").trim().to_lowercase() == name.to_lowercase());
            let url = match exact {
                Some(it) => it["picture_medium"].as_str().unwrap_or("").to_string(),
                None if name.chars().count() > 3 => items.first().and_then(|it: &Value| it["picture_medium"].as_str()).unwrap_or("").to_string(),
                None => String::new(),
            };
            if !url.starts_with("https://") || url.contains("/images/artist//") {
                return Some(Done::Art { key: key.clone(), file: String::new(), url: String::new() });
            }
            let data = crate::net::get_bytes(&url, 8, MAX_ART)?;
            if data.len() as u64 > MAX_ART || !data.starts_with(&[0xff, 0xd8, 0xff]) {
                return None;
            }
            let file = format!("{}.jpg", h16(key));
            save(art_dir, &file, &data).then(|| Done::Art { key: key.clone(), file, url })
        }
    }
}
