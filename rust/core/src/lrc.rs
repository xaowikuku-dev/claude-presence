//! Letras .lrc (igual que core/lyrics.py::parse_lrc). Sin PyO3.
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

pub fn parse_lrc(text: &str) -> Vec<(f64, String)> {
    let mut out: Vec<(f64, String)> = vec![];
    for raw in py_splitlines(text) {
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
}
