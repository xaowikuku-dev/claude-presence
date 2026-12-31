//! Plantillas y construcción de la actividad de Discord (igual que core/presence.py). Trabaja con serde_json::Value.
use crate::config::{DEFAULT_LARGE_IMAGE};
use regex::Regex;
use serde_json::{json, Map, Value};
use std::sync::OnceLock;

pub const NO_COVER_IMAGE: &str = "https://claude-presence.willig.workers.dev/img/sin_portada.png";
/// Mando gris con «?»: sin nada activo, o un juego sin logo.
pub const IDLE_IMAGE: &str = "https://claude-presence.willig.workers.dev/img/sin_actividad.png";
const NATIVE: [&str; 4] = ["zenless zone zero", "genshin impact", "honkai: star rail", "honkai impact 3rd"];

fn re(p: &'static str, cell: &'static OnceLock<Regex>) -> &'static Regex {
    cell.get_or_init(|| Regex::new(p).unwrap())
}

fn s(v: &Value, k: &str) -> String {
    match v.get(k) {
        Some(Value::String(x)) => x.clone(),
        Some(Value::Null) | None => String::new(),
        Some(Value::Bool(b)) => if *b { "True".into() } else { "False".into() },
        Some(o) => o.to_string(),
    }
}

fn truthy(v: Option<&Value>) -> bool {
    match v {
        None | Some(Value::Null) => false,
        Some(Value::Bool(b)) => *b,
        Some(Value::Number(n)) => n.as_f64().map(|f| f != 0.0).unwrap_or(true),
        Some(Value::String(x)) => !x.is_empty(),
        Some(Value::Array(a)) => !a.is_empty(),
        Some(Value::Object(o)) => !o.is_empty(),
    }
}

fn flag(cfg: &Value, k: &str, default: bool) -> bool {
    match cfg.get(k) {
        None => default,
        v => truthy(v),
    }
}

fn clip(t: &str, n: usize) -> String {
    t.chars().take(n).collect()
}

fn lang_en(cfg: &Value) -> bool {
    cfg.get("ui").and_then(|u| u.get("lang")).and_then(|l| l.as_str()) == Some("en")
}

pub fn expand_template(tpl: &str, vars: &Map<String, Value>) -> String {
    static VAR: OnceLock<Regex> = OnceLock::new();
    static WS: OnceLock<Regex> = OnceLock::new();
    static DOTS: OnceLock<Regex> = OnceLock::new();
    let t = re(r"\{(\w+)\}", &VAR).replace_all(tpl, |c: &regex::Captures| {
        let v = vars.get(&c[1]);
        if truthy(v) { match v.unwrap() { Value::String(x) => x.clone(), o => o.to_string() } } else { String::new() }
    });
    let t = re(r"\s{2,}", &WS).replace_all(&t, " ").trim().to_string();
    let t = re(r"\s·(\s·)+", &DOTS).replace_all(&t, " ·").to_string();
    t.trim_matches(|c: char| " ·-|".contains(c)).to_string()
}

pub fn get_mood(source: &str, status: &str, subagents: i64, start_unix: i64, now: f64) -> &'static str {
    if source == "web" {
        return "web";
    }
    if now - (start_unix as f64) < 20.0 && source != "desktop" {
        return "hello";
    }
    if subagents > 0 {
        return "subagents";
    }
    match status {
        "working" => "working",
        "idle" => "idle",
        _ => "open",
    }
}

fn mood_key(m: &str) -> &'static str {
    match m {
        "hello" => "smallHello",
        "subagents" => "smallSubagents",
        "working" => "smallWorking",
        "idle" => "smallIdle",
        "web" => "smallWeb",
        _ => "smallOpen",
    }
}

pub fn fmt_duration(seconds: f64) -> String {
    let mins = (seconds.max(0.0) as i64) / 60;
    let (h, m) = (mins / 60, mins % 60);
    if h > 0 {
        return if m > 0 { format!("{h} h {m} min") } else { format!("{h} h") };
    }
    if m > 0 { format!("{m} min") } else { "<1 min".into() }
}

