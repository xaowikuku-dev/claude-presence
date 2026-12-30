//! Servicio: revisa juego, música y Claude y mantiene la actividad de Discord (igual que core/service.py::tick).
//! No crea hilos: la app llama a `tick()` y `liveness_tick()` desde sus bucles y usa `interval()` para dormir.
//! Todo lo de fuera (Discord, música, procesos, hora) entra por `Hooks`, así se prueba sin Windows ni Discord.
use crate::config::Config;
use crate::detect::{classify, Candidate, Detector, Proc, ProcState};
use crate::games::Games;
use crate::gamestats::GameStats;
use crate::musicstats::{MusicStats, Playing};
use crate::presence::{build_free_activity, has_native_presence};
use crate::streak::Streak;
use serde_json::{json, Map, Value};
use std::collections::HashSet;

/// Discord Rich Presence.
pub trait Rpc {
    fn connected(&self) -> bool;
    fn user(&self) -> String;
    fn client_id(&self) -> String;
    fn connect(&mut self, client_id: &str);
    fn update(&mut self, activity: &Value) -> bool;
    fn clear(&mut self);
    fn close(&mut self);
}

/// Todo lo que viene del sistema.
pub struct Hooks {
    pub now: Box<dyn Fn() -> f64 + Send>,
    /// (solo esta app, apps permitidas) -> lo que suena
    pub media: Box<dyn FnMut(&str, Option<&Value>) -> Option<Value> + Send>,
    /// foto de procesos (pid, ppid, nombre)
    pub processes: Box<dyn FnMut() -> Vec<(u32, u32, String)> + Send>,
    pub exe_of: Box<dyn FnMut(u32, &str) -> String + Send>,
    pub cmdline_of: Box<dyn FnMut(u32) -> Vec<String> + Send>,
    /// ventanas visibles con título
    pub windows: Box<dyn FnMut() -> Vec<(u32, String)> + Send>,
    /// pids con alguna ventana visible; None = no se pudo saber
    pub visible_pids: Box<dyn FnMut() -> Option<HashSet<u32>> + Send>,
    /// (porcentaje, cargando) de la batería, si hay
    pub battery: Box<dyn FnMut() -> Option<(f64, bool)> + Send>,
}

pub struct Service {
    pub cfg: Config,
    pub detector: Detector,
    pub games: Games,
    pub stats: GameStats,
    pub music: MusicStats,
    pub streak: Streak,
    /// Insignias de esta PC (la app lo asigna; None en pruebas).
    pub badges: Option<crate::badges::Badges>,
    pub rpc: Box<dyn Rpc + Send>,
    pub hooks: Hooks,
    pub rt: Map<String, Value>,
    pub perf: bool,
    idle_ticks: u32,
    last_json: String,
    sent: bool,
    last_try: f64,
    cur_source: String,
    start_unix: i64,
    last_alive: Option<bool>,
    song_ts: Option<(String, i64, i64)>,
    bat: (f64, Option<(f64, bool)>),
    pub lyric_next: Option<f64>,
    pub wake: bool,
    had_game: bool,
    /// Descargas pendientes (iconos y fotos); la app las ejecuta en hilos y avisa con `finish`.
    pub fetches: Vec<crate::fetch::Fetch>,
    /// Letras (si la app las activa).
    pub lyrics: Option<crate::lyrics::Lyrics>,
    ly_read: f64,
    snap: Vec<(u32, u32, String)>,
    /// Segundos tras los que la app debe llamar a `steam_sync(on_close=true)` (se acaba de cerrar un juego).
    pub steam_after: Option<f64>,
    /// Ruta de Steam (si no se da, la que diga el registro de Windows).
    pub steam_dir: Option<String>,
}

pub const STEAM_COOLDOWN: f64 = 300.0;
pub const STEAM_CLOSE_GAP: f64 = 20.0;
pub const STEAM_CLOSE_DELAY: f64 = 8.0;

/// ¿Toca leer Steam? gap = tiempo mínimo desde la última lectura.
pub fn steam_due(last: Option<f64>, now: f64, force: bool, gap: Option<f64>) -> bool {
    let gap = gap.unwrap_or(STEAM_COOLDOWN);
    force || last.map(|l| l == 0.0 || now - l >= gap || now < l).unwrap_or(true)
}

fn minutes(hhmm: &str, default: i64) -> i64 {
    let mut p = hhmm.split(':');
    match (p.next().and_then(|h| h.trim().parse::<i64>().ok()), p.next().and_then(|m| m.trim().parse::<i64>().ok()), p.next()) {
        (Some(h), Some(m), None) => h * 60 + m,
        _ => default,
    }
}

fn song(np: Option<&Value>) -> String {
    let Some(np) = np.filter(|n| n.get("title").and_then(|t| t.as_str()).map(|t| !t.is_empty()).unwrap_or(false)) else { return String::new() };
    let a = np.get("artist").and_then(|a| a.as_str()).unwrap_or("");
    format!("{}{}", np["title"].as_str().unwrap(), if a.is_empty() { String::new() } else { format!(" - {a}") })
}

/// Primera hora del 1 de enero (hora local).
pub fn new_year_hour(now: f64) -> bool {
    // solo para probarlo antes de tiempo (instalador de prueba); nunca en lo publicado
    if cfg!(feature = "probar_anio_nuevo") {
        return true;
    }
    use chrono::{Datelike, Local, TimeZone, Timelike};
    Local.timestamp_opt(now as i64, 0).single().is_some_and(|t| t.month() == 1 && t.day() == 1 && t.hour() == 0)
}

/// Fecha especial de hoy con su tema encendido: Año Nuevo solo la primera hora, las demás todo el día.
pub fn season_now(cfg: &Value, now: f64) -> Option<&'static str> {
    use chrono::{Datelike, Local, TimeZone};
    if !b(cfg, "seasonThemes", true) {
        return None;
    }
    if b(cfg, "newYearTheme", true) && new_year_hour(now) {
        return Some("newyear");
    }
    let t = Local.timestamp_opt(now as i64, 0).single()?;
    match (t.month(), t.day()) {
        (10, 31) => b(cfg, "themeHalloween", true).then_some("halloween"),
        (12, 25) => b(cfg, "themeXmas", true).then_some("xmas"),
        (2, 14) => b(cfg, "themeValentine", true).then_some("valentine"),
        _ => None,
    }
}

fn s<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}

fn b(cfg: &Value, k: &str, default: bool) -> bool {
    cfg.get(k).map(|v| v.as_bool().unwrap_or(default)).unwrap_or(default)
}

impl Service {
    pub fn new(cfg: Config, detector: Detector, games: Games, stats: GameStats, music: MusicStats, streak: Streak, rpc: Box<dyn Rpc + Send>, hooks: Hooks) -> Self {
        let now = (hooks.now)();
        let mut rt = Map::new();
        for (k, v) in [("code", json!("starting")), ("shown", json!(false)), ("detected", Value::Null), ("mood", Value::Null), ("activity", Value::Null), ("music", Value::Null), ("gameNow", Value::Null), ("startUnix", json!(now as i64)), ("lastCheck", json!(0))] {
            rt.insert(k.into(), v);
        }
        Service {
            cfg, detector, games, stats, music, streak, badges: None, rpc, hooks, rt, perf: false, idle_ticks: 0, last_json: String::new(), sent: false, last_try: 0.0,
            cur_source: String::new(), start_unix: now as i64, last_alive: None, song_ts: None, bat: (-1e9, None), lyric_next: None, wake: false, had_game: false, fetches: Vec::new(), lyrics: None, ly_read: 0.0, snap: Vec::new(), steam_after: None, steam_dir: None,
        }
    }

    fn set(&mut self, kv: &[(&str, Value)]) {
        for (k, v) in kv {
            self.rt.insert((*k).into(), v.clone());
        }
        let n = (self.hooks.now)();
        self.rt.insert("lastCheck".into(), json!(n));
    }

