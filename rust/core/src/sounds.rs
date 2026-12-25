//! Cuándo suena cada aviso (equivale a Notifier.check de core/sounds.py). Reproducir el .wav lo hace la app.
use crate::config::Config;
use serde_json::json;

pub const UNLOCK_DAYS: [i64; 11] = [1, 3, 7, 14, 21, 30, 45, 60, 100, 200, 365];
pub const PACKS: [&str; 4] = ["bell", "soft", "retro", "crystal"];
const ONLINE: [&str; 3] = ["active", "nothing", "dnd"];

#[derive(Default)]
pub struct Notifier {
    code: Option<String>,
    enabled: Option<bool>,
    cur: Option<i64>,
}

impl Notifier {
    /// Compara con la revisión anterior y devuelve los eventos que deben sonar (ya filtrados por la config «sounds»).
    pub fn check(&mut self, cfg: &mut Config, code: &str, enabled: bool, current: i64, best: i64) -> Vec<&'static str> {
        let mut out: Vec<&'static str> = vec![];
        if let Some(e) = self.enabled {
            if e != enabled {
                out.push(if enabled { "on" } else { "off" });
            }
        }
        if enabled {
            if let Some(old) = &self.code {
                if old != code {
                    if code == "discord_off" && ONLINE.contains(&old.as_str()) {
                        out.push("disconnect");
                    } else if old == "discord_off" && ONLINE.contains(&code) {
                        out.push("connect");
                    }
                }
            }
        }
        let days = current.max(best);
        let heard = cfg.get("soundsDay").and_then(|v| v.as_i64()).unwrap_or(0);
        if heard == 0 && days != 0 {
            cfg.update(&json!({"soundsDay": days}));
        } else if days > heard {
            if UNLOCK_DAYS.iter().any(|d| heard < *d && *d <= days) {
                out.push("unlock");
            }
            cfg.update(&json!({"soundsDay": days}));
        }
        if let Some(c) = self.cur {
            if current > c && !out.contains(&"unlock") {
                out.push("streak");
            }
        }
        self.code = Some(code.to_string());
        self.enabled = Some(enabled);
        self.cur = Some(current);
        if cfg.get("sounds").and_then(|v| v.as_bool()).unwrap_or(false) { out } else { vec![] }
    }

    /// Versión nueva: suena una sola vez por versión.
    pub fn update_available(&self, cfg: &mut Config, version: &str) -> bool {
        if version.is_empty() || cfg.get("soundsUpdate").and_then(|v| v.as_str()) == Some(version) {
            return false;
        }
        cfg.update(&json!({"soundsUpdate": version}));
        cfg.get("sounds").and_then(|v| v.as_bool()).unwrap_or(false)
    }
}

/// Ruta del .wav de un evento según el estilo elegido.
pub fn wav_path(dir: &std::path::Path, cfg: &Config, ev: &str) -> std::path::PathBuf {
    let pack = cfg.get("soundPack").and_then(|v| v.as_str()).filter(|p| PACKS.contains(p)).unwrap_or("bell");
    dir.join(pack).join(format!("{ev}.wav"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn eventos_de_conexion_y_racha() {
        let mut cfg = Config::new(Some(&format!("{}/fp_snd_{}.json", std::env::temp_dir().display(), std::process::id())));
        cfg.update(&json!({"sounds": true, "soundsDay": 0}));
        let mut n = Notifier::default();
        assert!(n.check(&mut cfg, "active", true, 2, 2).is_empty());           // primera vez: no suena por lo que ya tenías
        assert_eq!(n.check(&mut cfg, "discord_off", true, 2, 2), vec!["disconnect"]);
        assert_eq!(n.check(&mut cfg, "active", true, 2, 2), vec!["connect"]);
        assert_eq!(n.check(&mut cfg, "active", true, 3, 3), vec!["unlock"]);   // día 3 desbloquea algo
        assert_eq!(n.check(&mut cfg, "active", true, 4, 4), vec!["streak"]);
        assert_eq!(n.check(&mut cfg, "active", false, 4, 4), vec!["off"]);
    }
}
