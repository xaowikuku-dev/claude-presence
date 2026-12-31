//! Configuración (igual que core/config.py): config.json con migraciones y valores validados.
//! Los valores por defecto están en defaults.json (generado desde core/config.py::DEFAULTS).
use regex::Regex;
use serde_json::{Map, Value};
use std::path::PathBuf;
use std::sync::OnceLock;

pub const APP_DIR_NAME: &str = "Claude Presence";
pub const DEFAULT_CLIENT_ID: &str = "1576699801616121926";
/// Imagen grande de fábrica: el mando gris. El logo azul (freepresence.png) ahora se elige a mano en «De FreePresence».
pub const DEFAULT_LARGE_IMAGE: &str = "https://claude-presence.willig.workers.dev/img/sin_actividad.png";
const OLD_DEFAULT_LARGE_IMAGE: &str = "https://claude-presence.willig.workers.dev/img/freepresence.png";
pub const CONFIG_VERSION: i64 = 5;

fn defaults() -> &'static Map<String, Value> {
    static D: OnceLock<Map<String, Value>> = OnceLock::new();
    D.get_or_init(|| serde_json::from_str(include_str!("defaults.json")).unwrap())
}

const LANG_ES: [(&str, &str); 5] = [("statusWorking", "Trabajando"), ("statusIdle", "En espera"), ("statusOpen", "Abierto"), ("buttonLabel", "Descargar FreePresence"), ("ownDetails", "Pasando el rato")];
const LANG_EN: [(&str, &str); 5] = [("statusWorking", "Working"), ("statusIdle", "Idle"), ("statusOpen", "Open"), ("buttonLabel", "Get FreePresence"), ("ownDetails", "Hanging out")];
const OLD_BUTTON_LABELS: [(&str, &str); 4] = [("Descargar Claude Presence", "Descargar FreePresence"), ("Get Claude Presence", "Get FreePresence"), ("Descargar Presence", "Descargar FreePresence"), ("Get Presence", "Get FreePresence")];
const OLD_BUTTON_URLS: [&str; 1] = ["https://github.com/xaowikuku-dev/claude-presence"];
const MERGED: [&str; 3] = ["ui", "musicApps", "hiddenLayers"];

fn enums(key: &str) -> Option<&'static [&'static str]> {
    Some(match key {
        "gameRange" => &["today", "3d", "week", "month", "year", "total"],
        "musicRange" => &["week", "month", "year", "total"],
        "usageRange" => &["today", "week", "month", "year", "total"],
        "flameColor" => &["classic", "amber", "blue", "green", "purple", "pink", "gold", "cosmic", "galaxy"],
        "flameEffect" => &["sparks", "halo", "aura", "embers", "glow"],
        "soundPack" => &["bell", "soft", "retro", "crystal"],
        "achSound" => &["off", "bell", "soft", "retro", "crystal"],
        "cardBg" => &["normal", "embers", "night", "fireflies", "nebula", "petals", "golddust", "aurora", "galaxy"],
        _ => return None,
    })
}

fn limits(key: &str) -> Option<(i64, i64)> {
    Some(match key {
        "soundVolume" => (0, 100),
        "updateSeconds" => (2, 120),
        "livenessSeconds" => (1, 60),
        "idleSeconds" => (5, 900),
        _ => return None,
    })
}

pub fn data_dir() -> PathBuf {
    if let Ok(o) = std::env::var("CLAUDEPRESENCE_DATA") {
        if !o.is_empty() {
            return PathBuf::from(o);
        }
    }
    let base = std::env::var("APPDATA").unwrap_or_else(|_| format!("{}/.config", std::env::var("USERPROFILE").unwrap_or_default()));
    PathBuf::from(base).join(APP_DIR_NAME)
}

fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().map(|f| f != 0.0).unwrap_or(true),
        Value::String(s) => !s.is_empty(),
        Value::Array(a) => !a.is_empty(),
        Value::Object(o) => !o.is_empty(),
    }
}

fn pystr(v: &Value) -> String {
    match v {
        Value::Null => String::new(),
        Value::String(s) => s.clone(),
        Value::Bool(b) => if *b { "True".into() } else { "False".into() },
        o => o.to_string(),
    }
}