pub fn fmt_total(seconds: f64, en: bool) -> String {
    let mins = (seconds.max(0.0) as i64) / 60;
    let h = mins / 60;
    let body = if h > 0 { format!("{h} h") } else { format!("{mins} min") };
    body + if en { " total" } else { " en total" }
}

pub fn platform_name(key: &str, en: bool) -> String {
    match key {
        "browser" => if en { "Browser" } else { "Navegador" }.into(),
        "other" => if en { "Other app" } else { "Otra app" }.into(),
        "apple" => "Apple Music".into(),
        "spotify" => "Spotify".into(),
        "youtube" => "YouTube Music".into(),
        "deezer" => "Deezer".into(),
        "tidal" => "TIDAL".into(),
        "amazon" => "Amazon Music".into(),
        o => o.into(),
    }
}

/// La imagen que puso el usuario; si no cambió la de por defecto, el mando gris.
fn idle_image(cfg: &Value) -> String {
    let li = s(cfg, "largeImage").trim().to_string();
    if !li.is_empty() && li != DEFAULT_LARGE_IMAGE { li } else { IDLE_IMAGE.into() }
}

fn claude_large_image(cfg: &Value) -> String {
    let li = s(cfg, "largeImage").trim().to_string();
    if !li.is_empty() && li != DEFAULT_LARGE_IMAGE { li } else { "claude".into() }
}

fn music_text(np: Option<&Value>, platform: &str) -> String {
    let Some(np) = np.filter(|n| truthy(n.get("title"))) else { return String::new() };
    let mut t = format!("♪ {}", s(np, "title"));
    if truthy(np.get("artist")) {
        t += &format!(" - {}", s(np, "artist"));
    }
    if !platform.is_empty() {
        t += &format!(" · {platform}");
    }
    t
}

fn http(u: &str) -> bool {
    u.starts_with("http://") || u.starts_with("https://")
}

fn button(cfg: &Value) -> Option<Value> {
    let mut list = vec![];
    if flag(cfg, "showButton", true) && truthy(cfg.get("buttonLabel")) && http(&s(cfg, "buttonUrl")) {
        list.push(json!({"label": clip(&s(cfg, "buttonLabel"), 32), "url": s(cfg, "buttonUrl")}));
    }
    // «Mi perfil»: solo con el perfil público encendido
    if flag(cfg, "showProfileButton", true) && http(&s(cfg, "profileUrl")) {
        list.push(json!({"label": if lang_en(cfg) { "My profile" } else { "Mi perfil" }, "url": s(cfg, "profileUrl")}));
    }
    (!list.is_empty()).then(|| Value::Array(list))
}

fn cut(t: &str) -> String {
    let t = t.trim();
    if t.chars().count() >= 2 { clip(t, 128) } else { String::new() }
}

fn app_name(cfg: &Value, source: &str) -> String {
    let k = match source { "code" => "nameCode", "work" => "nameWork", "desktop" => "nameDesktop", "web" => "nameWeb", _ => return "Claude".into() };
    s(cfg, k)
}

fn clean(act: Map<String, Value>) -> Value {
    Value::Object(act.into_iter().filter(|(_, v)| !(v.is_null() || v.as_str() == Some(""))).collect())
}

fn vars(pairs: &[(&str, String)]) -> Map<String, Value> {
    pairs.iter().map(|(k, v)| (k.to_string(), Value::String(v.clone()))).collect()
}

