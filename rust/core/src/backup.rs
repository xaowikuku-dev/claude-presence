//! Copia de seguridad (.zip), igual que core/backup.py. Sin PyO3.
use serde_json::Value;
use std::io::{Read, Write};

const FILES: [&str; 5] = ["config.json", "games_stats.json", "music_stats.json", "streak.json", "badges.json"];
const MANIFEST: &str = "backup.json";
const FORMAT: i64 = 1;
const MAX_FILE: u64 = 30 * 1024 * 1024;
const KEEP_LOCAL: [&str; 2] = ["anonId", "pendingMinutes"];

fn parse(raw: &[u8]) -> Option<Value> {
    let raw = raw.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(raw);
    serde_json::from_str(std::str::from_utf8(raw).ok()?).ok()
}

pub fn read_zip(src: &str) -> Result<Vec<(String, Vec<u8>)>, &'static str> {
        let f = std::fs::File::open(src).map_err(|_| "notzip")?;
        let mut z = zip::ZipArchive::new(f).map_err(|_| "notzip")?;
        let rd = |z: &mut zip::ZipArchive<std::fs::File>, n: &str| -> Option<(u64, Vec<u8>)> {
            let mut e = z.by_name(n).ok()?;
            if e.is_dir() {
                return None;
            }
            let size = e.size();
            if size > MAX_FILE {
                return Some((size, vec![]));
            }
            let mut b = vec![];
            e.read_to_end(&mut b).ok()?;
            Some((size, b))
        };
        let (_, m) = rd(&mut z, MANIFEST).ok_or("notbackup")?;
        let man = parse(&m).ok_or("notbackup")?;
        let o = man.as_object().ok_or("notbackup")?;
        let fmt = o.get("format").map(|v| v.as_i64().or_else(|| v.as_str().and_then(|s| s.trim().parse().ok())).unwrap_or(0)).unwrap_or(0);
        if o.get("app").and_then(|v| v.as_str()) != Some("FreePresence") || fmt > FORMAT {
            return Err("notbackup");
        }
        let mut out = vec![];
        for n in FILES {
            let Some((size, raw)) = rd(&mut z, n) else { continue };
            if size > MAX_FILE {
                return Err("toobig");
            }
            let mut data = parse(&raw).ok_or("corrupt")?;
            let Some(obj) = data.as_object_mut() else { return Err("corrupt") };
            let mut raw = raw;
            if n == "config.json" {
                for k in KEEP_LOCAL {
                    obj.shift_remove(k);
                }
                raw = serde_json::to_vec_pretty(&data).map_err(|_| "corrupt")?;
            }
            out.push((n.to_string(), raw));
        }
        if out.is_empty() {
            return Err("notbackup");
        }
        Ok(out)
}

/// Escribe el .zip en dest (con .tmp y reemplazo). Devuelve los nombres guardados; error de E/S -> excepción (Python reintenta con su código).
pub fn export_zip(data_dir: &str, dest: &str, version: &str, now: i64) -> std::io::Result<Vec<String>> {
    {
        let dir = std::path::Path::new(data_dir);
        let names: Vec<String> = FILES.iter().filter(|n| dir.join(n).is_file()).map(|n| n.to_string()).collect();
        if names.is_empty() {
            return Ok(vec![]);
        }
        let tmp = format!("{}.tmp", dest);
        {
            let mut z = zip::ZipWriter::new(std::fs::File::create(&tmp)?);
            let opt = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
            let q = |s: &str| serde_json::to_string(s).unwrap();
            let list: Vec<String> = names.iter().map(|n| q(n)).collect();
            let man = format!("{{\"app\": \"FreePresence\", \"format\": {}, \"version\": {}, \"created\": {}, \"files\": [{}]}}", FORMAT, q(version), now, list.join(", "));
            z.start_file(MANIFEST, opt)?;
            z.write_all(man.as_bytes())?;
            for n in &names {
                z.start_file(n.as_str(), opt)?;
                z.write_all(&std::fs::read(dir.join(n))?)?;
            }
            z.finish()?;
        }
        std::fs::rename(&tmp, &dest)?;
        Ok(names)
    }
}

/// Escribe los archivos ya validados. Antes guarda lo que había en backups/antes-de-importar-<fecha>/.
pub fn apply_import(data_dir: &str, files: &[(String, Vec<u8>)]) -> std::io::Result<Vec<String>> {
    let dir = std::path::Path::new(data_dir);
    let old = dir.join("backups").join(format!("antes-de-importar-{}", chrono::Local::now().format("%Y%m%d-%H%M%S")));
    let mut done = vec![];
    for (n, raw) in files {
        let cur = dir.join(n);
        if cur.is_file() {
            std::fs::create_dir_all(&old)?;
            std::fs::copy(&cur, old.join(n))?;
        }
        let tmp = cur.with_extension("tmp");
        std::fs::write(&tmp, raw)?;
        std::fs::rename(&tmp, &cur)?;
        done.push(n.clone());
    }
    Ok(done)
}