    pub fn snapshot(&self) -> Value {
        let mut rt = self.rt.clone();
        rt.insert("discord".into(), json!(self.rpc.connected()));
        rt.insert("discordUser".into(), json!(self.rpc.user()));
        Value::Object(rt)
    }

    /// Fuerza una revisión inmediata.
    pub fn refresh(&mut self) {
        self.last_json.clear();
        self.last_try = 0.0;
        self.wake = true;
    }

    // ---------- horarios y ritmo ----------
    pub fn in_dnd(&self, cfg: &Value, now: f64) -> bool {
        use chrono::{Local, TimeZone, Timelike};
        if !b(cfg, "dndEnabled", false) {
            return false;
        }
        let (a, bb) = (minutes(s(cfg, "dndFrom"), 0), minutes(s(cfg, "dndTo"), 420));
        if a == bb {
            return false;
        }
        let Some(lt) = Local.timestamp_opt(now as i64, 0).single() else { return false };
        let cur = (lt.hour() * 60 + lt.minute()) as i64;
        if a < bb { a <= cur && cur < bb } else { cur >= a || cur < bb }
    }

    fn low_battery(&mut self) -> bool {
        let now = (self.hooks.now)();
        if now - self.bat.0 > 30.0 {
            self.bat = (now, (self.hooks.battery)());
        }
        matches!(self.bat.1, Some((pct, charging)) if pct < 20.0 && !charging)
    }

    /// Segundos hasta la próxima revisión.
    pub fn interval(&mut self) -> f64 {
        let mut base = self.cfg.get("updateSeconds").and_then(|v| v.as_f64()).unwrap_or(5.0);
        if self.perf {
            base = base.max(20.0);
        }
        if b(&self.cfg.all(), "batterySaver", false) && self.low_battery() {
            base = base.max(15.0);
        }
        if let (Some(n), false) = (self.lyric_next, self.perf) {
            return base.min(n + 0.3).max(5.0);
        }
        if self.idle_ticks >= 6 { (base * 3.0).max(base).min(base.max(15.0)) } else { base }
    }

    // ---------- presencia ----------
    pub fn clear_presence(&mut self, code: &str, disconnect: bool) {
        if self.rpc.connected() && (self.sent || !self.last_json.is_empty()) {
            self.rpc.clear();
        }
        self.sent = false;
        if disconnect && self.rpc.connected() {
            self.rpc.close();
        }
        self.last_json.clear();
        self.cur_source.clear();
        self.set(&[("code", json!(code)), ("shown", json!(false)), ("activity", Value::Null), ("detected", Value::Null), ("mood", Value::Null)]);
    }

    pub fn process_state(&mut self, cfg: &Value) -> ProcState {
        let snap = (self.hooks.processes)();
        self.process_state_from(cfg, snap)
    }

    fn process_state_from(&mut self, cfg: &Value, snap: Vec<(u32, u32, String)>) -> ProcState {
        let mut procs: Vec<Proc> = Vec::with_capacity(snap.len());
        for (pid, ppid, name) in snap {
            let short = name.to_lowercase();
            let short = short.strip_suffix(".exe").unwrap_or(&short).to_string();
            let (mut path, mut cmd) = (String::new(), vec![]);
            if short.starts_with("claude") && !short.starts_with("claudepresence") {
                path = (self.hooks.exe_of)(pid, &name);
            } else if short == "node" {
                cmd = (self.hooks.cmdline_of)(pid);
            }
            procs.push((pid, ppid, name, path, cmd));
        }
        let wins = (self.hooks.windows)();
        let ps = classify(&procs, &wins, cfg);
        let now = (self.hooks.now)();
        self.detector.note_alive(&ps, now);
        ps
    }

    fn detect_state(&mut self, cfg: &Value, now: f64, snap: Vec<(u32, u32, String)>) -> Option<Candidate> {
        let ps = self.process_state_from(cfg, snap);
        let items = self.detector.recent_transcripts(cfg, now - 6.0 * 3600.0);
        self.detector.state_from(cfg, now, &ps, &items)
    }

    pub fn liveness_tick(&mut self) {
        let cfg = self.cfg.all();
        if !b(&cfg, "enabled", true) || !b(&cfg, "claudeEnabled", true) {
            return;
        }
        let ps = self.process_state(&cfg);
        let alive = ps.alive();
        if self.last_alive.map(|a| a != alive).unwrap_or(false) {
            self.wake = true;
        }
        self.last_alive = Some(alive);
    }

    fn stamp(&mut self, np: Option<Value>, now: f64) -> Option<Value> {
        let Some(np) = np else { self.song_ts = None; return None };
        let (dur, pos) = (np.get("duration").and_then(|d| d.as_f64()).filter(|d| *d != 0.0), np.get("position").and_then(|p| p.as_f64()));
        let (Some(dur), Some(pos)) = (dur, pos) else { self.song_ts = None; return Some(np) };
        let key = format!("{}\u{1}{}\u{1}{}", s(&np, "title"), s(&np, "artist"), dur.round() as i64);
        let mut start = (now - pos) as i64;
        if let Some(old) = &self.song_ts {
            if old.0 == key && (old.1 - start).abs() <= 4 {
                start = old.1;
            }
        }
        let end = start + dur.round() as i64;
        self.song_ts = Some((key, start, end));
        let mut np = np;
        np["tsStart"] = json!(start);
        np["tsEnd"] = json!(end);
        Some(np)
    }

    fn ensure_rpc(&mut self, now: f64, detected: &Value) -> bool {
        let cid = self.cfg.client_id();
        if self.rpc.connected() && self.rpc.client_id() != cid {
            self.rpc.close();
        }
        if !self.rpc.connected() {
            if now - self.last_try >= 15.0 {
                self.last_try = now;
                self.rpc.connect(&cid);
            }
            if !self.rpc.connected() {
                self.set(&[("code", json!("discord_off")), ("detected", detected.clone()), ("shown", json!(false))]);
                return false;
            }
        }
        true
    }

    /// Letra en Discord: añade a la canción la línea que suena (solo música, sin juego ni Claude).
    fn lyric_np(&mut self, cfg: &Value, np: Option<Value>, has_claude: bool, has_game: bool) -> Option<Value> {
        self.lyric_next = None;
        let Some(mut n) = np else { return None };
        let Some(ly) = self.lyrics.clone() else { return Some(n) };
        if has_game || has_claude || !b(cfg, "lyricsDiscord", false) || !b(cfg, "lyricsShow", true) {
            return Some(n);
        }
        let Some(d) = ly.cached(s(&n, "title"), s(&n, "artist")).filter(|d| d["status"] == "synced") else { return Some(n) };
        let pos = n.get("position").and_then(|p| p.as_f64());
        let lines: Vec<(f64, String)> = d["lines"].as_array().map(|a| a.iter().filter_map(|x| Some((x.get(0)?.as_f64()?, x.get(1)?.as_str()?.to_string()))).collect()).unwrap_or_default();
        self.lyric_next = crate::lyrics::next_change(&lines, pos);
        let line = ly.current_line(s(&n, "title"), s(&n, "artist"), pos);
        if !line.is_empty() {
            n["lyric"] = json!(line);
        }
        Some(n)
    }

    pub fn release_lyrics(&self) {
        if let Some(l) = &self.lyrics {
            l.release();
        }
    }

    pub fn clear_lyrics(&self) {
        if let Some(l) = &self.lyrics {
            l.clear();
        }
    }

