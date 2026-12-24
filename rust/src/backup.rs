//! Copia de seguridad (.zip). Mismo resultado que core/backup.py::read_zip y export_zip.
use pyo3::prelude::*;
use pyo3::types::{PyBytes, PyDict};
use serde_json::Value;
use std::io::{Read, Write};

const FILES: [&str; 4] = ["config.json", "games_stats.json", "music_stats.json", "streak.json"];
const MANIFEST: &str = "backup.json";
const FORMAT: i64 = 1;
const MAX_FILE: u64 = 30 * 1024 * 1024;
const KEEP_LOCAL: [&str; 2] = ["anonId", "pendingMinutes"];

fn fail<'py>(py: Python<'py>, err: &str) -> PyResult<Bound<'py, PyDict>> {
    let d = PyDict::new(py);
    d.set_item("ok", false)?;
    d.set_item("error", err)?;
    Ok(d)
}

fn parse(raw: &[u8]) -> Option<Value> {
    let raw = raw.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(raw);
    serde_json::from_str(std::str::from_utf8(raw).ok()?).ok()
}

#[pyfunction]
pub fn backup_read_zip<'py>(py: Python<'py>, src: String) -> PyResult<Bound<'py, PyDict>> {
    let res: Result<Vec<(String, Vec<u8>)>, &'static str> = py.detach(|| {
        let f = std::fs::File::open(&src).map_err(|_| "notzip")?;
        let mut z = zip::ZipArchive::new(f).map_err(|_| "notzip")?;
        let mut rd = |z: &mut zip::ZipArchive<std::fs::File>, n: &str| -> Option<(u64, Vec<u8>)> {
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
    });
    match res {
        Err(e) => fail(py, e),
        Ok(files) => {
            let d = PyDict::new(py);
            let f = PyDict::new(py);
            for (n, b) in files {
                f.set_item(n, PyBytes::new(py, &b))?;
            }
            d.set_item("ok", true)?;
            d.set_item("files", f)?;
            Ok(d)
        }
    }
}

/// Escribe el .zip en dest (con .tmp y reemplazo). Devuelve los nombres guardados; error de E/S -> excepción (Python reintenta con su código).
#[pyfunction]
pub fn backup_export_zip(py: Python<'_>, data_dir: String, dest: String, version: String, now: i64) -> PyResult<Vec<String>> {
    py.detach(|| -> std::io::Result<Vec<String>> {
        let dir = std::path::Path::new(&data_dir);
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
            let man = format!("{{\"app\": \"FreePresence\", \"format\": {}, \"version\": {}, \"created\": {}, \"files\": [{}]}}", FORMAT, q(&version), now, list.join(", "));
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
    })
    .map_err(|e| pyo3::exceptions::PyOSError::new_err(e.to_string()))
}
