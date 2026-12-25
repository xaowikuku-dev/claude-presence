//! Actualizaciones desde GitHub (equivale a check_update / release_history / _download_and_install de Python).
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::time::{Duration, Instant};
use ureq::ResponseExt;

pub const REPO: &str = "xaowikuku-dev/claude-presence";
const OLD_REPO: &str = "xaowikuku-dev/freepresence";

fn agent(secs: u64) -> ureq::Agent {
    ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(secs)))
        .tls_config(ureq::tls::TlsConfig::builder().provider(ureq::tls::TlsProvider::NativeTls).root_certs(ureq::tls::RootCerts::PlatformVerifier).build())
        .build()
        .into()
}

fn gh(url: &str, secs: u64) -> Result<Value, String> {
    agent(secs)
        .get(url)
        .header("User-Agent", "FreePresence")
        .header("Accept", "application/vnd.github+json")
        .call()
        .map_err(|e| e.to_string())?
        .body_mut()
        .read_json()
        .map_err(|e| e.to_string())
}

pub fn parse_version(v: &str) -> Vec<u64> {
    let mut out = vec![];
    let mut cur = String::new();
    for c in v.chars().chain(std::iter::once(' ')) {
        if c.is_ascii_digit() {
            cur.push(c);
        } else if !cur.is_empty() {
            out.push(cur.parse().unwrap_or(0));
            cur.clear();
        }
    }
    out.truncate(3);
    if out.is_empty() { vec![0] } else { out }
}

/// Notas de la release: líneas «- » en español y «+ » en inglés.
pub fn split_notes(body: &str) -> (Vec<String>, Vec<String>) {
    let (mut es, mut en) = (vec![], vec![]);
    for line in body.lines() {
        let l = line.trim();
        if let Some(r) = l.strip_prefix("- ").or_else(|| l.strip_prefix("* ")) {
            es.push(r.trim().to_string());
        } else if let Some(r) = l.strip_prefix("+ ") {
            en.push(r.trim().to_string());
        }
    }
    es.truncate(12);
    en.truncate(12);
    (es, en)
}

pub fn check(current: &str) -> Value {
    let data = match gh(&format!("https://api.github.com/repos/{REPO}/releases/latest"), 6) {
        Ok(d) => d,
        Err(e) => return json!({"ok": false, "error": e}),
    };
    let tag = data["tag_name"].as_str().unwrap_or("");
    let asset = data["assets"].as_array().and_then(|a| a.iter().find(|x| {
        let n = x["name"].as_str().unwrap_or("").to_lowercase();
        n.ends_with(".exe") && n.contains("setup")
    }));
    let (es, en) = split_notes(data["body"].as_str().unwrap_or(""));
    let size = asset.and_then(|a| a["size"].as_f64()).unwrap_or(0.0);
    json!({"ok": true, "latest": tag.trim_start_matches(['v', 'V']), "url": data["html_url"], "newer": asset.is_some() && parse_version(tag) > parse_version(current),
           "notes": es, "notesEn": en, "download": asset.and_then(|a| a["browser_download_url"].as_str()).unwrap_or(""), "size": size,
           "sizeMB": (size / 1e5).round() / 10.0, "digest": asset.and_then(|a| a["digest"].as_str()).unwrap_or("")})
}

pub fn history() -> Value {
    let Ok(rels) = gh(&format!("https://api.github.com/repos/{REPO}/releases?per_page=30"), 6) else { return json!({"ok": false, "releases": []}) };
    let mut out: Vec<(Vec<u64>, Value)> = vec![];
    for r in rels.as_array().cloned().unwrap_or_default() {
        if r["draft"].as_bool().unwrap_or(false) || r["prerelease"].as_bool().unwrap_or(false) {
            continue;
        }
        let (es, en) = split_notes(r["body"].as_str().unwrap_or(""));
        let v = r["tag_name"].as_str().unwrap_or("").trim_start_matches(['v', 'V']).to_string();
        let date = r["published_at"].as_str().or_else(|| r["created_at"].as_str()).unwrap_or("");
        out.push((parse_version(&v), json!({"version": v, "date": date, "notes": es, "notesEn": en})));
    }
    out.sort_by(|a, b| b.0.cmp(&a.0));
    json!({"ok": true, "releases": out.into_iter().map(|x| x.1).collect::<Vec<_>>()})
}

