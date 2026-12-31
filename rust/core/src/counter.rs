//! Contador online «Minutos Totales Globales» (igual que core/counter.py). El bucle (cada 60 s) lo lleva el servicio.
use crate::config::Config;
use serde_json::{json, Value};
use std::time::{Duration, Instant};

pub const DEFAULT_URL: &str = "https://claude-presence-contador.willig.workers.dev";
const MAX_PENDING: i64 = 1440;
const RANK_TIMEOUT_SECS: u64 = 20;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Counts {
    pub minutes: i64,
    pub hours: i64,
    pub people: i64,
    /// minutos de esta instalación guardados en el servidor (-1 = no lo dijo)
    pub mine: i64,
}

pub struct Counter {
    pub url: String,
    version: String,
    last: Option<(Counts, Instant)>,
    agent: ureq::Agent,
}

impl Counter {
    pub fn new(version: &str, url: Option<&str>) -> Self {
        let url = url.map(|u| u.to_string()).or_else(|| std::env::var("CLAUDEPRESENCE_COUNTER").ok().filter(|u| !u.is_empty())).unwrap_or(DEFAULT_URL.into());
        let cfg = ureq::Agent::config_builder()
            .timeout_global(Some(Duration::from_secs(6)))
            .tls_config(ureq::tls::TlsConfig::builder().provider(ureq::tls::TlsProvider::NativeTls).root_certs(ureq::tls::RootCerts::PlatformVerifier).build())
            .build();
        Counter { url: url.trim_end_matches('/').to_string(), version: version.to_string(), last: None, agent: cfg.into() }
    }

    pub fn enabled(&self, cfg: &Config) -> bool {
        !self.url.is_empty() && cfg.get("onlineCounter").map(|v| v.as_bool().unwrap_or(false)).unwrap_or(false)
    }

    pub fn anon_id(&self, cfg: &mut Config) -> String {
        if let Some(a) = cfg.get("anonId").and_then(|v| v.as_str()).filter(|s| !s.is_empty()) {
            return a.to_string();
        }
        let id = uuid::Uuid::new_v4().to_string();
        cfg.update(&json!({"anonId": id}));
        id
    }

    fn pending(cfg: &Config) -> i64 {
        cfg.get("pendingMinutes").and_then(|v| v.as_i64()).unwrap_or(0)
    }

    /// Suma 1 minuto pendiente (la app mostró algo en Discord este minuto).
    pub fn add_minute(&self, cfg: &mut Config) {
        if self.enabled(cfg) {
            let n = (Self::pending(cfg) + 1).min(MAX_PENDING);
            let mine = cfg.get("myMinutes").and_then(|v| v.as_i64()).unwrap_or(0) + 1;
            cfg.update(&json!({"pendingMinutes": n, "myMinutes": mine}));
        }
    }

    fn call(&self, path: &str, body: Option<Value>) -> Option<Counts> {
        let url = format!("{}{}", self.url, path);
        let ua = format!("FreePresence/{}", self.version);
        let mut resp = match body {
            Some(b) => self.agent.post(&url).header("User-Agent", &ua).send_json(b).ok()?,
            None => self.agent.get(&url).header("User-Agent", &ua).call().ok()?,
        };
        let v: Value = resp.body_mut().read_json().ok()?;
        v.get("minutes")?.as_i64()?;
        let g = |k: &str| v.get(k).and_then(|x| x.as_i64()).unwrap_or(0).max(0);
        Some(Counts { minutes: g("minutes"), hours: g("hours"), people: g("people"), mine: v.get("mine").and_then(|x| x.as_i64()).unwrap_or(-1) })
    }

    /// Top Global: llamada JSON al worker (GET si no hay cuerpo). None = sin conexión o error.
    pub fn rank_call(&self, path: &str, body: Option<Value>) -> Option<Value> {
        let url = format!("{}{}", self.url, path);
        let ua = format!("FreePresence/{}", self.version);
        // el ranking espera más que el contador; quien llama no debe tener tomado el servicio mientras tanto
        let wait = Some(Duration::from_secs(RANK_TIMEOUT_SECS));
        let mut resp = match body {
            Some(b) => self.agent.post(&url).config().timeout_global(wait).build().header("User-Agent", &ua).send_json(b).ok()?,
            None => self.agent.get(&url).config().timeout_global(wait).build().header("User-Agent", &ua).call().ok()?,
        };
        resp.body_mut().read_json().ok()
    }