    /// Pestaña Letras: canción, posición, letra y colores de la portada.
    pub fn lyrics_state(&mut self, have: &str) -> Value {
        let cfg = self.cfg.all();
        let Some(ly) = self.lyrics.clone() else { return json!({"state": "off", "saved": 0, "source": "LRCLIB"}) };
        let out = json!({"saved": ly.saved_count(), "source": "LRCLIB"});
        let with = |extra: Value| {
            let mut o = out.clone();
            for (k, v) in extra.as_object().unwrap() {
                o[k] = v.clone();
            }
            o
        };
        if !b(&cfg, "lyricsShow", true) {
            return with(json!({"state": "off"}));
        }
        let now = (self.hooks.now)();
        let g = |k: &str| self.rt.get(k).cloned().unwrap_or(Value::Null);
        let (mut np, mut at, game) = (g("music"), g("musicAt").as_f64().unwrap_or(now), g("gameNow"));
        let (mut cover, logo) = (g("cover").as_str().unwrap_or("").to_string(), g("logo").as_str().unwrap_or("").to_string());
        if !game.is_null() {
            return with(json!({"state": "game", "game": s(&game, "name")}));
        }
        if !np.is_null() && !self.perf && now - self.ly_read >= 3.0 {
            self.ly_read = now;
            if let Some(fresh) = (self.hooks.media)(s(&cfg, "musicOnly"), cfg.get("musicApps")) {
                if s(&fresh, "title") == s(&np, "title") {
                    np = fresh.clone();
                    at = now;
                    self.rt.insert("music".into(), fresh);
                    self.rt.insert("musicAt".into(), json!(now));
                }
            }
        }
        if np.is_null() || s(&np, "title").is_empty() {
            return with(json!({"state": "idle"}));
        }
        let mut pos = np.get("position").and_then(|p| p.as_f64());
        if let Some(p) = pos {
            pos = Some((np.get("duration").and_then(|d| d.as_f64()).filter(|d| *d != 0.0).unwrap_or(p)).min(p + (now - at).max(0.0)));
        }
        let dur = np.get("duration").and_then(|d| d.as_f64()).unwrap_or(0.0);
        let d = ly.get(s(&np, "title"), s(&np, "artist"), s(&np, "album"), dur);
        let mut status = d["status"].as_str().unwrap_or("none").to_string();
        if status == "plain" && b(&cfg, "lyricsSyncedOnly", false) {
            status = "plain_hidden".into();
        }
        let key = format!("{}:{}", crate::lyrics::key(s(&np, "title"), s(&np, "artist")), status);
        if cover.is_empty() && b(&cfg, "freeCovers", true) {
            cover = self.games.cover(s(&np, "title"), s(&np, "artist"));
        }
        let platform = np.get("platform").and_then(|p| p.as_str()).filter(|p| !p.is_empty()).unwrap_or("other").to_string();
        let lyric_now = ly.current_line(s(&np, "title"), s(&np, "artist"), pos);
        let mut res = with(json!({"state": "ok", "title": s(&np, "title"), "artist": s(&np, "artist"), "album": s(&np, "album"), "platform": platform,
            "cover": cover, "logo": logo, "position": pos, "duration": dur, "status": status, "key": key, "palette": ly.palette(&cover),
            "discord": b(&cfg, "lyricsDiscord", false), "lyricNow": lyric_now}));
        if key != have {
            res["lines"] = if status == "synced" { d["lines"].clone() } else { json!([]) };
            res["plain"] = if status == "plain" { d["plain"].clone() } else { json!("") };
        }
        res
    }

    /// Imagen de la capa Música en el panel «Conexiones»: portada o, si no hay, logo del reproductor.
    fn music_img(&mut self, np: Option<&Value>, cfg: &Value) -> String {
        let Some(n) = np.filter(|n| !s(n, "title").is_empty()) else { return String::new() };
        let url = if b(cfg, "freeCovers", true) { self.games.cover(s(n, "title"), s(n, "artist")) } else { String::new() };
        if url.is_empty() { self.games.player_logo(s(n, "platform")) } else { url }
    }

    pub fn game_total_steam(&self) -> bool {
        b(&self.cfg.all(), "showGameTotal", false) && b(&self.cfg.all(), "steamConnected", false)
    }

    // ---------- revisión ----------
    pub fn tick(&mut self) {
        let cfg = self.cfg.all();
        let now = (self.hooks.now)();
        if !b(&cfg, "enabled", true) {
            self.clear_presence("paused", true);
            self.rt.insert("gameNow".into(), Value::Null);
            self.rt.insert("game".into(), Value::Null);
            let (mut ly, mut li) = (self.rt.get("layers").cloned().unwrap_or(json!({})), self.rt.get("layerImg").cloned().unwrap_or(json!({})));
            ly["game"] = Value::Null;
            li["game"] = json!("");
            self.rt.insert("layers".into(), ly);
            self.rt.insert("layerImg".into(), li);
            self.stats.observe(None, now);
            self.idle_ticks = 6;
            self.lyric_next = None;
            self.track(None, false, now, &cfg);
            return;
        }
        let hid = cfg.get("hiddenLayers").cloned().unwrap_or(json!({}));
        let claude_on = b(&cfg, "claudeEnabled", true);
        let snap = (self.hooks.processes)();     // una sola foto de procesos por revisión (Claude y juegos la comparten)
        self.snap = snap.clone();
        let st_raw = if claude_on { self.detect_state(&cfg, now, snap) } else { None };
        let np_raw: Option<Value> = if b(&cfg, "showMusic", false) {
            (self.hooks.media)(s(&cfg, "musicOnly"), cfg.get("musicApps"))
        } else {
            None
        };
        let (old_l, old_i) = (self.rt.get("layers").cloned().unwrap_or(json!({})), self.rt.get("layerImg").cloned().unwrap_or(json!({})));
        let label = st_raw.as_ref().map(|c| {
            let k = match c.source.as_str() { "code" => "nameCode", "work" => "nameWork", "desktop" => "nameDesktop", "web" => "nameWeb", _ => "" };
            cfg.get(k).and_then(|v| v.as_str()).filter(|v| !v.is_empty()).unwrap_or("Claude").to_string()
        });
        let music_img = self.music_img(np_raw.as_ref(), &cfg);
        let song_l = song(np_raw.as_ref());
        self.set(&[
            ("music", np_raw.clone().unwrap_or(Value::Null)), ("musicAt", json!(now)),
            ("layers", json!({"claude": label, "music": if song_l.is_empty() { Value::Null } else { json!(song_l) }, "game": old_l.get("game").cloned().unwrap_or(Value::Null)})),
            ("layersShown", json!([])),
            ("layerImg", json!({"game": old_i.get("game").cloned().unwrap_or(json!("")), "music": music_img})),
        ]);
        let st = if b(&hid, "claude", false) { None } else { st_raw.clone() };
        let np = if b(&hid, "music", false) { None } else { np_raw.clone() };
        let dnd = self.in_dnd(&cfg, now);
        self.tick_free(&cfg, st.as_ref(), np, now, &hid, dnd);
        let active = s(&Value::Object(self.rt.clone()), "code") == "active";
        self.track(np_raw.as_ref(), active, now, &cfg);
        let busy = self.rt.get("game").map(|g| !g.is_null()).unwrap_or(false) || np_raw.is_some() || st_raw.is_some() || active;
        self.idle_ticks = if busy { 0 } else { self.idle_ticks + 1 };
    }

    fn track(&mut self, np: Option<&Value>, active: bool, now: f64, cfg: &Value) {
        let mut cover = String::new();
        if let Some(n) = np {
            if b(cfg, "freeCovers", true) {
                cover = self.games.cover(s(n, "title"), s(n, "artist"));
            }
        }
        let play = np.filter(|_| b(cfg, "showMusic", false)).map(|n| Playing {
            title: s(n, "title"),
            artist: s(n, "artist"),
            album: s(n, "album"),
            platform: s(n, "platform"),
            position: n.get("position").and_then(|p| p.as_f64()),
            duration: n.get("duration").and_then(|d| d.as_f64()).unwrap_or(0.0),
        });
        self.music.observe(play.as_ref(), now, &cover);
        self.streak.observe(active, now);
    }