fn pyint(v: &Value) -> Option<i64> {
    match v {
        Value::Bool(b) => Some(*b as i64),
        Value::Number(n) => n.as_i64().or_else(|| n.as_f64().filter(|f| f.is_finite()).map(|f| f as i64)),
        Value::String(s) => s.trim().parse().ok(),
        _ => None,
    }
}

fn hhmm(s: &str) -> bool {
    static R: OnceLock<Regex> = OnceLock::new();
    R.get_or_init(|| Regex::new(r"^([01][0-9]|2[0-3]):[0-5][0-9]$").unwrap()).is_match(s)
}

fn coerce(key: &str, value: &Value) -> Value {
    let default = &defaults()[key];
    if default.is_boolean() {
        return Value::Bool(truthy(value));
    }
    if default.is_i64() || default.is_u64() {
        let Some(mut v) = pyint(value) else { return default.clone() };
        if let Some((lo, hi)) = limits(key) {
            v = v.clamp(lo, hi);
        }
        return Value::from(v);
    }
    if key == "gamePrivacy" {
        let mut out = Map::new();
        if let Some(o) = value.as_object() {
            for (k, v) in o {
                let k = k.trim().to_lowercase();
                if !k.is_empty() && matches!(v.as_str(), Some("anon") | Some("hide")) {
                    out.insert(k.chars().take(100).collect(), v.clone());
                }
            }
        }
        return Value::Object(out);
    }
    if default.is_string() {
        let v = pystr(value);
        if (key == "dndFrom" || key == "dndTo") && !hhmm(&v) {
            return default.clone();
        }
        if let Some(e) = enums(key) {
            if !e.contains(&v.as_str()) {
                return default.clone();
            }
        }
        return Value::String(v);
    }
    if key == "tipsSeen" {
        return match value.as_array() {
            Some(a) => Value::Array(a.iter().take(60).map(|x| Value::String(pystr(x).chars().take(40).collect())).collect()),
            None => Value::Array(vec![]),
        };
    }
    if default.is_object() {
        return if value.is_object() { value.clone() } else { default.clone() };
    }
    value.clone()
}

fn merge(base: &Value, over: &Value) -> Value {
    let mut m = base.as_object().cloned().unwrap_or_default();
    if let Some(o) = over.as_object() {
        for (k, v) in o {
            m.insert(k.clone(), v.clone());
        }
    }
    Value::Object(m)
}

pub struct Config {
    pub path: PathBuf,
    data: Map<String, Value>,
}

impl Config {
    pub fn new(path: Option<&str>) -> Self {
        let mut c = Config { path: path.map(PathBuf::from).unwrap_or_else(|| data_dir().join("config.json")), data: defaults().clone() };
        c.load();
        c
    }

