//! Descargas con ureq y el TLS de Windows (JSON y bytes).
use serde_json::Value;
use std::time::Duration;

fn agent(secs: u64) -> ureq::Agent {
    ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(secs)))
        .tls_config(ureq::tls::TlsConfig::builder().provider(ureq::tls::TlsProvider::NativeTls).root_certs(ureq::tls::RootCerts::PlatformVerifier).build())
        .build()
        .into()
}

pub fn get_json(url: &str, secs: u64) -> Option<Value> {
    agent(secs).get(url).header("User-Agent", "FreePresence").call().ok()?.body_mut().read_json().ok()
}

/// Hasta `max` bytes (más uno, para saber si se pasó).
pub fn get_bytes(url: &str, secs: u64, max: u64) -> Option<Vec<u8>> {
    let mut r = agent(secs).get(url).header("User-Agent", "FreePresence").call().ok()?;
    r.body_mut().with_config().limit(max + 1).read_to_vec().ok()
}