    fn tick_free(&mut self, cfg: &Value, st: Option<&Candidate>, np: Option<Value>, now: f64, hid: &Value, dnd: bool) {
        self.lyric_next = None;
        let game_raw = if b(cfg, "freeGames", true) {
            let procs = std::mem::take(&mut self.snap);
            let visible = (self.hooks.visible_pids)();
            let exe_of = &mut self.hooks.exe_of;
            let local = self.games.running(now, &procs, visible.as_ref(), &mut **exe_of);
            match local {
                None if b(cfg, "geforceDetect", false) => {
                    let title = (self.hooks.windows)().into_iter().find_map(|(_, t)| crate::games::geforce_title(&t));
                    title.map(|t| self.games.cloud(&t, now))
                }
                local => local,
            }
        } else {
            None
        };
        self.steam_on_close(game_raw.is_some());
        let game_raw_v = game_raw.as_ref().map(|g| json!({"id": g.id, "name": g.name, "icon": g.icon, "start": g.start, "exe": g.exe}));
        let obs = game_raw.as_ref().map(|g| (g.name.clone(), g.icon.clone()));
        if let Some((key, url)) = self.stats.observe(obs.as_ref().map(|(n, i)| (n.as_str(), i.as_str())), now) {
            self.fetches.push(crate::fetch::Fetch::Icon { key, url });
        }
        if let Some(bd) = &mut self.badges {
            bd.observe(game_raw.is_some(), np.is_some(), now);
        }
        let name = game_raw.as_ref().map(|g| g.name.clone()).unwrap_or_default();
        let (mut ly, mut li) = (self.rt.get("layers").cloned().unwrap_or(json!({})), self.rt.get("layerImg").cloned().unwrap_or(json!({})));
        ly["game"] = if name.is_empty() { Value::Null } else { json!(name) };
        li["game"] = json!(game_raw.as_ref().map(|g| g.icon.clone()).unwrap_or_default());
        self.rt.insert("layers".into(), ly);
        self.rt.insert("layerImg".into(), li);
        self.rt.insert("gameNative".into(), json!(game_raw.is_some() && has_native_presence(&name, cfg)));
        self.rt.insert("gameNow".into(), game_raw.as_ref().map(|g| json!({"name": g.name, "icon": g.icon, "exe": g.exe})).unwrap_or(Value::Null));
        let priv_ = cfg.get("gamePrivacy").and_then(|p| p.get(name.trim().to_lowercase())).and_then(|v| v.as_str()).map(|x| x.to_string());
        let mut game: Option<Value> = if b(hid, "game", false) || priv_.as_deref() == Some("hide") { None } else { game_raw_v.clone() };
        let cloud = game_raw.as_ref().is_some_and(|g| g.exe == crate::games::CLOUD_EXE);
        self.rt.insert("gameCloud".into(), json!(cloud));
        if let (Some(g), Some("anon")) = (game.as_mut(), priv_.as_deref()) {
            g["anon"] = json!(true);
            g["icon"] = json!("");
        }
        let (mut cover, mut logo) = (String::new(), String::new());
        if let Some(n) = &np {
            if b(cfg, "freeCovers", true) {
                cover = self.games.cover(s(n, "title"), s(n, "artist"));
            }
            logo = self.games.player_logo(s(n, "platform"));
        }
        if let Some(g) = game.as_mut().filter(|_| cloud && b(cfg, "geforceLabel", true)) {
            g["cloud"] = json!(true);
        }
        self.set(&[("game", game.clone().unwrap_or(Value::Null)), ("cover", json!(cover)), ("logo", json!(logo))]);
        if dnd {
            self.clear_presence("dnd", false);
            self.set(&[("music", np.clone().unwrap_or(Value::Null)), ("game", Value::Null)]);
            return;
        }
        let det = st.map(|c| c.as_value());
        if let Some(season) = season_now(cfg, now) {
            if self.ensure_rpc(now, &Value::Null) {
                self.send_season(cfg, season, now, game.as_ref(), np.as_ref());
            }
            return;
        }
        if st.is_none() && game.is_none() && np.is_none() && b(cfg, "hideWhenNothing", true) {
            self.clear_presence("nothing", false);
            self.set(&[("music", np.clone().unwrap_or(Value::Null)), ("game", Value::Null)]);
            return;
        }
        if let Some(g) = &game {
            if !b(g, "anon", false) && b(cfg, "nativeHideCard", false) && has_native_presence(s(g, "name"), cfg) {
                self.clear_presence("native", false);
                self.set(&[("music", np.clone().unwrap_or(Value::Null))]);
                return;
            }
        }
        let detv = det.clone().unwrap_or(Value::Null);
        if !self.ensure_rpc(now, &detv) {
            return;
        }
        let src = game.as_ref().map(|g| s(g, "id").to_string()).filter(|i| !i.is_empty()).unwrap_or_else(|| st.map(|c| c.source.clone()).unwrap_or_else(|| if np.is_some() { "music".into() } else { "own".into() }));
        if src != self.cur_source {
            self.cur_source = src;
            self.start_unix = now as i64;
        }
        let total = game.as_ref().filter(|g| !b(g, "anon", false)).map(|g| self.stats.total_seconds(s(g, "name"), self.game_total_steam()) as f64);
        let np_send = self.stamp(np.clone(), now);
        let np_send = self.lyric_np(cfg, np_send, st.is_some(), game.is_some());
        let (act, mood) = build_free_activity(det.as_ref(), cfg, np_send.as_ref(), game.as_ref(), &cover, self.start_unix, now, &logo, total);
        let Some(act) = act else {
            self.clear_presence("nothing", false);
            return;
        };
        let key = act.to_string();
        if key != self.last_json {
            if self.rpc.update(&act) {
                self.last_json = key;
                self.sent = true;
            } else {
                self.set(&[("code", json!("discord_off")), ("detected", detv), ("shown", json!(false))]);
                return;
            }
        }
        let mut shown: Vec<&str> = if game.is_some() { vec!["game"] } else if st.is_some() { vec!["claude"] } else { vec![] };
        if let Some(n) = &np {
            let title: String = s(n, "title").chars().take(20).collect();
            if !title.is_empty() && act.as_object().map(|o| o.values().any(|v| v.to_string().contains(&title) || v.as_str().map(|x| x.contains(&title)).unwrap_or(false))).unwrap_or(false) {
                shown.push("music");
            }
        }
        self.set(&[("code", json!("active")), ("shown", json!(true)), ("detected", detv), ("mood", json!(mood)), ("activity", act), ("startUnix", json!(self.start_unix)), ("layersShown", json!(shown))]);
    }

    fn send_season(&mut self, cfg: &Value, season: &str, now: f64, game: Option<&Value>, np: Option<&Value>) {
        // Año Nuevo: el contador de Discord empieza a las 00:00
        let start = if season == "newyear" { now as i64 - now as i64 % 3600 } else { self.start_unix };
        let act = crate::presence::build_season(cfg, season, start, game, np);
        let key = act.to_string();
        if key != self.last_json {
            if !self.rpc.update(&act) {
                self.set(&[("code", json!("discord_off")), ("shown", json!(false))]);
                return;
            }
            self.last_json = key;
            self.sent = true;
        }
        self.cur_source = season.into();
        self.set(&[("code", json!("active")), ("shown", json!(true)), ("detected", Value::Null), ("mood", json!("own")), ("activity", act), ("startUnix", json!(start)), ("layersShown", json!([game.map(|_| "game"), np.map(|_| "music")].into_iter().flatten().collect::<Vec<_>>()))]);
    }

    fn game_preview(&mut self, cfg: &Value, game: Option<Value>, np: Option<&Value>, cover: &str, logo: &str) -> Value {
        let now = (self.hooks.now)();
        let sample = game.is_none();
        let (g, total) = match game {
            Some(g) => {
                let t = self.stats.total_seconds(s(&g, "name"), self.game_total_steam()) as f64;
                (g, t)
            }
            None => (json!({"id": "sample", "name": "Minecraft", "icon": "img/demo/minecraft.png", "start": now as i64 - 25 * 60}), 120.0 * 3600.0),
        };
        let start = g.get("start").and_then(|v| v.as_i64()).unwrap_or(now as i64);
        let (act, _) = build_free_activity(None, cfg, np, Some(&g), cover, start, now, logo, Some(total));
        json!({"activity": act, "sample": sample})
    }

