//! Modo Libre: juegos abiertos (lista pública de Discord) y portadas (igual que core/games.py).
//! Sin hilos propios: el servicio llama a `refresh()` (descarga) cuando `needs_refresh` lo pide.
use crate::net;
use crate::steam::epic_match_exe;
use regex::Regex;
use serde_json::{json, Value};
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::OnceLock;
use unicode_normalization::{char::is_combining_mark, UnicodeNormalization};

const DETECTABLE_URL: &str = "https://discord.com/api/v9/applications/detectable";
const REFRESH_DAYS: f64 = 7.0;
const IGNORE: [&str; 26] = [
    "freepresence.exe", "claudepresence.exe", "claude.exe", "discord.exe", "discordcanary.exe", "discordptb.exe", "explorer.exe", "chrome.exe",
    "msedge.exe", "firefox.exe", "opera.exe", "brave.exe", "code.exe", "python.exe", "pythonw.exe", "node.exe", "java.exe", "javaw.exe",
    "steam.exe", "epicgameslauncher.exe", "applemusic.exe", "spotify.exe", "", "", "", "",
];

pub fn player_app_id(platform: &str) -> Option<u64> {
    Some(match platform {
        "apple" => 1108187390,
        "spotify" => 324684580,
        "youtube" => 1017492454,
        "deezer" => 292738169,
        "tidal" => 913943275,
        "amazon" => 510855668,
        _ => return None,
    })
}

/// Marca (en lugar del ejecutable) de un juego que corre en la nube.
pub const CLOUD_EXE: &str = "geforcenow";

/// Nombre del juego si el título de la ventana dice que corre en GeForce NOW («X en GeForce NOW»).
pub fn geforce_title(title: &str) -> Option<String> {
    let lower = title.to_lowercase();
    for mark in [" en geforce now", " on geforce now", " - geforce now"] {
        // to_lowercase puede cambiar el largo en bytes: se corta solo si cae en un límite de carácter
        if let Some(name) = lower.find(mark).and_then(|i| title.get(..i)).map(|n| n.trim().trim_end_matches('®').trim_end_matches('™').trim()) {
            if !name.is_empty() && name.chars().count() <= 80 {
                return Some(name.to_string());
            }
        }
    }
    None
}

pub fn exe_base(v: &str) -> String {
    v.trim().trim_matches('"').replace('\\', "/").rsplit('/').next().unwrap_or("").trim().to_lowercase()
}

/// {nombre_exe: [[id, nombre, sufijo_ruta], ...]} solo con ejecutables de Windows que no son lanzadores.
pub fn build_index(detectable: &Value) -> Value {
    let mut idx: serde_json::Map<String, Value> = serde_json::Map::new();
    for app in detectable.as_array().into_iter().flatten() {
        for ex in app.get("executables").and_then(|e| e.as_array()).into_iter().flatten() {
            if ex.get("os").and_then(|o| o.as_str()) != Some("win32") || ex.get("is_launcher").map(|v| v.as_bool().unwrap_or(v.as_i64().unwrap_or(0) != 0)).unwrap_or(false) {
                continue;
            }
            let path = ex.get("name").and_then(|n| n.as_str()).unwrap_or("").to_lowercase().replace('\\', "/");
            let path = path.trim_start_matches('>').to_string();
            let base = path.rsplit('/').next().unwrap_or("").to_string();
            if !base.ends_with(".exe") || IGNORE.contains(&base.as_str()) {
                continue;
            }
            let id = match app.get("id") { Some(Value::String(s)) => s.clone(), Some(o) => o.to_string(), None => continue };
            let name = app.get("name").and_then(|n| n.as_str()).unwrap_or("").to_string();
            idx.entry(base).or_insert_with(|| json!([])).as_array_mut().unwrap().push(json!([id, name, path]));
        }
    }
    Value::Object(idx)
}

pub fn match_process(idx: &Value, name: &str, exe_path: &str) -> Option<(String, String)> {
    let cands = idx.get(name.to_lowercase())?.as_array()?;
    if cands.is_empty() {
        return None;
    }
    let exe = exe_path.to_lowercase().replace('\\', "/");
    let f = |c: &Value, i: usize| c[i].as_str().unwrap_or("").to_string();
    if let Some(c) = cands.iter().find(|c| f(c, 2).contains('/') && exe.ends_with(&format!("/{}", f(c, 2)))) {
        return Some((f(c, 0), f(c, 1)));
    }
    let plain: Vec<&Value> = cands.iter().filter(|c| !f(c, 2).contains('/')).collect();
    let ids: HashSet<String> = plain.iter().map(|c| f(c, 0)).collect();
    if plain.len() == 1 || (!plain.is_empty() && ids.len() == 1) {
        return Some((f(plain[0], 0), f(plain[0], 1)));
    }
    None
}

