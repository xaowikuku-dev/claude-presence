//! Campana de notificaciones: historial en notifications.json (máx. 50) y lo último visto, para no
//! duplicar avisos ni inventar avisos de lo que ya tenías al estrenar. Los textos los pone la interfaz.
use serde_json::{json, Map, Value};
use std::path::PathBuf;

const MAX_ITEMS: usize = 50;
const MAX_SEEN: usize = 300;
/// Más salto que esto entre dos revisiones es el servidor poniendo al día los minutos, no un hito recién logrado.
const MAX_MINUTE_STEP: i64 = 30;
pub const LONG_SESSION: i64 = 5 * 3600;

#[derive(Default)]
pub struct Notes {
    path: Option<PathBuf>,
    items: Vec<Value>,
    seen: Vec<String>,
    state: Map<String, Value>,
    pub rev: u64,
}

impl Notes {
    pub fn new(data_dir: Option<&str>) -> Self {
        let mut n = Notes { path: data_dir.map(|d| PathBuf::from(d).join("notifications.json")), ..Default::default() };
        let v: Value = n.path.as_ref().and_then(|p| std::fs::read_to_string(p).ok()).and_then(|t| serde_json::from_str(t.trim_start_matches('\u{feff}')).ok()).unwrap_or_default();
        n.items = v["items"].as_array().cloned().unwrap_or_default();
        n.seen = v["seen"].as_array().map(|a| a.iter().filter_map(|x| x.as_str().map(String::from)).collect()).unwrap_or_default();
        n.state = v["state"].as_object().cloned().unwrap_or_default();
        n
    }

    fn save(&self) {
        let Some(p) = &self.path else { return };
        let tmp = p.with_extension("tmp");
        if std::fs::write(&tmp, json!({"version": 1, "items": self.items, "seen": self.seen, "state": self.state}).to_string()).is_ok() {
            let _ = std::fs::rename(&tmp, p);
        }
    }

    pub fn get(&self, key: &str) -> Value {
        self.state.get(key).cloned().unwrap_or(Value::Null)
    }

    pub fn set(&mut self, key: &str, v: Value) {
        if self.state.get(key) != Some(&v) {
            self.state.insert(key.into(), v);
            self.save();
        }
    }

    /// Añade un aviso si su clave no se usó antes.
    pub fn push(&mut self, kind: &str, key: String, data: Value, now: f64) -> bool {
        if self.seen.contains(&key) {
            return false;
        }
        self.seen.push(key.clone());
        let extra = self.seen.len().saturating_sub(MAX_SEEN);
        self.seen.drain(..extra);
        self.rev += 1;
        self.items.insert(0, json!({"id": key, "kind": kind, "t": now as i64, "read": false, "data": data}));
        self.items.truncate(MAX_ITEMS);
        self.save();
        true
    }

    /// Insignia ganada (una vez por insignia y nivel).
    pub fn badge(&mut self, id: &str, lvl: usize, now: f64) -> bool {
        self.push("badge", format!("badge:{id}:{lvl}"), json!({"badge": id, "lvl": lvl}), now)
    }

    pub fn list(&self) -> Value {
        Value::Array(self.items.clone())
    }

    pub fn unread(&self) -> usize {
        self.items.iter().filter(|i| !i["read"].as_bool().unwrap_or(false)).count()
    }

    /// None = leer todo.
    pub fn mark_read(&mut self, id: Option<&str>) {
        for i in &mut self.items {
            if id.is_none() || i["id"].as_str() == id {
                i["read"] = json!(true);
            }
        }
        self.rev += 1;
        self.save();
    }

    /// La racha subió desde la última revisión (la primera vez solo se anota).
    pub fn streak(&mut self, current: i64, day: &str, color: &str, now: f64) {
        let old = self.get("streak").as_i64();
        self.set("streak", json!(current));
        if old.is_some_and(|o| current > o) {
            self.push("streak", format!("streak:{day}:{current}"), json!({"days": current, "color": color}), now);
        }
    }

    /// Cada 1000 minutos propios (1000, 2000…): uno solo por hito, y nunca uno atrasado al actualizar o al ponerse al día el servidor.
    pub fn minutes(&mut self, mine: i64, now: f64) {
        let old = self.get("minutes").as_i64();
        self.set("minutes", json!(mine));
        let Some(old) = old else { return };
        let mark = mine / 1000 * 1000;
        if mine > old && mine - old <= MAX_MINUTE_STEP && mark > old && mark > 0 {
            self.push("minutes", format!("minutes:{mark}"), json!({"minutes": mark}), now);
        }
    }