    /// Vista previa de Inicio (sin los ejemplos aleatorios de «nada que mostrar»).
    pub fn preview(&mut self, patch: &Value) -> Value {
        let mut cfg = self.cfg.all();
        if let (Some(c), Some(p)) = (cfg.as_object_mut(), patch.as_object()) {
            for (k, v) in p {
                c.insert(k.clone(), v.clone());
            }
        }
        let now = (self.hooks.now)();
        let own = crate::presence::build_own_activity(&cfg, now as i64 - 60);
        let gp0 = self.game_preview(&cfg, None, None, "", "");
        if !b(&cfg, "enabled", true) {
            return json!({"activity": null, "mood": null, "empty": "paused", "hidden": false, "ownPreview": own, "gamePreview": gp0});
        }
        if self.in_dnd(&cfg, now) {
            return json!({"activity": null, "mood": null, "empty": "dnd", "hidden": false, "ownPreview": own, "gamePreview": gp0});
        }
        if let Some(season) = season_now(&cfg, now) {
            let game = self.rt.get("game").filter(|g| !g.is_null());
            let np = self.rt.get("music").filter(|m| !m.is_null());
            return json!({"activity": crate::presence::build_season(&cfg, season, now as i64 - 60, game, np), "mood": "own", "gamePreview": gp0});
        }
        let g = |k: &str| self.rt.get(k).cloned().unwrap_or(Value::Null);
        let (mut det, mut np, mut game) = (g("detected"), g("music"), g("game"));
        let start0 = g("startUnix").as_i64();
        let (mut cover, mut logo) = (s(&Value::Object(self.rt.clone()), "cover").to_string(), s(&Value::Object(self.rt.clone()), "logo").to_string());
        let raw = g("layers");
        let hid = cfg.get("hiddenLayers").cloned().unwrap_or(json!({}));
        let claude_on = b(&cfg, "claudeEnabled", true);
        if !claude_on {
            det = Value::Null;
        }
        let has = |k: &str| !raw.get(k).map(|v| v.is_null()).unwrap_or(true);
        let hidden_any = (b(&hid, "game", false) && has("game")) || (b(&hid, "music", false) && has("music")) || (claude_on && b(&hid, "claude", false) && has("claude"));
        if b(&hid, "claude", false) {
            det = Value::Null;
        }
        if b(&hid, "music", false) {
            np = Value::Null;
        }
        if b(&hid, "game", false) {
            game = Value::Null;
        }
        if np.is_null() {
            cover.clear();
            logo.clear();
        }
        let start = start0.unwrap_or(now as i64);
        let npo = (!np.is_null()).then_some(np.clone());
        let mut gp = self.game_preview(&cfg, (!game.is_null()).then_some(game.clone()), npo.as_ref(), &cover, &logo);
        gp["hidden"] = json!(b(&hid, "game", false) && has("game"));
        if !det.is_null() || !game.is_null() || !np.is_null() {
            let (act, mood) = build_free_activity((!det.is_null()).then_some(&det), &cfg, npo.as_ref(), (!game.is_null()).then_some(&game), &cover, start - 60, now, &logo, None);
            if let Some(act) = act {
                return json!({"activity": act, "mood": mood, "gamePreview": gp});
            }
        }
        if b(&cfg, "hideWhenNothing", true) {
            return json!({"activity": null, "mood": null, "empty": if hidden_any { "hidden" } else { "nothing" }, "hidden": hidden_any, "ownPreview": crate::presence::build_own_activity(&cfg, start - 60), "examples": self.examples(&cfg), "gamePreview": gp});
        }
        json!({"activity": crate::presence::build_own_activity(&cfg, start - 60), "mood": "own", "own": true, "gamePreview": gp})
    }


    /// Vista previa viva: con nada que mostrar, hasta 6 presence de ejemplo en orden al azar (juegos, música y
    /// plataforma reales; sin historial, de muestra).
    fn examples(&mut self, cfg: &Value) -> Value {
        const DEMO_GAMES: [(&str, &str, i64); 5] = [("Fortnite", "fortnite.png", 86), ("Counter-Strike 2", "cs2.png", 120), ("Minecraft", "minecraft.png", 215), ("Roblox", "roblox.png", 64), ("VALORANT", "valorant.png", 142)];
        const DEMO_SONGS: [(&str, &str, &str); 6] = [("Blinding Lights", "The Weeknd", "spotify"), ("Cruel Summer", "Taylor Swift", "apple"), ("Espresso", "Sabrina Carpenter", "spotify"), ("Dance The Night", "Dua Lipa", "youtube"), ("Monaco", "Bad Bunny", "apple"), ("HEYA", "IVE", "apple")];
        let now = (self.hooks.now)();
        let en = self.cfg.lang() == "en";
        let mut seed: u64 = (now * 1000.0) as u64 ^ 0x9E37_79B9_7F4A_7C15 ^ (std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.subsec_nanos() as u64).unwrap_or(1) << 17);
        let mut rnd = move |n: usize| -> usize {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            if n == 0 { 0 } else { (seed % n as u64) as usize }
        };
        let steam = self.game_total_steam();
        let mut games: Vec<(String, String, i64)> = if b(cfg, "freeGames", true) {
            self.stats.summary(30, "total", steam, now).top.into_iter().map(|r| (r.name, r.icon, r.total_seconds)).collect()
        } else {
            vec![]
        };
        let mut songs: Vec<(String, String, String, String, String)> = if b(cfg, "showMusic", true) {
            self.music.summary("total", 0, 40, now).0.recent.into_iter().map(|x| (x.title, x.artist, x.album, if x.platform.is_empty() { "apple".into() } else { x.platform }, x.cover)).collect()
        } else {
            vec![]
        };
        if games.is_empty() && b(cfg, "freeGames", true) {
            games = DEMO_GAMES.iter().map(|(n, f, h)| (n.to_string(), format!("img/demo/{f}"), h * 3600)).collect();
        }
        if songs.is_empty() && b(cfg, "showMusic", true) {
            songs = DEMO_SONGS.iter().map(|(t, a, p)| (t.to_string(), a.to_string(), String::new(), p.to_string(), String::new())).collect();
        }
        let mut last_game = String::new();
        let mut last_song = String::new();
        let mut pick_game = |rnd: &mut dyn FnMut(usize) -> usize| -> Option<(String, String, i64)> {
            if games.is_empty() { return None; }
            let c: Vec<&(String, String, i64)> = games.iter().filter(|g| g.0 != last_game).collect();
            let g = if c.is_empty() { games[rnd(games.len())].clone() } else { c[rnd(c.len())].clone() };
            last_game = g.0.clone();
            Some(g)
        };
        let mut pick_song = |rnd: &mut dyn FnMut(usize) -> usize| -> Option<(String, String, String, String, String)> {
            if songs.is_empty() { return None; }
            let c: Vec<&(String, String, String, String, String)> = songs.iter().filter(|x| x.0 != last_song).collect();
            let x = if c.is_empty() { songs[rnd(songs.len())].clone() } else { c[rnd(c.len())].clone() };
            last_song = x.0.clone();
            Some(x)
        };
        let mk_np = |sg: &Option<(String, String, String, String, String)>, progress: bool, rnd: &mut dyn FnMut(usize) -> usize| -> Option<Value> {
            let x = sg.as_ref()?;
            let mut np = json!({"title": x.0, "artist": x.1, "album": x.2, "platform": x.3});
            if progress {
                let dur = 170 + rnd(71) as i64;
                let pos = 20 + rnd(101) as i64;
                let n = now as i64;
                np["duration"] = json!(dur);
                np["position"] = json!(pos);
                np["tsStart"] = json!(n - pos);
                np["tsEnd"] = json!(n - pos + dur);
            }
            Some(np)
        };
        let base = {
            let mut c = cfg.clone();
            c["showMusic"] = json!(true);
            c["musicWhileGaming"] = json!(true);
            c["freeCovers"] = json!(true);
            c
        };
        let with = |c: &Value, kv: &[(&str, Value)]| -> Value {
            let mut c = c.clone();
            for (k, v) in kv {
                c[*k] = v.clone();
            }
            c
        };
        let mut out: Vec<Value> = vec![];
        let n = now as i64;
        let mut add = |out: &mut Vec<Value>, kind: &str, am: (Option<Value>, Option<&'static str>), game: &str, np: &Option<Value>| {
            if let (Some(act), mood) = am {
                let name = act.get("name").and_then(|v| v.as_str()).unwrap_or("").to_string();
                let music = np.as_ref().map(|n| { let t = s(n, "title"); let a = s(n, "artist"); if a.is_empty() { t.to_string() } else { format!("{t} - {a}") } }).unwrap_or_default();
                let platform = np.as_ref().map(|n| s(n, "platform").to_string()).unwrap_or_default();
                out.push(json!({"activity": act, "mood": mood, "meta": {"kind": kind, "name": name, "game": game, "music": music, "platform": platform}}));
            }
        };
        let logo_of = |np: &Option<Value>, games: &mut Games| -> String { np.as_ref().map(|n| games.player_logo(s(n, "platform"))).unwrap_or_default() };
        let mk_game = |g: &(String, String, i64), rnd: &mut dyn FnMut(usize) -> usize| json!({"id": format!("ex:{}", g.0), "name": g.0, "icon": g.1, "start": n - (8 + rnd(83) as i64) * 60});
        let cover_of = |sg: &Option<(String, String, String, String, String)>| sg.as_ref().map(|x| x.4.clone()).unwrap_or_default();