/// Solo se instala lo que sale de este repo de GitHub y trae suma de verificación.
pub fn download_ok(info: &Value) -> Result<(), &'static str> {
    let url = info["download"].as_str().unwrap_or("");
    if !(url.starts_with(&format!("https://github.com/{REPO}/releases/download/")) || url.starts_with(&format!("https://github.com/{OLD_REPO}/releases/download/"))) {
        return Err("none");
    }
    let d = info["digest"].as_str().unwrap_or("");
    if d.len() != 71 || !d.starts_with("sha256:") || !d[7..].chars().all(|c| c.is_ascii_hexdigit()) {
        return Err("nodigest");
    }
    Ok(())
}

fn trusted_host(url: &str) -> bool {
    let Some(rest) = url.strip_prefix("https://") else { return false };
    let host = rest.split(['/', '?', ':']).next().unwrap_or("").to_lowercase();
    host == "github.com" || host.ends_with(".githubusercontent.com")
}

/// Descarga el instalador, comprueba tamaño y SHA-256 y devuelve su ruta. `progress(got, total)`.
pub fn download(info: &Value, en: bool, mut progress: impl FnMut(u64, u64)) -> Result<std::path::PathBuf, String> {
    let dest = std::env::temp_dir().join(format!("FreePresence-Setup-{}.exe", info["latest"].as_str().unwrap_or("x")));
    let r = (|| -> Result<(), String> {
        let resp = agent(30).get(info["download"].as_str().unwrap_or("")).header("User-Agent", "FreePresence").call().map_err(|e| e.to_string())?;
        if !trusted_host(&resp.get_uri().to_string()) {
            return Err(if en { "The download came from an untrusted address." } else { "La descarga vino de una dirección no confiable." }.into());
        }
        let size = info["size"].as_u64().unwrap_or(0);
        let total = resp.headers().get("content-length").and_then(|v| v.to_str().ok()).and_then(|v| v.parse().ok()).unwrap_or(size);
        let mut body = resp.into_body();
        let mut rd = body.as_reader();
        let mut f = std::fs::File::create(&dest).map_err(|e| e.to_string())?;
        let (mut h, mut got, mut last) = (Sha256::new(), 0u64, Instant::now());
        let mut buf = vec![0u8; 256 * 1024];
        loop {
            let n = rd.read(&mut buf).map_err(|e| e.to_string())?;
            if n == 0 {
                break;
            }
            f.write_all(&buf[..n]).map_err(|e| e.to_string())?;
            h.update(&buf[..n]);
            got += n as u64;
            if last.elapsed() > Duration::from_millis(150) {
                last = Instant::now();
                progress(got, total);
            }
        }
        progress(got, total);
        if size != 0 && got != size {
            return Err(if en { "The download is incomplete." } else { "La descarga llegó incompleta." }.into());
        }
        let want = info["digest"].as_str().unwrap_or("").trim_start_matches("sha256:").to_lowercase();
        let have: String = h.finalize().iter().map(|b| format!("{b:02x}")).collect();
        if want != have {
            return Err(if en { "The downloaded file doesn't match the published one." } else { "El archivo descargado no coincide con el publicado." }.into());
        }
        Ok(())
    })();
    match r {
        Ok(()) => Ok(dest),
        Err(e) => {
            let _ = std::fs::remove_file(&dest);
            Err(e)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn versiones_y_notas() {
        assert!(parse_version("v2.0.0") > parse_version("1.9.0") && parse_version("1.10.0") > parse_version("1.9.9"));
        let (es, en) = split_notes("x\n- uno\n* dos\n+ one\n");
        assert_eq!((es.len(), en.len()), (2, 1));
        assert!(trusted_host("https://objects.githubusercontent.com/a") && !trusted_host("https://evil.com/github.com") && !trusted_host("http://github.com/x"));
        let ok = json!({"download": "https://github.com/xaowikuku-dev/claude-presence/releases/download/v2/x.exe", "digest": format!("sha256:{}", "a".repeat(64))});
        assert!(download_ok(&ok).is_ok() && download_ok(&json!({"download": "https://x.com/a.exe", "digest": ""})).is_err());
    }
}