fn re(p: &'static str, c: &'static OnceLock<Regex>) -> &'static Regex {
    c.get_or_init(|| Regex::new(p).unwrap())
}

/// Sin mayúsculas, tildes, paréntesis ni «feat.»: «Canción (feat. X) [Remix]» -> «cancion».
pub fn norm(text: &str) -> String {
    static A: OnceLock<Regex> = OnceLock::new();
    static B: OnceLock<Regex> = OnceLock::new();
    let t: String = text.to_lowercase().nfkd().filter(|c| !is_combining_mark(*c)).collect();
    let t = re(r"[\(\[][^\)\]]*[\)\]]", &A).replace_all(&t, " ").into_owned();
    let t = re(r"\b(feat|ft|featuring|with)\b.*$", &B).replace_all(&t, " ").into_owned();
    t.chars().filter(|c| c.is_alphanumeric()).collect()
}

/// Nombre sin el apellido de edición («X Ultimate Edition» -> «x»), ya normalizado.
fn base_title(name: &str) -> String {
    norm(&strip_edition(name))
}

fn strip_edition(name: &str) -> String {
    static E: OnceLock<Regex> = OnceLock::new();
    let t = name.to_lowercase().replace(['®', '™', '©'], "");
    re(r"[\s:\-–—]*\b(((ultimate|deluxe|standard|definitive|gold|complete|premium|enhanced)( edition)?)|game of the year( edition)?|goty( edition)?)\s*$", &E).replace(&t, "").into_owned()
}

/// (appid, miniatura) del resultado de Steam que se llama igual.
fn steam_match(r: &Value, want: &str) -> Option<(u64, String)> {
    r["items"].as_array()?.iter().find(|i| base_title(i["name"].as_str().unwrap_or("")) == want).and_then(|i| Some((i["id"].as_u64()?, i["tiny_image"].as_str().unwrap_or("").to_string())))
}

fn artist_parts(artist: &str) -> Vec<String> {
    static S: OnceLock<Regex> = OnceLock::new();
    re(r"\s*(?:,|&|;|/|\bx\b|\by\b|\band\b|\bfeat\.?|\bft\.?)\s*", &S).split(&artist.to_lowercase()).map(norm).filter(|n| !n.is_empty()).collect()
}

/// De los resultados de iTunes, la portada (512x512) del que coincide en título y artista; si ninguno, vacío.
pub fn pick_cover(items: &[Value], title: &str, artist: &str) -> String {
    let nt = norm(title);
    let wanted = artist_parts(artist);
    let (mut best, mut best_score) = (String::new(), 0);
    for it in items {
        let Some(art) = it.get("artworkUrl100").and_then(|a| a.as_str()).filter(|a| !a.is_empty()) else { continue };
        let score;
        if it.get("trackName").is_none() && it.get("artistName").is_none() {
            score = 1;
        } else {
            let g = |k: &str| norm(it.get(k).and_then(|v| v.as_str()).unwrap_or(""));
            let (tn, an) = (g("trackName"), g("artistName"));
            let mut s = 0;
            if !nt.is_empty() && tn == nt {
                s += 4;
            } else if !nt.is_empty() && !tn.is_empty() && (tn.contains(&nt) || nt.contains(&tn)) {
                s += 2;
            } else {
                continue;
            }
            if !wanted.is_empty() {
                if wanted.iter().any(|w| !an.is_empty() && (an.contains(w.as_str()) || w.contains(&an))) {
                    s += 3;
                } else {
                    continue;
                }
            } else {
                s += 1;
            }
            score = s;
        }
        if score > best_score {
            best = art.to_string();
            best_score = score;
        }
    }
    if best.is_empty() { best } else { best.replace("100x100bb", "512x512bb") }
}

pub struct Running {
    pub id: String,
    pub name: String,
    pub icon: String,
    pub start: i64,
    pub exe: String,
}

pub struct Games {
    dir: PathBuf,
    epic_dir: String,
    epic: (f64, Vec<(String, String, String)>),
    names: Option<HashMap<String, String>>,
    pub idx: Option<Value>,
    icons: serde_json::Map<String, Value>,
    covers: HashMap<String, String>,
    seen: HashMap<String, i64>,
}