/// st: {source,status,model,project,subagents,sessions}. Devuelve (actividad, ánimo).
pub fn build_activity(st: &Value, cfg: &Value, now_playing: Option<&Value>, start_unix: i64, now: f64) -> (Value, &'static str) {
    let source = s(st, "source");
    let app = app_name(cfg, &source);
    let status_text = match s(st, "status").as_str() {
        "working" => s(cfg, "statusWorking"),
        "idle" => s(cfg, "statusIdle"),
        _ => s(cfg, "statusOpen"),
    };
    let n = st.get("subagents").and_then(|x| x.as_i64()).unwrap_or(0);
    let en = lang_en(cfg);
    let word = format!("{}{}", if en { "subagent" } else { "subagente" }, if n > 1 { "s" } else { "" });
    let sub = if n > 0 { format!("+{n} {word}") } else { String::new() };
    let mood = get_mood(&source, &s(st, "status"), n, start_unix, now);
    let np = now_playing.filter(|_| flag(cfg, "showMusic", false));
    let plat = np.map(|n| platform_name(&{ let p = s(n, "platform"); if p.is_empty() { "other".into() } else { p } }, en)).unwrap_or_default();
    let np_plat = np.map(|n| s(n, "platform")).unwrap_or_default();
    let mtxt = music_text(np, if flag(cfg, "musicPlatform", true) && !np_plat.is_empty() && np_plat != "other" { &plat } else { "" });
    let g = |k: &str| np.map(|n| s(n, k)).unwrap_or_default();
    let sessions = st.get("sessions").filter(|v| truthy(Some(v))).map(|v| match v { Value::String(x) => x.clone(), o => o.to_string() }).unwrap_or_default();
    let v = vars(&[
        ("title", g("title")), ("artist", g("artist")), ("album", g("album")), ("music", mtxt.clone()), ("platform", plat.clone()),
        ("app", app.clone()),
        ("model", if flag(cfg, "showModel", false) { s(st, "model") } else { String::new() }),
        ("project", if flag(cfg, "showProject", false) { s(st, "project") } else { String::new() }),
        ("status", status_text), ("subagents", sub), ("sessions", sessions),
    ]);
    let details = expand_template(&s(cfg, "details"), &v);
    let mut state = expand_template(&s(cfg, "state"), &v);
    if !mtxt.is_empty() {
        let line = expand_template(&s(cfg, "musicLine"), &v);
        if !line.is_empty() {
            state = format!("{state} · {line}").trim_matches(|c: char| " ·".contains(c)).to_string();
        }
    }
    let mut act = Map::new();
    act.insert("activity_type".into(), json!(cfg.get("activityType").and_then(|x| x.as_i64()).unwrap_or(0)));
    if details.chars().count() >= 2 {
        act.insert("details".into(), json!(clip(&details, 128)));
    }
    if state.chars().count() >= 2 {
        act.insert("state".into(), json!(clip(&state, 128)));
    }
    if flag(cfg, "showElapsed", false) {
        act.insert("start".into(), json!(start_unix));
    }
    act.insert("large_image".into(), json!(claude_large_image(cfg)));
    let mut hover = s(cfg, "largeText");
    if flag(cfg, "musicInHover", false) && !mtxt.is_empty() {
        hover = mtxt;
    }
    if hover.chars().count() >= 2 {
        act.insert("large_text".into(), json!(clip(&hover, 128)));
    }
    let small = s(cfg, mood_key(mood));
    if flag(cfg, "showSmall", false) && !small.is_empty() {
        act.insert("small_image".into(), json!(small));
        if app.chars().count() >= 2 {
            act.insert("small_text".into(), json!(app));
        }
    }
    if let Some(b) = button(cfg) {
        act.insert("buttons".into(), b);
    }
    (Value::Object(act), mood)
}

pub const NEW_YEAR_IMAGE: &str = "https://claude-presence.willig.workers.dev/img/anionuevo.png?v=2";
pub const NEW_YEAR_LOGO: &str = "https://claude-presence.willig.workers.dev/img/anionuevo_logo.png?v=2";