        if !games.is_empty() {
            let g = pick_game(&mut rnd).unwrap();
            let sg = pick_song(&mut rnd);
            let np = mk_np(&sg, false, &mut rnd);
            let lg = logo_of(&np, &mut self.games);
            let c = with(&base, &[("showGameTotal", json!(false))]);
            add(&mut out, "game_music", build_free_activity(None, &c, np.as_ref(), Some(&mk_game(&g, &mut rnd)), &cover_of(&sg), n - 60, now, &lg, None), &g.0, &np);
            let g = pick_game(&mut rnd).unwrap();
            let sg = pick_song(&mut rnd);
            let np = mk_np(&sg, false, &mut rnd);
            let lg = logo_of(&np, &mut self.games);
            let c = with(&base, &[("showGameTotal", json!(true)), ("gameDetails", json!("")), ("gameState", json!(""))]);
            let total = g.2.max(3600 * (2 + rnd(299) as i64));
            add(&mut out, "game_total", build_free_activity(None, &c, np.as_ref(), Some(&mk_game(&g, &mut rnd)), &cover_of(&sg), n - 60, now, &lg, Some(total as f64)), &g.0, &np);
        }
        if !songs.is_empty() {
            let sg = pick_song(&mut rnd);
            let np = mk_np(&sg, true, &mut rnd);
            let lg = logo_of(&np, &mut self.games);
            add(&mut out, "music", build_free_activity(None, &base, np.as_ref(), None, &cover_of(&sg), n - 60, now, &lg, None), "", &np);
        }
        if b(cfg, "claudeEnabled", true) {
            let sg = pick_song(&mut rnd);
            let np = mk_np(&sg, false, &mut rnd);
            let lg = logo_of(&np, &mut self.games);
            let st = json!({"source": "code", "status": "working", "model": "Opus 5.5", "project": if en { "MyProject" } else { "MiProyecto" }, "subagents": 0, "sessions": 1});
            add(&mut out, "claude", build_free_activity(Some(&st), &base, np.as_ref(), None, &cover_of(&sg), n - 60, now, &lg, None), "", &np);
        }
        if !games.is_empty() {
            let g = pick_game(&mut rnd).unwrap();
            let sg = pick_song(&mut rnd);
            let np = mk_np(&sg, false, &mut rnd);
            let lg = logo_of(&np, &mut self.games);
            let c = with(&base, &[("gameDetails", json!("{game} · {time}")), ("gameState", json!("♪ {title} - {artist} · {platform}")), ("showGameTotal", json!(false))]);
            add(&mut out, "game_text", build_free_activity(None, &c, np.as_ref(), Some(&mk_game(&g, &mut rnd)), &cover_of(&sg), n - 60, now, &lg, None), &g.0, &np);
        }
        let label = cfg.get("buttonLabel").and_then(|v| v.as_str()).filter(|x| !x.is_empty()).unwrap_or("Descargar FreePresence").to_string();
        let url = cfg.get("buttonUrl").and_then(|v| v.as_str()).filter(|x| !x.is_empty()).unwrap_or("https://claude-presence.willig.workers.dev").to_string();
        let own = with(cfg, &[("ownName", json!("")), ("ownDetails", json!(if en { "My status" } else { "Mi estado" })), ("ownState", json!(if en { "Hanging out" } else { "Pasando el rato" })), ("showButton", json!(true)), ("buttonLabel", json!(label)), ("buttonUrl", json!(url)), ("showElapsed", json!(true))]);
        out.push(json!({"activity": crate::presence::build_own_activity(&own, n - 60), "mood": "own", "meta": {"kind": "custom", "name": "", "game": "", "music": "", "platform": ""}}));
        for i in (1..out.len()).rev() {
            let j = rnd(i + 1);
            out.swap(i, j);
        }
        Value::Array(out)
    }

    // ---------- datos para la interfaz ----------
    pub fn streak_summary(&self) -> crate::streak::Summary {
        self.streak.summary((self.hooks.now)())
    }

    /// Historial de juegos (pestaña Juegos); el filtro se recuerda en la configuración.
    pub fn game_stats(&mut self, rng: Option<&str>) -> crate::gamestats::Summary {
        if let Some(r) = rng.filter(|r| Some(*r) != self.cfg.get("gameRange").and_then(|v| v.as_str())) {
            self.cfg.update(&json!({"gameRange": r}));
        }
        let r = self.cfg.get("gameRange").and_then(|v| v.as_str()).unwrap_or("total").to_string();
        let steam = self.game_total_steam();
        self.stats.summary(10, &r, steam, (self.hooks.now)())
    }

    /// Artistas más escuchados y últimas canciones (pestaña Música); el filtro se recuerda.
    pub fn music_stats(&mut self, rng: Option<&str>) -> (crate::musicstats::Summary, Vec<crate::musicstats::ArtRequest>) {
        if let Some(r) = rng.filter(|r| Some(*r) != self.cfg.get("musicRange").and_then(|v| v.as_str())) {
            self.cfg.update(&json!({"musicRange": r}));
        }
        let r = self.cfg.get("musicRange").and_then(|v| v.as_str()).unwrap_or("week").to_string();
        let (sum, art) = self.music.summary(&r, 8, 8, (self.hooks.now)());
        for (key, name) in art {
            self.fetches.push(crate::fetch::Fetch::Art { key, name });
        }
        (sum, vec![])
    }

    /// Insignias por artista: (nombre, horas, dirección de la foto, archivo de la foto). Pide las fotos que falten.
    pub fn top_fans(&mut self, n: usize) -> Vec<(String, i64, String, String)> {
        let now = (self.hooks.now)();
        let fans = self.badges.as_ref().map(|b| b.top_fans(n)).unwrap_or_default();
        fans.into_iter()
            .map(|(name, hours)| {
                let (url, file, req) = self.music.fan_art(&name, now);
                if let Some((key, name)) = req {
                    self.fetches.push(crate::fetch::Fetch::Art { key, name });
                }
                (name, hours, url, file)
            })
            .collect()
    }

    /// Una descarga terminó.
    pub fn finish(&mut self, d: crate::fetch::Done) {
        match d {
            crate::fetch::Done::Icon { key, file } => self.stats.set_icon(&key, &file),
            crate::fetch::Done::Art { key, file, url } => self.music.set_art(&key, &file, &url),
        }
    }

    pub fn icons_dir(&self) -> Option<std::path::PathBuf> {
        self.stats.icons_dir().cloned()
    }

    pub fn art_dir(&self) -> Option<std::path::PathBuf> {
        self.music.art_dir().cloned()
    }

    /// Estadísticas de uso (Avanzado); el filtro se recuerda.
    pub fn usage_summary(&mut self, rng: Option<&str>) -> Value {
        if let Some(r) = rng.filter(|r| ["today", "week", "month", "year", "total"].contains(r) && Some(*r) != self.cfg.get("usageRange").and_then(|v| v.as_str())) {
            self.cfg.update(&json!({"usageRange": r}));
        }
        let r = self.cfg.get("usageRange").and_then(|v| v.as_str()).unwrap_or("week").to_string();
        let steam = self.game_total_steam();
        crate::usage::summary(&self.streak, &self.stats, &mut self.music, &r, (self.hooks.now)(), steam)
    }

    pub fn last_week(&self) -> Value {
        crate::usage::last_week(&self.streak, &self.stats, (self.hooks.now)())
    }

    /// Juegos del historial (nombre e icono) para elegir su privacidad en Avanzado.
    pub fn game_names(&self) -> Vec<(String, String)> {
        self.stats.summary(200, "total", false, (self.hooks.now)()).top.into_iter().map(|g| (g.name, g.icon)).collect()
    }

    pub fn clear_game_stats(&mut self) {
        self.stats.clear();
    }

    pub fn clear_music_stats(&mut self) {
        self.music.clear();
        if let Some(b) = self.badges.as_mut() {
            b.clear_fans();
        }
    }

    /// Guarda ya los historiales en disco (antes de exportar o importar una copia de seguridad).
    pub fn flush_data(&mut self) {
        let now = (self.hooks.now)();
        self.stats.close(now);
        self.music.close(now);
        self.streak.close(now);
    }

    /// Vuelve a leer los historiales del disco (tras importar una copia).
    pub fn reload_data(&mut self, dir: &str) {
        self.stats = GameStats::new(Some(dir));
        self.music = MusicStats::new(Some(dir));
        self.streak = Streak::new(Some(dir), 900.0);
        if self.badges.is_some() {
            self.badges = Some(crate::badges::Badges::new(Some(dir)));
        }
        self.cfg.reload();
    }

    /// Texto de diagnóstico: qué ve la app ahora mismo.
    pub fn diagnostics(&mut self, version: &str) -> String {
        let cfg = self.cfg.all();
        let en = self.cfg.lang() == "en";
        let l = |es: &'static str, e: &'static str| if en { e } else { es };
        let now = (self.hooks.now)();
        let ps = self.process_state(&cfg);
        let mut out: Vec<String> = vec![];
        out.push(format!("FreePresence v{version} · {}  {}", l("diagnóstico", "diagnostics"), chrono::Local::now().format("%Y-%m-%d %H:%M:%S")));
        out.push(format!("{} {} · {} {}", l("Revisión cada", "Check every"), cfg.get("updateSeconds").unwrap_or(&Value::Null), l("no molestar", "do not disturb"), if b(&cfg, "dndEnabled", false) { format!("{}–{}", s(&cfg, "dndFrom"), s(&cfg, "dndTo")) } else { l("no", "off").to_string() }));
        out.push(String::new());
        out.push(format!("{}: {}", l("Presencia activada", "Presence enabled"), b(&cfg, "enabled", true)));
        out.push(format!("{}: {}  {}", l("Discord conectado", "Discord connected"), self.rpc.connected(), self.rpc.user()));
        out.push(format!("{}: {}", l("Application ID en uso", "Application ID in use"), self.cfg.client_id()));
        out.push(String::new());
        out.push(format!("Claude Desktop: {}   Claude Code: {}   claude.ai: {}", ps.desktop, ps.cli, ps.web));
        out.push(l("Procesos 'claude':", "'claude' processes:").to_string());
        if ps.claude_procs.is_empty() {
            out.push(format!("  {}", l("(ninguno)", "(none)")));
        }
        for (n, pid, path) in &ps.claude_procs {
            out.push(format!("  {n} (PID {pid})  {}", if path.is_empty() { l("(sin acceso a la ruta)", "(path not accessible)") } else { path }));
        }
        out.push(String::new());
        out.push(l("Carpetas de transcripts:", "Transcript folders:").to_string());
        for (root, src) in crate::detect::transcript_roots(&cfg, &std::env::vars().collect()) {
            out.push(format!("  [{src}] {root}  {}={}", l("existe", "exists"), std::path::Path::new(&root).is_dir()));
        }
        let mut items = self.detector.recent_transcripts(&cfg, now - 6.0 * 3600.0);
        out.push(format!("{}: {}", l("Archivos modificados en las últimas 6 h", "Files modified in the last 6 h"), items.len()));
        items.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
        for (path, mt, src, _) in items.iter().take(5) {
            out.push(format!("  {} s {}  [{src}]  {path}", (now - mt) as i64, l("atrás", "ago")));
        }
        out.push(String::new());
        let np = if b(&cfg, "showMusic", false) { (self.hooks.media)(s(&cfg, "musicOnly"), cfg.get("musicApps")) } else { None };
        out.push(format!("{}{}", l("Música: ", "Music: "), np.map(|n| format!("{} - {}  [{}]", s(&n, "title"), s(&n, "artist"), s(&n, "platform"))).unwrap_or_else(|| l("nada sonando", "nothing playing").to_string())));
        out.push(String::new());
        let ps2 = ps.clone();
        let items = self.detector.recent_transcripts(&cfg, now - 6.0 * 3600.0);
        let st = self.detector.state_from(&cfg, now, &ps2, &items);
        out.push(format!("{}{}", l("Resultado: ", "Result: "), st.map(|c| c.as_value().to_string()).unwrap_or_else(|| l("no se detectó Claude", "Claude not detected").to_string())));
        out.join("\n")
    }

    // ---------- horas de Steam ----------
    /// Lee las horas de Steam del PC para los juegos ya registrados. Devuelve (ok, error, coincidencias, omitido).
    pub fn steam_sync(&mut self, force: bool, on_close: bool) -> (bool, String, usize, bool) {
        let now = (self.hooks.now)();
        let last = self.cfg.get("steamSyncAt").and_then(|v| v.as_f64());
        if !steam_due(last, now, force, if on_close { Some(STEAM_CLOSE_GAP) } else { None }) {
            return (true, String::new(), 0, true);
        }
        let names = self.stats.names();
        if names.is_empty() {
            return (false, "nogames".into(), 0, false);
        }
        let dir = self.steam_dir.clone().or_else(crate::winsys::steam_path);
        let Some(dir) = dir else { return (false, "nosteam".into(), 0, false) };
        let r = crate::steam::read_hours(&names, std::path::Path::new(&dir));
        if r.ok {
            self.stats.set_steam(&r.matches);
            self.cfg.update(&json!({"steamSyncAt": now as i64}));
        }
        (r.ok, r.error.to_string(), r.matches.len(), false)
    }

    /// Conecta (lee ya) o desconecta Steam.
    pub fn steam_connect(&mut self, on: bool) -> (bool, String, usize, bool) {
        if !on {
            self.cfg.update(&json!({"steamConnected": false}));
            return (true, String::new(), 0, false);
        }
        let already = b(&self.cfg.all(), "steamConnected", false);
        let r = self.steam_sync(!already, false);
        if r.0 || r.1 == "nogames" {
            self.cfg.update(&json!({"steamConnected": true}));
        }
        r
    }

    /// ¿Hay que releer Steam en segundo plano? (conectado y toca; la app lo ejecuta en un hilo)
    pub fn steam_auto_due(&self) -> bool {
        let c = self.cfg.all();
        b(&c, "steamConnected", false) && steam_due(c.get("steamSyncAt").and_then(|v| v.as_f64()), (self.hooks.now)(), false, None)
    }

    fn steam_on_close(&mut self, game_open: bool) {
        let had = self.had_game;
        self.had_game = game_open;
        if had && !game_open && b(&self.cfg.all(), "steamConnected", false) {
            self.steam_after = Some(STEAM_CLOSE_DELAY);
        }
    }

    /// Cierra y guarda los historiales (la app se apaga).
    pub fn stop(&mut self) {
        self.clear_presence("stopped", false);
        self.rpc.close();
        let now = (self.hooks.now)();
        self.stats.close(now);
        self.music.close(now);
        self.streak.close(now);
    }

    pub fn song_label(np: Option<&Value>) -> String {
        song(np)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};

    #[derive(Default)]
    struct Log {
        updates: Vec<Value>,
        clears: u32,
    }
    struct FakeRpc {
        log: Arc<Mutex<Log>>,
        up: bool,
    }
    impl Rpc for FakeRpc {
        fn connected(&self) -> bool { self.up }
        fn user(&self) -> String { "u".into() }
        fn client_id(&self) -> String { "1576699801616121926".into() }
        fn connect(&mut self, _c: &str) { self.up = true; }
        fn update(&mut self, a: &Value) -> bool { self.log.lock().unwrap().updates.push(a.clone()); true }
        fn clear(&mut self) { self.log.lock().unwrap().clears += 1; }
        fn close(&mut self) { self.up = false; }
    }

    fn make(np: Option<Value>, patch: Value) -> (Service, Arc<Mutex<Log>>) {
        let dir = std::env::temp_dir().join(format!("fp_svc_{}_{}", std::process::id(), rand_id()));
        std::fs::create_dir_all(&dir).unwrap();
        let dd = dir.to_str().unwrap().to_string();
        let mut cfg = Config::new(Some(&format!("{dd}/config.json")));
        cfg.update(&json!({"freeCovers": false, "detectCode": false, "detectWork": false, "onlineCounter": false}));
        cfg.update(&patch);
        let (games, _) = Games::new(&dd, &format!("{dd}/no-epic"), 0.0);
        let log = Arc::new(Mutex::new(Log::default()));
        let hooks = Hooks {
            now: Box::new(|| 1_700_000_000.0),
            media: Box::new(move |_, _| np.clone()),
            processes: Box::new(Vec::new),
            exe_of: Box::new(|_, _| String::new()),
            cmdline_of: Box::new(|_| vec![]),
            windows: Box::new(Vec::new),
            visible_pids: Box::new(|| None),
            battery: Box::new(|| None),
        };
        let svc = Service::new(cfg, Detector::new(Default::default()), games, GameStats::new(None), MusicStats::new(None), Streak::new(None, 60.0), Box::new(FakeRpc { log: log.clone(), up: false }), hooks);
        (svc, log)
    }

    fn rand_id() -> u128 {
        std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
    }

    fn song() -> Value {
        json!({"title": "Canción", "artist": "Ana", "album": "Disco", "platform": "other", "app": "x", "position": 20.0, "duration": 200.0})
    }

    #[test]
    fn sin_nada_se_limpia_y_con_musica_se_envia() {
        let (mut s, log) = make(None, json!({"showMusic": true}));
        s.tick();
        assert_eq!(s.rt["code"], "nothing");
        assert!(log.lock().unwrap().updates.is_empty());
        let (mut s, log) = make(Some(song()), json!({"showMusic": true}));
        s.tick();
        s.tick(); // igual: no se reenvía
        assert_eq!(s.rt["code"], "active");
        let l = log.lock().unwrap();
        assert_eq!(l.updates.len(), 1);
        assert_eq!(l.updates[0]["details"], "Canción");
        assert_eq!(l.updates[0]["activity_type"], 2);
        assert_eq!(l.updates[0]["end"].as_i64().unwrap() - l.updates[0]["start"].as_i64().unwrap(), 200);
        assert_eq!(s.rt["layers"]["music"], "Canción - Ana");
    }

    #[test]
    fn pausa_y_no_molestar_no_muestran_nada() {
        let (mut s, log) = make(Some(song()), json!({"showMusic": true}));
        s.tick();
        s.cfg.update(&json!({"enabled": false}));
        s.tick();
        assert_eq!(s.rt["code"], "paused");
        assert_eq!(log.lock().unwrap().clears, 1);
        assert!(!s.rpc.connected());
        let (mut s, log) = make(Some(song()), json!({"showMusic": true, "dndEnabled": true, "dndFrom": "00:00", "dndTo": "23:59"}));
        s.tick();
        assert_eq!(s.rt["code"], "dnd");
        assert!(log.lock().unwrap().updates.is_empty());
    }

    #[test]
    fn solo_la_primera_hora_del_ano() {
        use chrono::{Local, TimeZone};
        let at = |m, d, h| Local.with_ymd_and_hms(2027, m, d, h, 30, 0).unwrap().timestamp() as f64;
        assert!(new_year_hour(at(1, 1, 0)) && !new_year_hour(at(1, 1, 1)) && !new_year_hour(at(12, 31, 0)));
    }

    #[test]
    fn a_medianoche_saluda_aunque_no_haya_nada() {
        use chrono::{Local, TimeZone};
        let (mut s, log) = make(None, json!({}));
        let t = Local.with_ymd_and_hms(2027, 1, 1, 0, 10, 0).unwrap().timestamp() as f64;
        s.hooks.now = Box::new(move || t);
        s.tick();
        assert_eq!(s.rt["code"], "active");
        let act = log.lock().unwrap().updates[0].clone();
        assert_eq!((&act["name"], &act["details"], &act["state"]), (&json!("Año Nuevo"), &json!("Feliz Año"), &json!("Celebrando Año Nuevo")));
        s.hooks.now = Box::new(move || t + 3600.0);
        s.tick();
        assert_eq!(s.rt["code"], "nothing");
    }

    #[test]
    fn con_juego_se_conserva_el_juego_y_cambia_lo_demas() {
        let game = json!({"name": "Minecraft", "icon": "https://x/i.png", "start": 100});
        let a = crate::presence::build_season(&json!({}), "newyear", 5, Some(&game), None);
        assert_eq!((&a["name"], &a["large_image"], &a["start"]), (&json!("Minecraft"), &json!("https://x/i.png"), &json!(100)));
        assert_eq!(a["small_image"], json!(crate::presence::NEW_YEAR_LOGO));
        assert_eq!(a["state"], "Celebrando Año Nuevo");
        let m = crate::presence::build_season(&json!({}), "newyear", 5, None, Some(&song()));
        assert_eq!((&m["details"], &m["state"], &m["name"]), (&json!("Feliz Año 🎆"), &json!("♪ Canción – Ana"), &json!("Año Nuevo")));
    }

    #[test]
    fn interval_se_alarga_en_reposo() {
        let (mut s, _l) = make(None, json!({"updateSeconds": 5}));
        assert_eq!(s.interval(), 5.0);
        for _ in 0..6 {
            s.tick();
        }
        assert_eq!(s.interval(), 15.0);
    }
}

#[cfg(test)]
mod steam_tests {
    use super::*;

    #[test]
    fn cuando_toca_leer_steam() {
        assert!(steam_due(Some(0.0), 100.0, false, None) && steam_due(None, 100.0, false, None));
        assert!(!steam_due(Some(1000.0), 1000.0 + 299.0, false, None) && steam_due(Some(1000.0), 1300.0, false, None));
        assert!(!steam_due(Some(1000.0), 1019.0, false, Some(STEAM_CLOSE_GAP)) && steam_due(Some(1000.0), 1020.0, false, Some(STEAM_CLOSE_GAP)));
        assert!(steam_due(Some(1000.0), 1010.0, true, None) && steam_due(Some(5000.0), 100.0, false, None));
    }
}