    pub fn load(&mut self) {
        let Ok(b) = std::fs::read(&self.path) else { return };
        let b = b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b);
        let Ok(Value::Object(mut raw)) = serde_json::from_slice::<Value>(b) else { return };
        let s = |raw: &Map<String, Value>, k: &str| raw.get(k).filter(|v| truthy(v)).map(pystr).unwrap_or_default();
        if !raw.contains_key("showButton") {
            if s(&raw, "buttonLabel").trim().is_empty() {
                raw.remove("buttonLabel");
            }
            if s(&raw, "buttonUrl").trim().is_empty() {
                raw.remove("buttonUrl");
            }
        }
        if let Some(new) = raw.get("buttonLabel").and_then(|v| v.as_str()).and_then(|l| OLD_BUTTON_LABELS.iter().find(|o| o.0 == l)).map(|o| o.1) {
            raw.insert("buttonLabel".into(), Value::String(new.into()));
        }
        if raw.get("buttonUrl").and_then(|v| v.as_str()).map(|u| OLD_BUTTON_URLS.contains(&u)).unwrap_or(false) {
            raw.remove("buttonUrl");
        }
        let ver = raw.get("configVersion").filter(|v| truthy(v)).and_then(pyint).unwrap_or(1);
        if ver < 2 && matches!(s(&raw, "largeImage").trim(), "" | "claude") {
            raw.insert("largeImage".into(), Value::String(DEFAULT_LARGE_IMAGE.into()));
        }
        if raw.get("largeText").and_then(|v| v.as_str()) == Some("Claude Presence") {
            raw.insert("largeText".into(), Value::String("FreePresence".into()));
        }
        if !raw.contains_key("ownDetails") && raw.get("hideWhenNothing") == Some(&Value::Bool(false)) {
            let (d0, s0) = (s(&raw, "details"), s(&raw, "state"));
            let (dd, ds) = (pystr(&defaults()["details"]), pystr(&defaults()["state"]));
            if (d0.clone(), s0.clone()) != (dd, ds) && (!d0.trim().is_empty() || !s0.trim().is_empty()) {
                raw.insert("ownDetails".into(), Value::String(d0));
                raw.insert("ownState".into(), Value::String(s0));
            }
        }
        // una sola vez: quien tenía el logo azul solo por ser el valor de fábrica pasa al mando; si luego lo elige, se respeta
        if ver < 4 && s(&raw, "largeImage").trim() == OLD_DEFAULT_LARGE_IMAGE {
            raw.insert("largeImage".into(), Value::String(DEFAULT_LARGE_IMAGE.into()));
        }
        // una sola vez (2.0.12): «Ocultar si no hay nada que mostrar» se activa en todos; después cada quien lo cambia si quiere
        if ver < 5 {
            raw.insert("hideWhenNothing".into(), Value::Bool(true));
        }
        if ver < 3 {
            raw.insert("startMinimized".into(), Value::Bool(false));
        }
        for (k, v) in &raw {
            if defaults().contains_key(k) {
                let mut c = coerce(k, v);
                if MERGED.contains(&k.as_str()) {
                    c = merge(&defaults()[k], &c);
                }
                self.data.insert(k.clone(), c);
            }
        }
        self.data.insert("freeMode".into(), Value::Bool(true));
        self.data.insert("configVersion".into(), Value::from(CONFIG_VERSION));
        if ver < CONFIG_VERSION {
            self.save();
        }
    }

    pub fn reload(&mut self) {
        self.data = defaults().clone();
        self.load();
    }

    pub fn save(&self) {
        if let Some(d) = self.path.parent() {
            let _ = std::fs::create_dir_all(d);
        }
        let tmp = self.path.with_extension("tmp");
        if let Ok(t) = serde_json::to_string_pretty(&self.data) {
            if std::fs::write(&tmp, t).is_ok() {
                let _ = std::fs::rename(&tmp, &self.path);
            }
        }
    }

    pub fn all(&self) -> Value {
        Value::Object(self.data.clone())
    }

    pub fn get(&self, key: &str) -> Option<&Value> {
        self.data.get(key)
    }

    pub fn client_id(&self) -> String {
        let c = self.data.get("clientId").map(pystr).unwrap_or_default().trim().to_string();
        if c.chars().all(|x| x.is_ascii_digit()) && (15..=22).contains(&c.len()) { c } else { DEFAULT_CLIENT_ID.into() }
    }

    pub fn update(&mut self, patch: &Value) -> Value {
        if let Some(p) = patch.as_object() {
            for (k, v) in p {
                if !defaults().contains_key(k) || k == "configVersion" {
                    continue;
                }
                let nv = if MERGED.contains(&k.as_str()) { merge(&self.data[k], v) } else { coerce(k, v) };
                self.data.insert(k.clone(), nv);
            }
        }
        self.data.insert("freeMode".into(), Value::Bool(true));
        self.save();
        self.all()
    }

    pub fn lang(&self) -> &'static str {
        if self.data["ui"].get("lang").and_then(|l| l.as_str()) == Some("en") { "en" } else { "es" }
    }

    fn apply_lang_texts(&mut self, lang: &str) {
        let target: &[(&str, &str)] = if lang == "en" { &LANG_EN } else if lang == "es" { &LANG_ES } else { return };
        for other in [&LANG_ES, &LANG_EN] {
            for (k, v) in other.iter() {
                if self.data.get(*k).and_then(|x| x.as_str()) == Some(v) {
                    let nv = target.iter().find(|t| t.0 == *k).unwrap().1;
                    self.data.insert((*k).into(), Value::String(nv.into()));
                }
            }
        }
    }

    pub fn set_lang(&mut self, lang: &str) -> Value {
        let lang = if lang == "en" { "en" } else { "es" };
        let ui = merge(&self.data["ui"], &serde_json::json!({ "lang": lang }));
        self.data.insert("ui".into(), ui);
        self.apply_lang_texts(lang);
        self.save();
        self.all()
    }

    pub fn reset(&mut self) -> Value {
        let keep: Vec<(String, Value)> = ["clientId", "tutorialDone", "tourSeen", "privacyAck", "ui", "anonId", "pendingMinutes", "myMinutes", "onlineCounter", "rankJoined", "rankAnon", "rankAuto", "rankHidden", "rankTold", "rankName", "rankAvatar", "rankStreak"]
            .iter()
            .filter_map(|k| self.data.get(*k).map(|v| (k.to_string(), v.clone())))
            .collect();
        self.data = defaults().clone();
        for (k, v) in keep {
            self.data.insert(k, v);
        }
        let lang = self.data["ui"].get("lang").and_then(|l| l.as_str()).unwrap_or("es").to_string();
        self.apply_lang_texts(&lang);
        self.save();
        self.all()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn migra_valida_y_guarda() {
        let dir = std::env::temp_dir().join(format!("fp_cfg_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let p = dir.join("config.json");
        std::fs::write(&p, "\u{feff}{\"configVersion\":1,\"largeImage\":\"claude\",\"soundVolume\":900,\"soundPack\":\"nope\",\"dndFrom\":\"25:00\",\"buttonLabel\":\"Get Claude Presence\",\"zzz\":1}").unwrap();
        let c = Config::new(p.to_str());
        assert_eq!(c.get("largeImage").unwrap(), DEFAULT_LARGE_IMAGE);
        assert_eq!(c.get("soundVolume").unwrap(), 100);
        assert_eq!(c.get("soundPack").unwrap(), &defaults()["soundPack"]);
        assert_eq!(c.get("dndFrom").unwrap(), &defaults()["dndFrom"]);
        assert_eq!((c.get("buttonLabel").unwrap(), c.get("startMinimized").unwrap()), (&json!("Get FreePresence"), &json!(false)));
        assert!(c.get("zzz").is_none());
        assert!(std::fs::read_to_string(&p).unwrap().contains("\"configVersion\": 5"));
        let mut c = Config::new(p.to_str());
        c.update(&json!({"ui": {"lang": "en"}, "gamePrivacy": {" Foo ": "hide", "x": "no"}}));
        assert_eq!(c.lang(), "en");
        assert_eq!(c.get("gamePrivacy").unwrap(), &json!({"foo": "hide"}));
        assert_eq!(c.set_lang("en")["statusWorking"], "Working");
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn logo_azul_de_fabrica_pasa_al_mando_una_sola_vez() {
        let dir = std::env::temp_dir().join(format!("fp_cfg_azul_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let p = dir.join("config.json");
        let azul = OLD_DEFAULT_LARGE_IMAGE;
        std::fs::write(&p, format!("{{\"configVersion\":3,\"largeImage\":\"{azul}\"}}")).unwrap();
        let c = Config::new(p.to_str());
        assert_eq!(c.get("largeImage").unwrap(), DEFAULT_LARGE_IMAGE);   // migrado
        // ahora lo elige a mano: se guarda y no se vuelve a migrar
        let mut c = c;
        c.update(&json!({"largeImage": azul}));
        let c = Config::new(p.to_str());
        assert_eq!(c.get("largeImage").unwrap(), azul);
        // una imagen propia nunca se toca
        std::fs::write(&p, "{\"configVersion\":3,\"largeImage\":\"https://x/u/abc.webp\"}").unwrap();
        assert_eq!(Config::new(p.to_str()).get("largeImage").unwrap(), "https://x/u/abc.webp");
        let _ = std::fs::remove_dir_all(dir);
    }
    #[test]
    fn ocultar_si_no_hay_nada_se_activa_una_sola_vez() {
        let dir = std::env::temp_dir().join(format!("fp_cfg_hide_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let p = dir.join("config.json");
        std::fs::write(&p, "{\"configVersion\":4,\"hideWhenNothing\":false}").unwrap();
        let mut c = Config::new(p.to_str());
        assert_eq!(c.get("hideWhenNothing").unwrap(), true); // activado en todos
        c.update(&json!({"hideWhenNothing": false}));      // si luego lo apaga, se respeta
        assert_eq!(Config::new(p.to_str()).get("hideWhenNothing").unwrap(), false);
        let _ = std::fs::remove_dir_all(dir);
    }
}

/// AAAA-MM-DD en hora local.
pub fn local_day(unix: i64) -> String {
    use chrono::TimeZone;
    chrono::Local.timestamp_opt(unix, 0).single().map(|d| d.format("%Y-%m-%d").to_string()).unwrap_or_default()
}