/// Presence de la primera hora del año: sustituye a cualquier otra. Con un juego abierto se conservan su nombre,
/// su imagen y su contador; cambian los textos y el logo pequeño. Con música, la segunda línea es la canción.
pub fn build_season(cfg: &Value, season: &str, start_unix: i64, game: Option<&Value>, np: Option<&Value>) -> Value {
    let en = lang_en(cfg);
    // (nombre, línea 1, línea 2, adorno) en el idioma de la app
    let (name, details, state, mark) = match (season, en) {
        ("halloween", false) => ("Halloween", "Feliz Halloween", "Celebrando Halloween", "🎃"),
        ("halloween", true) => ("Halloween", "Happy Halloween", "Celebrating Halloween", "🎃"),
        ("xmas", false) => ("Navidad", "Feliz Navidad", "Celebrando la Navidad", "🎄"),
        ("xmas", true) => ("Christmas", "Merry Christmas", "Celebrating Christmas", "🎄"),
        ("valentine", false) => ("San Valentín", "Feliz San Valentín", "Celebrando el amor", "💗"),
        ("valentine", true) => ("Valentine's Day", "Happy Valentine's Day", "Celebrating love", "💗"),
        (_, false) => ("Año Nuevo", "Feliz Año", "Celebrando Año Nuevo", "🎆"),
        _ => ("New Year", "Happy New Year", "Celebrating New Year", "🎆"),
    };
    let (image, logo) = if season == "newyear" {
        (NEW_YEAR_IMAGE.to_string(), NEW_YEAR_LOGO.to_string())
    } else {
        let u = format!("https://claude-presence.willig.workers.dev/img/{season}.png");
        (u.clone(), u)
    };
    let mut act = json!({
        "activity_type": 0, "name": name, "start": start_unix, "details": details, "state": state,
        "large_image": image, "large_text": name, "small_image": logo, "small_text": "FreePresence",
    });
    let song = np.filter(|n| !s(n, "title").is_empty()).map(|n| {
        let artist = s(n, "artist");
        if artist.is_empty() { s(n, "title") } else { format!("{} – {artist}", s(n, "title")) }
    });
    if let Some(song) = song {
        act["details"] = json!(format!("{details} {mark}"));
        act["state"] = json!(clip(&format!("♪ {song}"), 128));
    }
    if let Some(g) = game.filter(|g| truthy(Some(g))) {
        let anon = truthy(g.get("anon"));
        let game_name = if anon { (if en { "a game" } else { "un juego" }).to_string() } else { cut(&s(g, "name")) };
        if !game_name.is_empty() {
            let icon = if anon { String::new() } else { s(g, "icon") };
            act["name"] = json!(game_name);
            act["large_text"] = json!(game_name);
            act["large_image"] = json!(if icon.is_empty() { idle_image(cfg) } else { icon });
            act["start"] = json!(g.get("start").and_then(|x| x.as_i64()).unwrap_or(start_unix));
        }
    }
    if let Some(b) = button(cfg) {
        act["buttons"] = b;
    }
    act
}

/// Texto propio (Personalizar).
pub fn build_own_activity(cfg: &Value, start_unix: i64) -> Value {
    let blank: Map<String, Value> = ["title", "artist", "album", "music", "platform", "app", "model", "project", "status", "subagents", "sessions"]
        .iter().map(|k| (k.to_string(), Value::String(String::new()))).collect();
    let mut details = cut(&expand_template(&s(cfg, "ownDetails"), &blank));
    let state = cut(&expand_template(&s(cfg, "ownState"), &blank));
    let mut name = cut(&s(cfg, "ownName"));
    if details.is_empty() && state.is_empty() && name.is_empty() {
        details = cut(&s(cfg, "largeText"));
    }
    // sin nombre propio, Discord mostraría el de la aplicación («FreePresence»): se llama «Sin nombre» / «No name»
    if name.is_empty() {
        name = (if lang_en(cfg) { "No name" } else { "Sin nombre" }).to_string();
    }
    let mut act = Map::new();
    act.insert("activity_type".into(), json!(cfg.get("activityType").and_then(|x| x.as_i64()).unwrap_or(0)));
    act.insert("name".into(), json!(name));
    act.insert("details".into(), json!(details));
    act.insert("state".into(), json!(state));
    if flag(cfg, "showElapsed", false) {
        act.insert("start".into(), json!(start_unix));
    }
    act.insert("large_image".into(), json!(idle_image(cfg)));
    act.insert("large_text".into(), json!(cut(&s(cfg, "largeText"))));
    if let Some(b) = button(cfg) {
        act.insert("buttons".into(), b);
    }
    clean(act)
}