    /// Más de 5 h seguidas en un juego con el presence puesto: una vez por sesión.
    pub fn long_game(&mut self, name: &str, start: i64, icon: &str, now: f64) {
        if !name.is_empty() && now as i64 - start > LONG_SESSION {
            self.push("game", format!("game:{}:{start}", name.to_lowercase()), json!({"game": name, "icon": icon, "hours": 5}), now);
        }
    }

    /// Respuesta de /rank (semana): si tu puesto empeoró, avisa de quien quedó justo encima.
    pub fn rank(&mut self, r: &Value, day: &str, now: f64) {
        let mine = r["me"]["rank"].as_i64();
        let old = self.get("rank").as_i64();
        self.set("rank", json!(mine));
        let (Some(mine), Some(old)) = (mine, old) else { return };
        if mine <= old || mine < 2 {
            return;
        }
        let who = r["top"].as_array().and_then(|t| t.iter().find(|u| u["rank"].as_i64() == Some(mine - 1))).cloned().unwrap_or(Value::Null);
        let name = who["name"].as_str().unwrap_or("");
        self.push("rank", format!("rank:{day}:{mine}:{name}"), json!({"rank": mine, "name": name, "avatar": who["avatar"].as_str().unwrap_or("")}), now);
    }

    pub fn update_available(&mut self, version: &str, now: f64) {
        if !version.is_empty() {
            self.push("update", format!("update:{version}"), json!({"version": version}), now);
        }
    }

    /// Al arrancar: avisa si la versión instalada cambió (o si se acaba de instalar una actualización).
    pub fn started(&mut self, version: &str, after_update: bool, now: f64) {
        let old = self.get("version").as_str().map(String::from);
        self.set("version", json!(version));
        if old.map_or(after_update, |o| o != version) {
            self.push("updated", format!("updated:{version}"), json!({"version": version}), now);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sin_retroactivos_ni_duplicados() {
        let mut n = Notes::new(None);
        n.streak(12, "d1", "blue", 0.0);
        n.minutes(995, 0.0);
        n.rank(&json!({"me": {"rank": 1}}), "d1", 0.0);
        n.started("2.0.4", false, 0.0);
        assert_eq!(n.unread(), 0); // primera vez: solo se anota
        n.streak(13, "d2", "blue", 1.0);
        n.streak(13, "d2", "blue", 2.0);
        n.minutes(1000, 1.0);
        n.minutes(1001, 2.0);
        n.minutes(1100, 2.0); // cada 100 ya no avisa
        n.minutes(5000, 3.0); // salto del servidor: no avisa
        n.rank(&json!({"me": {"rank": 2}, "top": [{"rank": 1, "name": "kaito", "avatar": ""}]}), "d2", 1.0);
        n.long_game("Minecraft", 0, "", 5.0 * 3600.0 + 1.0);
        n.long_game("Minecraft", 0, "", 6.0 * 3600.0);
        n.started("2.0.5", true, 4.0);
        let kinds: Vec<String> = n.list().as_array().unwrap().iter().map(|i| i["kind"].as_str().unwrap().to_string()).collect();
        assert_eq!(kinds, ["updated", "game", "rank", "minutes", "streak"]);
        n.mark_read(None);
        assert_eq!(n.unread(), 0);
    }
    #[test]
    fn minutos_de_mil_en_mil() {
        let mut n = Notes::new(None);
        n.minutes(990, 0.0); // primera vez: solo se anota
        for (m, t) in [(995, 1.0), (1000, 2.0), (1030, 3.0), (1500, 4.0), (1990, 5.0), (2000, 6.0), (2000, 7.0), (3500, 8.0)] {
            n.minutes(m, t);
        }
        let marks: Vec<i64> = n.list().as_array().unwrap().iter().map(|i| i["data"]["minutes"].as_i64().unwrap()).collect();
        assert_eq!(marks, [2000, 1000]); // 1000 y 2000, una vez cada uno; el salto a 3500 no avisa
        // al actualizar, con los mismos minutos de antes, no sale uno atrasado
        n.minutes(2000, 9.0);
        assert_eq!(n.list().as_array().unwrap().len(), 2);
    }
}