    /// Sube una imagen (bytes) al servidor para el presence. Devuelve la respuesta JSON del servidor, incluso con error (ok:false).
    pub fn upload_image(&self, id: &str, bytes: &[u8]) -> Option<Value> {
        let url = format!("{}/uimg/upload", self.url);
        let ua = format!("FreePresence/{}", self.version);
        let wait = Some(Duration::from_secs(40));   // el filtro de imágenes puede tardar unos segundos
        let mut resp = self.agent.post(&url).config().timeout_global(wait).http_status_as_error(false).build()
            .header("User-Agent", &ua).header("x-fp-id", id).header("Content-Type", "application/octet-stream").send(bytes).ok()?;
        resp.body_mut().read_json().ok()
    }

    pub fn nonce() -> String {
        uuid::Uuid::new_v4().simple().to_string()
    }

    /// Código de 6 cifras para vincular Discord: lo muestra la app y se escribe en la web (el servidor lo calcula igual). Evita que otro te vincule con su enlace.
    pub fn login_code(nonce: &str) -> String {
        let tail: String = nonce.chars().rev().take(8).collect::<Vec<_>>().into_iter().rev().collect();
        format!("{:06}", u32::from_str_radix(&tail, 16).unwrap_or(0) % 1_000_000)
    }

    /// Registra esta instalación en el contador (hace falta antes de unirse al ranking).
    pub fn ensure_registered(&mut self, cfg: &mut Config) {
        cfg.update(&json!({"onlineCounter": true}));
        let id = self.anon_id(cfg);
        let _ = self.call("/hours", Some(json!({"id": id, "v": self.version, "m": 1})));
    }

    /// «Tus minutos» = lo que el servidor tiene de esta instalación + lo que aún no se ha enviado.
    fn sync_mine(cfg: &mut Config, c: &Counts, pending: i64) {
        if c.mine >= 0 {
            cfg.update(&json!({"myMinutes": c.mine + pending}));
        }
    }

    /// Envía los minutos pendientes; devuelve los contadores o None.
    pub fn flush(&mut self, cfg: &mut Config) -> Option<Counts> {
        if !self.enabled(cfg) {
            return None;
        }
        let pending = Self::pending(cfg);
        if pending <= 0 {
            return None;
        }
        let id = self.anon_id(cfg);
        let body = json!({"id": id, "v": self.version, "m": pending});   // la racha del Top Global la calcula el servidor
        let res = self.call("/hours", Some(body))?;
        let rest = (Self::pending(cfg) - pending).max(0);
        cfg.update(&json!({"pendingMinutes": rest}));
        Self::sync_mine(cfg, &res, rest);
        self.last = Some((res, Instant::now()));
        Some(res)
    }

    /// Para la interfaz: None = apagado; Some(None) = sin conexión; Some(Some(c)) = datos.
    pub fn get(&mut self, cfg: &mut Config, max_age: u64) -> Option<Option<Counts>> {
        if !self.enabled(cfg) {
            return None;
        }
        if self.last.map(|(_, t)| t.elapsed().as_secs() > max_age).unwrap_or(true) {
            let path = format!("/count?id={}", self.anon_id(cfg));
            if let Some(r) = self.flush(cfg).or_else(|| self.call(&path, None)) {
                Self::sync_mine(cfg, &r, Self::pending(cfg));
                self.last = Some((r, Instant::now()));
            }
        }
        Some(self.last.map(|(c, _)| c))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn codigo_de_vinculacion_de_6_cifras() {
        assert_eq!(Counter::login_code(&format!("{}00000064", "a".repeat(24))), "000100");
        assert_eq!(Counter::login_code(&Counter::nonce()).len(), 6);
    }

    #[test]
    fn apagado_no_envia_y_sin_internet_guarda_pendientes() {
        let dir = std::env::temp_dir().join(format!("fp_counter_{}", std::process::id()));
        let p = dir.join("config.json");
        let mut cfg = Config::new(p.to_str());
        cfg.update(&json!({"onlineCounter": false}));
        let mut c = Counter::new("0.0.0", Some("http://127.0.0.1:9"));
        c.add_minute(&mut cfg);
        assert_eq!(cfg.get("pendingMinutes").unwrap(), 0);
        assert!(c.get(&mut cfg, 30).is_none());
        cfg.update(&json!({"onlineCounter": true}));
        c.add_minute(&mut cfg);
        c.add_minute(&mut cfg);
        assert!(c.flush(&mut cfg).is_none());
        assert_eq!(cfg.get("pendingMinutes").unwrap(), 2);
        assert_eq!(c.get(&mut cfg, 30), Some(None));
        assert!(!cfg.get("anonId").unwrap().as_str().unwrap().is_empty());
        let _ = std::fs::remove_dir_all(dir);
    }
}