pub fn has_native_presence(name: &str, cfg: &Value) -> bool {
    let n = name.trim().to_lowercase();
    let extra: Vec<String> = cfg.get("nativeGames").and_then(|a| a.as_array()).map(|a| a.iter().map(|x| s(&json!({"v": x}), "v").trim().to_lowercase()).filter(|x| !x.is_empty()).collect()).unwrap_or_default();
    !n.is_empty() && (NATIVE.iter().any(|k| n.contains(k)) || extra.iter().any(|k| n.contains(k.as_str())))
}

/// Presence Libre. game: {name, start, icon, anon}. Devuelve (actividad o None, ánimo o None).
#[allow(clippy::too_many_arguments)]
pub fn build_free_activity(st: Option<&Value>, cfg: &Value, now_playing: Option<&Value>, game: Option<&Value>, cover: &str,
                           start_unix: i64, now: f64, logo: &str, game_total: Option<f64>) -> (Option<Value>, Option<&'static str>) {
    let en = lang_en(cfg);
    let np = now_playing.filter(|n| flag(cfg, "showMusic", false) && truthy(n.get("title")));
    let g = |k: &str| np.map(|n| s(n, k)).unwrap_or_default();
    let song = np.map(|n| format!("{}{}", s(n, "title"), if truthy(n.get("artist")) { format!(" - {}", s(n, "artist")) } else { String::new() })).unwrap_or_default();
    let claude = st.filter(|x| truthy(Some(x))).map(|st| build_activity(st, cfg, now_playing, start_unix, now));
    let mut plat = String::new();
    if let Some(n) = np {
        let p = s(n, "platform");
        plat = platform_name(if p.is_empty() { "other" } else { &p }, en);
        if matches!(p.as_str(), "" | "other" | "browser") {
            plat = if en { "Music" } else { "Música" }.into();
        }
    }
    let large_default = |c: &Value| { let l = s(c, "largeImage"); if l.is_empty() { DEFAULT_LARGE_IMAGE.to_string() } else { l } };

    if let Some(game) = game.filter(|x| truthy(Some(x))) {
        let gnp = np.filter(|_| flag(cfg, "musicWhileGaming", true));
        let anon = truthy(game.get("anon"));
        let game_name = if anon { (if en { "a game" } else { "un juego" }).to_string() } else { let c = cut(&s(game, "name")); if c.is_empty() { "Game".into() } else { c } };
        let as_app = anon || s(cfg, "gameActivityName") == "app";
        let native = !anon && has_native_presence(&game_name, cfg);
        let game_total = if anon { None } else { game_total };
        let big = game_total.map(|t| t >= 60.0).unwrap_or(false);
        let start = game.get("start").and_then(|x| x.as_i64()).unwrap_or(0);
        let mut act = Map::new();
        act.insert("activity_type".into(), json!(0));
        act.insert("name".into(), json!(if as_app { "FreePresence".to_string() } else { game_name.clone() }));
        act.insert("start".into(), json!(start));
        let (own_d, own_s) = (s(cfg, "gameDetails").trim().to_string(), s(cfg, "gameState").trim().to_string());
        let gget = |k: &str| gnp.map(|n| s(n, k)).unwrap_or_default();
        let sv = |act: &mut Map<String, Value>, k: &str, v: String| { act.insert(k.into(), json!(v)); };
        if !own_d.is_empty() || !own_s.is_empty() {
            let gv = vars(&[
                ("game", game_name.clone()), ("time", fmt_duration(now - start as f64)),
                ("song", if gnp.is_some() { song.clone() } else { String::new() }), ("title", gget("title")), ("artist", gget("artist")),
                ("album", gget("album")), ("platform", if gnp.is_some() { plat.clone() } else { String::new() }),
                ("total", if big { fmt_total(game_total.unwrap(), en) } else { String::new() }),
            ]);
            sv(&mut act, "details", cut(&expand_template(&own_d, &gv)));
            sv(&mut act, "state", cut(&expand_template(&own_s, &gv)));
            if as_app && act["details"] == "" && act["state"] == "" {
                sv(&mut act, "details", cut(&format!("{}{}", if en { "Playing " } else { "Jugando " }, game_name)));
            }
        } else if native {
            let tot = if big { fmt_total(game_total.unwrap(), en) } else { String::new() };
            act.insert("name".into(), json!("FreePresence"));
            if let Some(n) = gnp {
                sv(&mut act, "details", cut(&format!("♪ {song}")));
                let parts: Vec<String> = [cut(&s(n, "album")), tot].into_iter().filter(|x| !x.is_empty()).collect();
                sv(&mut act, "state", cut(&parts.join(" · ")));
            } else {
                sv(&mut act, "details", cut(&if tot.is_empty() { format!("{}{}", if en { "Playing " } else { "Jugando " }, game_name) } else { tot }));
            }
        } else if as_app {
            sv(&mut act, "details", cut(&format!("{}{}", if en { "Playing " } else { "Jugando " }, game_name)));
            if gnp.is_some() {
                sv(&mut act, "state", cut(&format!("♪ {song}")));
            }
        } else if let Some(n) = gnp {
            sv(&mut act, "details", cut(&format!("♪ {song}")));
            if !cut(&s(n, "album")).is_empty() {
                sv(&mut act, "state", cut(&s(n, "album")));
            }
        }
        let own = !own_d.is_empty() || !own_s.is_empty();
        if !own && !anon && truthy(game.get("cloud")) {
            // juego en la nube: «en GeForce NOW» en la línea 1 y lo que había baja a la 2
            let first = act.get("details").and_then(|x| x.as_str()).filter(|x| x.starts_with('♪')).map(String::from);
            sv(&mut act, "details", if en { "on GeForce NOW" } else { "en GeForce NOW" }.into());
            if let Some(song) = first {
                sv(&mut act, "state", song);
            }
        }
        if !own && !native && flag(cfg, "showGameTotal", false) && big {
            let tot = fmt_total(game_total.unwrap(), en);
            let cur = act.get("state").and_then(|x| x.as_str()).unwrap_or("").to_string();
            sv(&mut act, "state", if cur.is_empty() { tot } else { cut(&format!("{cur} · {tot}")) });
        }
        let mood = claude.as_ref().map(|c| c.1).unwrap_or("game");
        if native && !own {
            let li = if gnp.is_some() && !cover.is_empty() { cover.to_string() } else { large_default(cfg) };
            sv(&mut act, "large_image", li);
            sv(&mut act, "large_text", match gnp { Some(n) => cut(&{ let a = s(n, "album"); if a.is_empty() { s(n, "title") } else { a } }), None => "FreePresence".into() });
            if gnp.is_some() && !logo.is_empty() {
                sv(&mut act, "small_image", logo.to_string());
                sv(&mut act, "small_text", cut(&plat));
            }
            if let Some(b) = button(cfg) {
                act.insert("buttons".into(), b);
            }
            return (Some(clean(act)), Some(mood));
        }
        let icon = if anon { String::new() } else { s(game, "icon") };
        sv(&mut act, "large_image", if icon.is_empty() { idle_image(cfg) } else { icon });
        sv(&mut act, "large_text", if anon { "FreePresence".into() } else { game_name.clone() });
        if gnp.is_some() && (!logo.is_empty() || !cover.is_empty()) {
            sv(&mut act, "small_image", if logo.is_empty() { cover.to_string() } else { logo.to_string() });
            sv(&mut act, "small_text", cut(&plat));
        }
        if let Some(b) = button(cfg) {
            act.insert("buttons".into(), b);
        }
        return (Some(clean(act)), Some(mood));
    }

    if let Some((mut c, mood)) = claude {
        let st = st.unwrap();
        let small = c.get("small_text").and_then(|x| x.as_str()).filter(|x| !x.is_empty()).map(|x| x.to_string()).unwrap_or_else(|| app_name(cfg, &s(st, "source")));
        if !cut(&small).is_empty() {
            c["name"] = json!(cut(&small));
        }
        return (Some(c), Some(mood));
    }

    if let Some(n) = np {
        let mut act = Map::new();
        act.insert("activity_type".into(), json!(2));
        act.insert("name".into(), json!(plat));
        act.insert("details".into(), json!(cut(&s(n, "title"))));
        if !logo.is_empty() {
            act.insert("small_image".into(), json!(logo));
            act.insert("small_text".into(), json!(plat));
        }
        if !cut(&g("artist")).is_empty() {
            act.insert("state".into(), json!(cut(&g("artist"))));
        }
        let li = if !cover.is_empty() { cover.to_string() } else if flag(cfg, "freeCovers", true) { NO_COVER_IMAGE.into() } else { large_default(cfg) };
        act.insert("large_image".into(), json!(li));
        if truthy(n.get("tsStart")) && truthy(n.get("tsEnd")) {
            act.insert("start".into(), json!(n["tsStart"].as_f64().unwrap_or(0.0) as i64));
            act.insert("end".into(), json!(n["tsEnd"].as_f64().unwrap_or(0.0) as i64));
        }
        let mut lt = { let a = cut(&g("album")); if a.is_empty() { cut(&s(n, "title")) } else { a } };
        if !cut(&g("lyric")).is_empty() {
            act.insert("state".into(), json!(cut(&format!("♪ {}", g("lyric")))));
            let parts: Vec<String> = [g("artist"), g("album")].into_iter().filter(|x| !x.is_empty()).collect();
            let c = cut(&parts.join(" — "));
            if !c.is_empty() {
                lt = c;
            }
        }
        if !lt.is_empty() {
            act.insert("large_text".into(), json!(lt));
        }
        if let Some(b) = button(cfg) {
            act.insert("buttons".into(), b);
        }
        return (Some(clean(act)), Some("music"));
    }

    if !flag(cfg, "hideWhenNothing", true) {
        return (Some(build_own_activity(cfg, start_unix)), Some("own"));
    }
    (None, None)
}

#[cfg(test)]
mod tests_imagen {
    use super::*;
    use serde_json::json;

    #[test]
    fn imagen_grande_por_defecto_es_el_mando_y_el_logo_azul_se_envia_si_se_elige() {
        let azul = "https://claude-presence.willig.workers.dev/img/freepresence.png";
        assert_eq!(idle_image(&json!({"largeImage": DEFAULT_LARGE_IMAGE})), IDLE_IMAGE);
        assert_eq!(idle_image(&json!({"largeImage": azul})), azul);
        assert_eq!(claude_large_image(&json!({"largeImage": DEFAULT_LARGE_IMAGE})), "claude");
    }

    #[test]
    fn texto_propio_sin_nombre_no_se_llama_freepresence() {
        let es = build_own_activity(&json!({"ownName": "", "ownDetails": "Hola"}), 0);
        assert_eq!(es["name"], "Sin nombre");
        let en = build_own_activity(&json!({"ownName": "", "ownDetails": "Hi", "ui": {"lang": "en"}}), 0);
        assert_eq!(en["name"], "No name");
        assert_eq!(build_own_activity(&json!({"ownName": "Mi nombre"}), 0)["name"], "Mi nombre");
    }
}
