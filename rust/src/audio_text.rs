//! Letras (.lrc) y volumen de los .wav de aviso. Mismo resultado que core/lyrics.py::parse_lrc y core/sounds.py::scaled_wav.
use pyo3::exceptions::PyValueError;
use pyo3::prelude::*;
use pyo3::types::PyBytes;
use regex::Regex;
use std::sync::OnceLock;

fn tag() -> &'static Regex {
    static R: OnceLock<Regex> = OnceLock::new();
    R.get_or_init(|| Regex::new(r"\[([0-9]{1,3}):([0-9]{1,2})(?:[.:]([0-9]{1,3}))?\]").unwrap())
}

fn is_break(c: char) -> bool {
    matches!(c, '\n' | '\r' | '\x0b' | '\x0c' | '\x1c' | '\x1d' | '\x1e' | '\u{85}' | '\u{2028}' | '\u{2029}')
}

fn py_splitlines(t: &str) -> Vec<&str> {
    let mut out = vec![];
    let b: Vec<(usize, char)> = t.char_indices().collect();
    let (mut start, mut i) = (0, 0);
    while i < b.len() {
        let (pos, c) = b[i];
        if is_break(c) {
            out.push(&t[start..pos]);
            if c == '\r' && i + 1 < b.len() && b[i + 1].1 == '\n' {
                i += 1;
            }
            start = if i + 1 < b.len() { b[i + 1].0 } else { t.len() };
        }
        i += 1;
    }
    if start < t.len() {
        out.push(&t[start..]);
    }
    out
}

#[pyfunction]
pub fn parse_lrc(py: Python<'_>, text: &str) -> Vec<(f64, String)> {
    let text = text.to_owned();
    py.detach(move || {
        let mut out: Vec<(f64, String)> = vec![];
        for raw in py_splitlines(&text) {
            let tags: Vec<_> = tag().captures_iter(raw).collect();
            let Some(last) = tags.last() else { continue };
            let line = raw[last.get(0).unwrap().end()..].trim().to_string();
            for m in &tags {
                let frac = m.get(3).map(|x| x.as_str()).unwrap_or("0");
                let t = m[1].parse::<f64>().unwrap() * 60.0 + m[2].parse::<f64>().unwrap()
                    + frac.parse::<f64>().unwrap() / 10f64.powi(frac.len() as i32);
                let t: f64 = format!("{:.2}", t).parse().unwrap();
                out.push((t, line.clone()));
            }
        }
        out.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
        out
    })
}

/// .wav PCM de 16 bits con el volumen (0-100) aplicado; devuelve un .wav de cabecera estándar de 44 bytes.
#[pyfunction]
pub fn scaled_wav<'py>(py: Python<'py>, path: &str, volume: i64) -> PyResult<Bound<'py, PyBytes>> {
    let d = std::fs::read(path).map_err(|e| PyValueError::new_err(e.to_string()))?;
    let bad = || PyValueError::new_err("wav no soportado");
    if d.len() < 12 || &d[0..4] != b"RIFF" || &d[8..12] != b"WAVE" {
        return Err(bad());
    }
    let (mut i, mut fmt, mut data) = (12usize, None, None);
    while i + 8 <= d.len() {
        let sz = u32::from_le_bytes(d[i + 4..i + 8].try_into().unwrap()) as usize;
        let end = (i + 8 + sz).min(d.len());
        match &d[i..i + 4] {
            b"fmt " => fmt = Some(&d[i + 8..end]),
            b"data" => data = Some(&d[i + 8..end]),
            _ => {}
        }
        i = i + 8 + sz + (sz & 1);
    }
    let (f, pcm) = (fmt.ok_or_else(bad)?, data.ok_or_else(bad)?);
    if f.len() < 16 || u16::from_le_bytes([f[0], f[1]]) != 1 || u16::from_le_bytes([f[14], f[15]]) != 16 {
        return Err(bad());
    }
    let k = volume.clamp(0, 100) as f64 / 100.0;
    let n = pcm.len() / 2 * 2;
    let mut out = Vec::with_capacity(44 + n);
    out.extend_from_slice(b"RIFF");
    out.extend_from_slice(&((36 + n) as u32).to_le_bytes());
    out.extend_from_slice(b"WAVEfmt ");
    out.extend_from_slice(&16u32.to_le_bytes());
    out.extend_from_slice(&f[0..16]);
    out.extend_from_slice(b"data");
    out.extend_from_slice(&(n as u32).to_le_bytes());
    for c in pcm[..n].chunks_exact(2) {
        let v = i16::from_le_bytes([c[0], c[1]]) as f64;
        out.extend_from_slice(&((v * k) as i64 as i16).to_le_bytes());
    }
    Ok(PyBytes::new(py, &out))
}