fn read_json(p: &PathBuf) -> Option<Value> {
    let b = std::fs::read(p).ok()?;
    serde_json::from_slice(b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b)).ok()
}

impl Games {
    /// epic_dir vacío = carpeta por defecto de Epic. Devuelve también si hay que descargar la lista (no existe o es vieja).
    pub fn new(data_dir: &str, epic_dir: &str, now: f64) -> (Self, bool) {
        let dir = PathBuf::from(data_dir);
        let covers = read_json(&dir.join("covers_cache.json")).and_then(|v| v.as_object().cloned()).map(|o| o.into_iter().filter_map(|(k, v)| v.as_str().filter(|s| s.starts_with("https://")).map(|s| (k, s.to_string()))).collect()).unwrap_or_default();
        let icons = read_json(&dir.join("games_icons.json")).and_then(|v| v.as_object().cloned()).unwrap_or_default();
        let idx = read_json(&dir.join("games_index.json"));
        let age = std::fs::metadata(dir.join("games_index.json")).ok().and_then(|m| m.modified().ok()).and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| now - d.as_secs_f64());
        let need = idx.is_none() || age.map(|a| a > REFRESH_DAYS * 86400.0).unwrap_or(true);
        (Games { dir, epic_dir: epic_dir.to_string(), epic: (0.0, vec![]), names: None, idx, icons, covers, seen: HashMap::new() }, need)
    }

    fn save(&self, name: &str, data: &Value) {
        let _ = std::fs::create_dir_all(&self.dir);
        let p = self.dir.join(name);
        let tmp = p.with_extension("tmp");
        if std::fs::write(&tmp, data.to_string()).is_ok() {
            let _ = std::fs::rename(&tmp, &p);
        }
    }

    /// Descarga la lista de juegos de Discord (bloquea: llamar desde un hilo).
    pub fn refresh(&mut self) -> bool {
        let Some(d) = net::get_json(DETECTABLE_URL, 60) else { return false };
        let idx = build_index(&d);
        if idx.as_object().map(|o| o.is_empty()).unwrap_or(true) {
            return false;
        }
        self.save("games_index.json", &idx);
        self.idx = Some(idx);
        self.names = None;
        true
    }

    fn epic_games(&mut self, now: f64) -> Vec<(String, String, String)> {
        if now - self.epic.0 > 300.0 {
            let folder = if self.epic_dir.is_empty() {
                format!("{}/Epic/EpicGamesLauncher/Data/Manifests", std::env::var("ProgramData").unwrap_or_else(|_| r"C:\ProgramData".into()))
            } else {
                self.epic_dir.clone()
            };
            self.epic = (now, crate::steam::epic_load_manifests(&folder));
        }
        self.epic.1.clone()
    }

    fn match_epic(&mut self, epic: &[(String, String, String)], exe: &str) -> Option<(String, String)> {
        let (app, name) = epic_match_exe(epic, exe)?;
        if self.names.is_none() {
            if let Some(idx) = &self.idx {
                let mut m = HashMap::new();
                for (_, lst) in idx.as_object().into_iter().flatten() {
                    for e in lst.as_array().into_iter().flatten() {
                        m.insert(norm(e[1].as_str().unwrap_or("")), e[0].as_str().unwrap_or("").to_string());
                    }
                }
                self.names = Some(m);
            }
        }
        let gid = self.names.as_ref().and_then(|n| n.get(&norm(&name))).cloned();
        Some(gid.map(|g| (g, name.clone())).unwrap_or((format!("epic:{app}"), name)))
    }

    /// El juego abierto (con ventana visible), o None. `procs` = foto de procesos (pid, ppid, nombre); `exe_of` abre la ruta de un pid.
    pub fn running(&mut self, now: f64, procs: &[(u32, u32, String)], visible: Option<&HashSet<u32>>, exe_of: &mut dyn FnMut(u32, &str) -> String) -> Option<Running> {
        let idx = self.idx.clone().unwrap_or(json!({}));
        let epic = self.epic_games(now);
        if idx.as_object().map(|o| o.is_empty()).unwrap_or(true) && epic.is_empty() {
            return None;
        }
        let mut found: Option<((String, String), String)> = None;
        for (pid, _pp, pname) in procs {
            let known = idx.get(pname.to_lowercase()).is_some();
            let exe = if !epic.is_empty() || known { exe_of(*pid, pname) } else { String::new() };
            let mut m = match_process(&idx, pname, &exe);
            if m.is_none() && !epic.is_empty() {
                m = self.match_epic(&epic, &exe);
            }
            let Some(m) = m else { continue };
            if let Some(v) = visible {
                if !v.contains(pid) {
                    continue;
                }
            }
            found = Some((m, exe_base(pname)));
            break;
        }
        let Some(((gid, name), exe)) = found else {
            self.seen.clear();
            return None;
        };
        let icon = if gid.starts_with("epic:") { String::new() } else { self.icon(&gid) };
        let start = *self.seen.entry(gid.clone()).or_insert(now as i64);
        self.seen.retain(|k, _| *k == gid);
        Some(Running { id: gid, name, icon, start, exe })
    }

    /// Juego en la nube: se busca por nombre en la lista de Discord para ponerle su icono y,
    /// si no está o no tiene, se usa la portada de Steam.
    pub fn cloud(&mut self, name: &str, now: f64) -> Running {
        let want = norm(name);
        let base = base_title(name);
        let list = || self.idx.as_ref().and_then(|i| i.as_object()).into_iter().flat_map(|o| o.values()).flat_map(|l| l.as_array().into_iter().flatten());
        let title = |e: &Value| e[1].as_str().unwrap_or("").to_string();
        let found = list().find(|e| norm(&title(e)) == want).or_else(|| list().find(|e| base_title(&title(e)) == base)).map(|e| (e[0].as_str().unwrap_or("").to_string(), title(e)));
        let (id, name) = found.unwrap_or_else(|| (format!("gfn:{want}"), name.to_string()));
        let mut icon = if id.starts_with("gfn:") { String::new() } else { self.icon(&id) };
        if icon.is_empty() {
            icon = self.steam_cover(&name);
        }
        let start = *self.seen.entry(id.clone()).or_insert(now as i64);
        self.seen.retain(|k, _| *k == id);
        Running { id, name, icon, start, exe: CLOUD_EXE.into() }
    }

    /// Portada del juego en la tienda de Steam. Vacío si no está; sin red no se guarda, para reintentar.
    fn steam_cover(&mut self, name: &str) -> String {
        let want = base_title(name);
        let key = format!("steam:{want}");
        if let Some(v) = self.icons.get(&key) {
            return v.as_str().unwrap_or("").to_string();
        }
        if want.is_empty() {
            return String::new();
        }
        let term: String = strip_edition(name).bytes().map(|c| if c.is_ascii_alphanumeric() { (c as char).to_string() } else { format!("%{c:02X}") }).collect();
        let Some(r) = net::get_json(&format!("https://store.steampowered.com/api/storesearch/?term={term}&l=english&cc=us"), 8) else { return String::new() };
        let url = match steam_match(&r, &want) {
            None => String::new(),
            Some((id, small)) => {
                // La ficha da la portada grande; si falla, sirve la miniatura de la búsqueda.
                let info = net::get_json(&format!("https://store.steampowered.com/api/appdetails?appids={id}&filters=basic"), 8);
                info.and_then(|i| i[id.to_string()]["data"]["header_image"].as_str().map(str::to_string)).unwrap_or(small)
            }
        };
        self.icons.insert(key, json!(url));
        self.save("games_icons.json", &Value::Object(self.icons.clone()));
        url
    }

    pub fn icon(&mut self, gid: &str) -> String {
        if let Some(v) = self.icons.get(gid) {
            return v.as_str().unwrap_or("").to_string();
        }
        let Some(info) = net::get_json(&format!("https://discord.com/api/v9/applications/{gid}/rpc"), 10) else { return String::new() };
        let url = info.get("icon").and_then(|i| i.as_str()).filter(|i| !i.is_empty()).map(|i| format!("https://cdn.discordapp.com/app-icons/{gid}/{i}.png?size=512")).unwrap_or_default();
        self.icons.insert(gid.to_string(), json!(url));
        self.save("games_icons.json", &Value::Object(self.icons.clone()));
        url
    }

    /// Icono oficial de la app de música (App Store, vía iTunes Lookup). Vacío si no se conoce.
    pub fn player_logo(&mut self, platform: &str) -> String {
        if platform == "apple" {
            return "https://claude-presence.willig.workers.dev/img/apple-music-3.png".into();
        }
        let Some(app_id) = player_app_id(platform) else { return String::new() };
        let key = format!("player:{platform}");
        if let Some(v) = self.icons.get(&key) {
            return v.as_str().unwrap_or("").to_string();
        }
        let Some(r) = net::get_json(&format!("https://itunes.apple.com/lookup?id={app_id}"), 8) else { return String::new() };
        let url = r.get("results").and_then(|a| a.as_array()).and_then(|a| a.first()).and_then(|f| f.get("artworkUrl512")).and_then(|u| u.as_str()).unwrap_or("").to_string();
        self.icons.insert(key, json!(url));
        self.save("games_icons.json", &Value::Object(self.icons.clone()));
        url
    }

    /// Portada de la canción (iTunes Search); vacío si ninguno coincide.
    pub fn cover(&mut self, title: &str, artist: &str) -> String {
        let key = format!("{title}\n{artist}").to_lowercase();
        if let Some(c) = self.covers.get(&key) {
            return c.clone();
        }
        let q: String = format!("{title} {artist}").trim().bytes().map(|b| if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) { (b as char).to_string() } else if b == b' ' { "+".into() } else { format!("%{:02X}", b) }).collect();
        let Some(r) = net::get_json(&format!("https://itunes.apple.com/search?term={q}&entity=song&limit=15"), 8) else { return String::new() };
        let url = pick_cover(r.get("results").and_then(|a| a.as_array()).map(|v| v.as_slice()).unwrap_or(&[]), title, artist);
        if self.covers.len() > 600 {
            self.covers.clear();
        }
        self.covers.insert(key, url.clone());
        if !url.is_empty() {
            let m: serde_json::Map<String, Value> = self.covers.iter().filter(|(_, v)| !v.is_empty()).map(|(k, v)| (k.clone(), json!(v))).collect();
            self.save("covers_cache.json", &Value::Object(m));
        }
        url
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn indice_y_coincidencia_por_ejecutable() {
        let d = json!([{"id": 1, "name": "CS2", "executables": [{"os": "win32", "name": "cs2.exe"}, {"os": "win32", "name": "game/win64/cs2.exe"}, {"os": "linux", "name": "x"}]},
                       {"id": 2, "name": "L", "executables": [{"os": "win32", "name": "l.exe", "is_launcher": true}]}]);
        let idx = build_index(&d);
        assert!(idx.get("l.exe").is_none() && idx["cs2.exe"].as_array().unwrap().len() == 2);
        assert_eq!(match_process(&idx, "cs2.exe", r"D:\G\Game\Win64\cs2.exe"), Some(("1".into(), "CS2".into())));
        assert_eq!(match_process(&idx, "cs2.exe", r"D:\otro\cs2.exe"), Some(("1".into(), "CS2".into())));
        assert!(match_process(&idx, "nada.exe", "").is_none());
        assert_eq!(exe_base(r#""C:\x\Juego.EXE""#), "juego.exe");
    }

    #[test]
    fn portada_que_coincide_en_titulo_y_artista() {
        let items = vec![
            json!({"trackName": "Otra", "artistName": "Ana", "artworkUrl100": "https://a/100x100bb.jpg"}),
            json!({"trackName": "Canción (Remix)", "artistName": "Ana & Bo", "artworkUrl100": "https://b/100x100bb.jpg"}),
        ];
        assert_eq!(pick_cover(&items, "Cancion", "Ana"), "https://b/512x512bb.jpg");
        assert_eq!(pick_cover(&items, "Cancion", "Zed"), "");
        assert_eq!(norm("Canción (feat. X) [Remix]"), "cancion");
    }
}

#[cfg(test)]
mod cover_tests {
    use super::*;

    #[test]
    fn nombres_de_edicion_y_busqueda_en_steam() {
        assert_eq!(base_title("Forza Horizon 5 Ultimate Edition"), "forzahorizon5");
        assert_eq!(base_title("Cyberpunk 2077®: Ultimate Edition"), "cyberpunk2077");
        assert_eq!(base_title("Ultimate"), "");
        let r = json!({"items": [{"id": 1, "name": "Rust Soundtrack", "tiny_image": "a"}, {"id": 2, "name": "Rust", "tiny_image": "b"}]});
        assert_eq!(steam_match(&r, "rust"), Some((2, "b".to_string())));
    }

    #[test]
    #[ignore] // usa la red
    fn portada_real_de_steam() {
        let dir = std::env::temp_dir().join("fp_cover_test");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let (mut g, _) = Games::new(dir.to_str().unwrap(), "", 0.0);
        for n in ["Forza Horizon 5", "Cyberpunk 2077 Ultimate Edition"] {
            let url = g.cloud(n, 1.0).icon;
            println!("{n}: {url}");
            assert!(url.starts_with("https://"));
        }
    }
}
