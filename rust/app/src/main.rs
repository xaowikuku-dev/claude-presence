// FreePresence con Tauri: la misma interfaz (carpeta ui/) sobre el núcleo de Rust, sin Python.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use base64::Engine;
use fp_core::{config::Config, counter::Counter, detect::Detector, games::Games, gamestats::GameStats, musicstats::MusicStats, badges::Badges, notify::Notes, service::*, streak::Streak, winsys};
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

const VERSION: &str = env!("CARGO_PKG_VERSION");
const DEFAULT_CLIENT_ID: &str = "1576699801616121926";
const SUPPORT_URL: &str = "https://link.mercadopago.com.pe/followlog";
const REPO_URL: &str = "https://github.com/xaowikuku-dev/claude-presence";

struct App {
    svc: Mutex<Service>,
    counter: Mutex<Counter>,
    quit: Mutex<bool>,
    update: Mutex<Option<Value>>,
    update_checked: Mutex<bool>,
    updating: Mutex<bool>,
    welcome: Mutex<String>,
    intro: Mutex<bool>,
    events: Mutex<Vec<Value>>,
    /// último `extra` enviado al perfil, para no repetirlo
    sent_extra: Mutex<String>,
    notes: Mutex<Notes>,
    /// amigo con el chat abierto y a la vista (vacío si ninguno): su mensaje nuevo no suena
    chat_open: Mutex<String>,
}
type Shared = Arc<App>;

fn now() -> f64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs_f64()).unwrap_or(0.0)
}

// ---------- Discord de verdad ----------
fn build_service() -> (Service, bool) {
    let dir = fp_core::config::data_dir();
    let _ = std::fs::create_dir_all(&dir);
    let d = dir.to_string_lossy().to_string();
    let cfg = Config::new(Some(&format!("{d}/config.json")));
    let (games, need_refresh) = Games::new(&d, "", now());
    let mut cache = winsys::ExeCache::default();
    let hooks = Hooks {
        now: Box::new(now),
        media: Box::new(|only, apps| {
            let allowed: Vec<(String, bool)> = apps.and_then(|a| a.as_object()).map(|o| o.iter().map(|(k, v)| (k.clone(), v.as_bool().unwrap_or(true))).collect()).unwrap_or_default();
            fp_core::media::now_playing(only, &allowed).ok().flatten().map(|t| json!({"title": t.title, "artist": t.artist, "album": t.album, "app": t.app, "platform": t.platform, "position": t.position, "duration": t.duration}))
        }),
        processes: Box::new(|| winsys::snapshot().unwrap_or_default()),
        exe_of: Box::new(move |pid, name| cache.exe_of(pid, name)),
        cmdline_of: Box::new(|pid| vec![winsys::cmdline_of(pid)]),
        windows: Box::new(|| winsys::visible_windows().into_iter().filter_map(|(p, t)| t.map(|t| (p, t))).collect()),
        visible_pids: Box::new(|| Some(winsys::visible_windows().into_iter().map(|w| w.0).collect())),
        battery: Box::new(|| None),
    };
    let mut svc = Service::new(cfg, Detector::from_process_env(), games, GameStats::new(Some(&d)), MusicStats::new(Some(&d)), Streak::new(Some(&d), 900.0), Box::new(fp_core::discord::DiscordRpc::new()), hooks);
    svc.badges = Some(Badges::new(Some(&d)));
    svc.lyrics = Some(fp_core::lyrics::Lyrics::new(dir.join("lyrics")));
    (svc, need_refresh)
}

// ---------- imágenes: de archivo a data: URL (como hacía Python) ----------
fn data_url(dir: Option<&std::path::Path>, name: &str) -> String {
    let Some(dir) = dir else { return String::new() };
    if name.is_empty() || name.starts_with("data:") || name.starts_with("http") {
        return name.to_string();
    }
    let Ok(bytes) = std::fs::read(dir.join(name)) else { return String::new() };
    let mime = match name.rsplit('.').next().unwrap_or("") {
        "png" => "png",
        "webp" => "webp",
        _ => "jpeg",
    };
    format!("data:image/{mime};base64,{}", base64::engine::general_purpose::STANDARD.encode(bytes))
}

fn rows(list: &[fp_core::gamestats::Row], dir: Option<&std::path::Path>) -> Value {
    Value::Array(
        list.iter()
            .map(|r| json!({"name": r.name, "totalSeconds": r.total_seconds, "periodSeconds": r.period_seconds, "lastPlayed": r.last_played, "sessions": r.sessions, "icon": data_url(dir, &r.icon), "steamMinutes": r.steam_minutes}))
            .collect(),
    )
}

fn game_stats(svc: &mut Service, rng: Option<&str>) -> Value {
    let s = svc.game_stats(rng);
    let dir = svc.stats.icons_dir().cloned();
    let (steam, with_steam) = (svc.cfg.get("steamConnected").and_then(|v| v.as_bool()).unwrap_or(false), svc.game_total_steam());
    json!({"recent": rows(&s.recent, dir.as_deref()), "top": rows(&s.top, dir.as_deref()), "total": s.total, "count": s.count, "range": s.range, "steam": steam, "withSteam": with_steam})
}

fn music_stats(svc: &mut Service, rng: Option<&str>) -> Value {
    let (s, _art) = svc.music_stats(rng);
    let dir = svc.music.art_dir().cloned();
    json!({
        "artists": s.artists.iter().map(|a| json!({"name": a.name, "plays": a.plays, "seconds": a.seconds, "img": data_url(dir.as_deref(), &a.img)})).collect::<Vec<_>>(),
        "recent": s.recent.iter().map(|l| json!({"t": l.t, "artist": l.artist, "title": l.title, "album": l.album, "secs": l.secs, "cover": l.cover, "platform": l.platform})).collect::<Vec<_>>(),
        "total": s.total, "range": s.range,
    })
}

fn streak(svc: &Service) -> Value {
    let s = svc.streak_summary();
    json!({"current": s.current, "best": s.best, "todayDone": s.today_done, "todaySeconds": s.today_seconds, "minSeconds": s.min_seconds,
           "week": s.week.iter().map(|w| json!({"day": w.day, "on": w.on, "today": w.today, "future": w.future, "saved": w.saved, "lost": w.lost})).collect::<Vec<_>>()})
}

fn chrono_day() -> String {
    // AAAA-MM-DD en hora local, sin traer otra librería a la app
    let t = now() as i64;
    let tm = fp_core::config::local_day(t);
    tm
}

/// «data:image/png;base64,…» -> bytes del PNG.
fn png_bytes(v: &Value) -> Option<Vec<u8>> {
    let s = v.as_str()?;
    let b64 = s.strip_prefix("data:image/png;base64,")?;
    base64::engine::general_purpose::STANDARD.decode(b64).ok().filter(|b| b.len() < 20 * 1024 * 1024)
}

/// Anuncio de la 2.0: sale una vez, si ya había datos de una versión anterior. Se marca como visto solo cuando termina (intro_seen).
fn intro_pending(st: &Shared) -> bool {
    *st.intro.lock().unwrap()
}

fn arg<'a>(args: &'a Value, i: usize) -> &'a Value {
    args.get(i).unwrap_or(&Value::Null)
}

// ---------- lo que la interfaz llama (equivale a la clase Api de app.py) ----------
fn call(app: &AppHandle, st: &Shared, name: &str, args: &Value) -> Result<Value, String> {
    let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
    Ok(match name {
        "intro_seen" => {
            *st.intro.lock().unwrap() = false;
            let _ = std::fs::write(fp_core::config::data_dir().join("intro_2_0_visto"), "1");
            json!(true)
        }
        "get_state" => json!({
            "version": VERSION, "config": svc.cfg.all(), "runtime": svc.snapshot(), "defaultClientId": DEFAULT_CLIENT_ID,
            "supportUrl": SUPPORT_URL, "repoUrl": REPO_URL, "autostartReal": autostart_on(app), "update": st.update.lock().unwrap().clone(), "updateChecked": *st.update_checked.lock().unwrap(), "events": std::mem::take(&mut *st.events.lock().unwrap()),
            "welcome": if *st.intro.lock().unwrap() { String::new() } else { std::mem::take(&mut *st.welcome.lock().unwrap()) },
            "intro": intro_pending(st),
            "notif": notif_summary(st),
        }),
        "set_config" => {
            let patch = arg(args, 0).clone();
            let was_on = svc.cfg.get("enabled").and_then(|v| v.as_bool()).unwrap_or(true);
            let counted = svc.cfg.get("onlineCounter").cloned();
            let cfg = svc.cfg.update(&patch);
            if was_on && !cfg.get("enabled").and_then(|v| v.as_bool()).unwrap_or(true) {
                svc.clear_presence("paused", true);
            }
            if let Some(a) = patch.get("autostart").and_then(|v| v.as_bool()) {
                set_autostart(app, a);
            }
            svc.refresh();
            if ["profileApp", "profileGames", "profileArtists", "flameColor", "flameEffect", "profileFrame"].iter().any(|k| patch.get(*k).is_some()) {
                sync_badges_later(st);
            }
            if patch.get("privacyAck").is_some() || cfg.get("onlineCounter").cloned() != counted {
                let st = st.clone();
                std::thread::spawn(move || rank_sync(&st));
            }
            json!({"config": cfg})
        }
        "set_ui" => {
            let mut patch = arg(args, 0).as_object().cloned().unwrap_or_default();
            let lang = patch.remove("lang");
            if !patch.is_empty() {
                svc.cfg.update(&json!({"ui": patch}));
            }
            if let Some(l) = lang.as_ref().and_then(|l| l.as_str()) {
                svc.cfg.set_lang(l);
                svc.refresh();
            }
            json!({"config": svc.cfg.all()})
        }
        "get_global_hours" => {
            let mut c = st.counter.lock().unwrap();
            let enabled = c.enabled(&svc.cfg);
            match c.get(&mut svc.cfg, 120) {
                Some(Some(n)) => json!({"online": true, "enabled": enabled, "minutes": n.minutes, "hours": n.hours, "people": n.people, "myMinutes": svc.cfg.get("myMinutes").and_then(|v| v.as_i64()).unwrap_or(0)}),
                _ => json!({"online": false, "enabled": enabled}),
            }
        }
        "refresh" => {
            svc.refresh();
            json!(true)
        }
        "toggle_enabled" => {
            let on = !svc.cfg.get("enabled").and_then(|v| v.as_bool()).unwrap_or(true);
            svc.cfg.update(&json!({"enabled": on}));
            if !on {
                svc.clear_presence("paused", true);
            }
            svc.refresh();
            json!(on)
        }
        "test_sound" => {
            if arg(args, 0).as_str() == Some("badge") {
                play_badge(&svc.cfg);
                return Ok(json!(true));
            }
            play(&svc.cfg, arg(args, 0).as_str().filter(|e| ["update", "unlock", "streak", "disconnect", "connect", "on", "off"].contains(e)).unwrap_or("unlock"));
            json!(true)
        }
        "get_badges" => {
            refresh_badges(st, &mut svc);
            let games = game_seconds(&svc);
            let mut view = svc.badges.as_ref().map(|b| b.view(&games)).unwrap_or(Value::Null);
            if view.is_object() {
                let hidden = svc.cfg.get("gamePrivacy").cloned().unwrap_or(json!({}));
                let dir = svc.stats.icons_dir().cloned();
                view["games"] = Value::Array(svc.stats.top_games(&hidden, 8).into_iter().map(|g| json!({"name": g.0, "hours": g.1, "icon": if g.3.is_empty() { g.2 } else { data_url(dir.as_deref(), &g.3) }})).collect());
                let dir = svc.music.art_dir().cloned();
                view["artists"] = Value::Array(svc.top_fans(8).into_iter().map(|a| json!({"name": a.0, "hours": a.1, "icon": if a.3.is_empty() { a.2 } else { data_url(dir.as_deref(), &a.3) }})).collect());
            }
            view
        }
        "badge_show" => {
            let ids = arg(args, 0).as_array().map(|a| a.iter().filter_map(|x| x.as_str().map(String::from)).collect()).unwrap_or_default();
            if let Some(b) = svc.badges.as_mut() {
                b.set_show(ids);
            }
            sync_badges_later(st);
            json!(true)
        }
        "preview" => svc.preview(arg(args, 0)),
        "diagnostics" => json!(svc.diagnostics(VERSION)),
        "export_backup" => {
            use tauri_plugin_dialog::DialogExt;
            let name = format!("FreePresence-copia-{}.zip", chrono_day());
            let Some(dest) = app.dialog().file().add_filter("Zip", &["zip"]).set_file_name(name).blocking_save_file() else { return Ok(json!({"ok": false, "cancelled": true})) };
            let mut dest = dest.to_string();
            if !dest.to_lowercase().ends_with(".zip") {
                dest.push_str(".zip");
            }
            svc.flush_data();
            match fp_core::backup::export_zip(&fp_core::config::data_dir().to_string_lossy(), &dest, VERSION, now() as i64) {
                Ok(names) if names.is_empty() => json!({"ok": false, "error": "nodata", "files": []}),
                Ok(names) => json!({"ok": true, "files": names, "error": ""}),
                Err(e) => json!({"ok": false, "error": e.to_string(), "files": []}),
            }
        }
        "import_backup" => {
            use tauri_plugin_dialog::DialogExt;
            let Some(src) = app.dialog().file().add_filter("Zip", &["zip"]).blocking_pick_file() else { return Ok(json!({"ok": false, "cancelled": true})) };
            let files = match fp_core::backup::read_zip(&src.to_string()) {
                Ok(f) => f,
                Err(e) => return Ok(json!({"ok": false, "error": e})),
            };
            let dir = fp_core::config::data_dir().to_string_lossy().to_string();
            let keep: Vec<(&str, Value)> = ["anonId", "pendingMinutes"].iter().map(|k| (*k, svc.cfg.get(k).cloned().unwrap_or(Value::Null))).collect();
            svc.flush_data();
            let done = fp_core::backup::apply_import(&dir, &files).map_err(|e| e.to_string())?;
            svc.reload_data(&dir);
            let patch: serde_json::Map<String, Value> = keep.into_iter().filter(|(_, v)| !v.is_null()).map(|(k, v)| (k.to_string(), v)).collect();
            svc.cfg.update(&Value::Object(patch));
            let auto = svc.cfg.get("autostart").and_then(|v| v.as_bool()).unwrap_or(false);
            set_autostart(app, auto);
            svc.refresh();
            json!({"ok": true, "files": done, "config": svc.cfg.all()})
        }
        "save_png" => {
            use tauri_plugin_dialog::DialogExt;
            let Some(raw) = png_bytes(arg(args, 0)) else { return Ok(json!({"ok": false, "error": "bad"})) };
            let name: String = arg(args, 1).as_str().unwrap_or("FreePresence-resumen.png").chars().take(80).collect();
            let Some(dest) = app.dialog().file().add_filter("PNG", &["png"]).set_file_name(name).blocking_save_file() else { return Ok(json!({"ok": false, "cancelled": true})) };
            let mut dest = dest.to_string();
            if !dest.to_lowercase().ends_with(".png") {
                dest.push_str(".png");
            }
            match std::fs::write(dest, raw) {
                Ok(()) => json!({"ok": true}),
                Err(e) => json!({"ok": false, "error": e.to_string()}),
            }
        }
        "copy_png" => {
            let ok = png_bytes(arg(args, 0)).and_then(|raw| {
                let img = tauri::image::Image::from_bytes(&raw).ok()?;
                let data = arboard::ImageData { width: img.width() as usize, height: img.height() as usize, bytes: img.rgba().to_vec().into() };
                arboard::Clipboard::new().ok()?.set_image(data).ok()
            });
            json!({"ok": ok.is_some()})
        }
        "reset_config" => {
            let cfg = svc.cfg.reset();
            set_autostart(app, cfg.get("autostart").and_then(|v| v.as_bool()).unwrap_or(false));
            svc.refresh();
            json!({"config": cfg})
        }
        "connect_steam" => {
            let (ok, err, matched, skipped) = svc.steam_connect(arg(args, 0).as_bool().unwrap_or(true));
            let cfg = svc.cfg.all();
            json!({"ok": ok, "error": err, "matched": matched, "skipped": skipped, "config": cfg, "stats": game_stats(&mut svc, None)})
        }
        "get_game_stats" => game_stats(&mut svc, arg(args, 0).as_str()),
        "get_music_stats" => music_stats(&mut svc, arg(args, 0).as_str()),
        "get_lyrics" => svc.lyrics_state(arg(args, 0).as_str().unwrap_or("")),
        "release_lyrics" => {
            svc.release_lyrics();
            json!(true)
        }
        "clear_lyrics" => {
            svc.clear_lyrics();
            json!(true)
        }
        "clear_music_stats" => {
            svc.clear_music_stats();
            music_stats(&mut svc, None)
        }
        "get_song_of_day" => match svc.music.song_of_day(now()) {
            Some((title, artist, cover, plays, secs)) => json!({"title": title, "artist": artist, "cover": cover, "plays": plays, "secs": secs}),
            None => Value::Null,
        },
        // ---------- Top Minutos (se entra como anónimo, ver rank_sync; con nombre solo al iniciar sesión) ----------
        "rank_login" => {
            let mut c = st.counter.lock().unwrap();
            c.ensure_registered(&mut svc.cfg);
            let (id, url, n) = (c.anon_id(&mut svc.cfg), c.url.clone(), Counter::nonce());
            drop(c);
            drop(svc);
            let _ = tauri_plugin_opener::open_url(format!("{url}/auth/start?uid={id}&n={n}"), None::<&str>);
            json!({"nonce": n, "code": Counter::login_code(&n)})
        }
        "rank_status" => {
            let n = arg(args, 0).as_str().unwrap_or("").to_string();
            drop(svc);
            let r = Counter::new(VERSION, None).rank_call(&format!("/auth/status?n={}", n.chars().filter(|c| c.is_ascii_hexdigit()).collect::<String>()), None);
            let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
            match r {
                Some(r) if r["done"].as_bool().unwrap_or(false) && r["err"].as_str().unwrap_or("").is_empty() => {
                    // primera vez que se entra en esta PC: también se envían los juegos (se puede apagar en «Tus PCs»)
                    svc.cfg.update(&json!({"rankJoined": true, "rankAnon": false, "rankName": r["name"], "rankAvatar": r["avatar"], "syncGames": true}));
                    json!({"done": true, "ok": true, "name": r["name"], "avatar": r["avatar"]})
                }
                Some(r) if r["done"].as_bool().unwrap_or(false) => json!({"done": true, "ok": false, "err": r["err"]}),
                Some(r) => json!({"done": false, "gone": r["gone"]}),
                None => json!({"done": false, "offline": true}),
            }
        }
        "rank_join_anon" => {
            let mut c = st.counter.lock().unwrap();
            c.ensure_registered(&mut svc.cfg);
            let id = c.anon_id(&mut svc.cfg);
            drop(c);
            drop(svc);
            let r = Counter::new(VERSION, None).rank_call("/rank/join", Some(json!({"id": id})));
            let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
            if r.as_ref().map(|r| r["ok"].as_bool().unwrap_or(false)).unwrap_or(false) {
                svc.cfg.update(&json!({"rankJoined": true, "rankAnon": true, "rankName": "", "rankAvatar": ""}));
                json!({"ok": true})
            } else {
                json!({"ok": false})
            }
        }
        "rank_set" => {
            let action = arg(args, 0).as_str().unwrap_or("").to_string();
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            let r = Counter::new(VERSION, None).rank_call("/rank/me", Some(json!({"id": id, "action": action})));
            let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
            if r.as_ref().map(|r| r["ok"].as_bool().unwrap_or(false)).unwrap_or(false) {
                match action.as_str() {
                    "delete" => svc.cfg.update(&json!({"rankJoined": false, "rankAnon": false, "rankName": "", "rankAvatar": "", "profileUrl": "", "syncGames": false, "rankAuto": true, "rankHidden": false})),   // quien borra sus datos no vuelve a entrar solo
                    "leave" => svc.cfg.update(&json!({"rankJoined": false, "rankAnon": false, "rankName": "", "rankAvatar": "", "profileUrl": ""})),
                    "anon" => svc.cfg.update(&json!({"rankAnon": true})),
                    _ => svc.cfg.update(&json!({"rankAnon": false})),
                };
                json!({"ok": true, "config": svc.cfg.all()})
            } else {
                json!({"ok": false})
            }
        }
        "rank_get" => {
            let range = arg(args, 0).as_str().filter(|r| ["week", "month", "total"].contains(r)).unwrap_or("week").to_string();
            let joined = svc.cfg.get("rankJoined").and_then(|v| v.as_bool()).unwrap_or(false);
            let id = if joined { st.counter.lock().unwrap().anon_id(&mut svc.cfg) } else { String::new() };
            drop(svc);
            let r = Counter::new(VERSION, None).rank_call(&format!("/rank?range={range}&id={id}"), None);
            r.unwrap_or(Value::Null)
        }
        // ---------- Tus PCs y perfil público (con la cuenta de Discord) ----------
        "account" => {
            let what = arg(args, 0).as_str().unwrap_or("").to_string();
            let extra = arg(args, 1).clone();
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            let c = Counter::new(VERSION, None);
            let with_id = |mut body: Value| {
                if !body.is_object() {
                    body = json!({});
                }
                body["id"] = json!(id);
                body
            };
            let r = match what.as_str() {
                "get" => c.rank_call(&format!("/account?id={id}"), None),
                "week" => c.rank_call(&format!("/account/week?id={id}"), None),
                "profile" => c.rank_call(&format!("/profile?id={id}"), None),
                "setProfile" => c.rank_call("/profile", Some(with_id(extra))),
                "disconnect" => c.rank_call("/account/disconnect", Some(with_id(extra))),
                _ => None,
            };
            let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
            if let Some(r) = &r {
                if r["off"].as_bool() == Some(true) {
                    // la desconectaron desde otra PC: se cierra la sesión también aquí
                    svc.cfg.update(&json!({"rankJoined": false, "rankAnon": false, "rankName": "", "rankAvatar": "", "profileUrl": "", "syncGames": false}));
                    svc.refresh();
                }
                if (what == "profile" || what == "setProfile") && r["linked"].as_bool() == Some(true) {
                    let url = match r["slug"].as_str() {
                        Some(slug) if r["pub"].as_bool() == Some(true) && !slug.is_empty() => format!("https://claude-presence.willig.workers.dev/u/{slug}"),
                        _ => String::new(),
                    };
                    if svc.cfg.get("profileUrl").and_then(|v| v.as_str()) != Some(url.as_str()) {
                        svc.cfg.update(&json!({"profileUrl": url}));
                        svc.refresh();
                    }
                }
                if what == "setProfile" {
                    st.sent_extra.lock().unwrap().clear(); // el servidor pudo borrar lo que tenía
                    sync_badges_later(st);
                }
            }
            r.unwrap_or(Value::Null)
        }
        // ---------- Amigos, chat temporal, perfiles dentro de la app e invitaciones ----------
        "friends" => {
            let (op, extra) = (arg(args, 0).as_str().unwrap_or("").to_string(), arg(args, 1).clone());
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            let beat = (op == "sync").then(|| friends_beat(&svc));
            drop(svc);
            let mut body = if extra.is_object() { extra } else { json!({}) };
            if let (Some(b), Some(o)) = (beat, body.as_object_mut()) {
                o.extend(b.as_object().cloned().unwrap_or_default());
            }
            body["id"] = json!(id);
            body["op"] = json!(op);
            body["v"] = json!(2);
            let r = Counter::new(VERSION, None).rank_call("/friends", Some(body)).unwrap_or(Value::Null);
            // con amigos o compartiendo, la app sigue avisando que está conectada aunque se cierre la ventana
            if r["friends"].is_array() {
                let on = r["share"] == true || r["friends"].as_array().is_some_and(|a| !a.is_empty());
                let mut svc = st.svc.lock().map_err(|_| "servicio ocupado".to_string())?;
                if svc.cfg.get("friendsOn").and_then(|v| v.as_bool()).unwrap_or(false) != on {
                    svc.cfg.update(&json!({"friendsOn": on}));
                }
            }
            r
        }
        "uimg_list" | "uimg_delete" => {
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            let mut body = json!({"id": id});
            if name == "uimg_delete" {
                body["token"] = json!(arg(args, 0).as_str().unwrap_or(""));
            }
            let path = if name == "uimg_list" { "/uimg/list" } else { "/uimg/delete" };
            Counter::new(VERSION, None).rank_call(path, Some(body)).unwrap_or(json!({"ok": false, "err": "offline"}))
        }
        // la imagen ya viene recortada y convertida (512x512, sin metadatos) desde la pantalla, en base64
        "uimg_upload" => {
            use base64::Engine;
            let bytes = base64::engine::general_purpose::STANDARD.decode(arg(args, 0).as_str().unwrap_or("")).unwrap_or_default();
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            if bytes.is_empty() || bytes.len() > 300 * 1024 {
                return Ok(json!({"ok": false, "err": "big"}));
            }
            Counter::new(VERSION, None).upload_image(&id, &bytes).unwrap_or(json!({"ok": false, "err": "offline"}))
        }
        "chat_focus" => {
            *st.chat_open.lock().unwrap() = arg(args, 0).as_str().unwrap_or("").chars().take(40).collect();
            Value::Null
        }
        "profile_view" => {
            let slug: String = arg(args, 0).as_str().unwrap_or("").chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(32).collect();
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            Counter::new(VERSION, None).rank_call(&format!("/profile/view?id={id}&slug={slug}"), None).unwrap_or(Value::Null)
        }
        "invite" => {
            let (op, code) = (arg(args, 0).as_str().unwrap_or("").to_string(), arg(args, 1).as_str().unwrap_or("").to_string());
            let id = st.counter.lock().unwrap().anon_id(&mut svc.cfg);
            drop(svc);
            let r = Counter::new(VERSION, None).rank_call("/invite", Some(json!({"id": id, "op": op, "code": code}))).unwrap_or(Value::Null);
            if op == "use" && r["ok"] == true {
                let _ = std::fs::remove_file(invite_file());
                sync_badges_later(st);
            }
            r
        }
        // el código que venía en el nombre del instalador (lo anota el instalador)
        "invite_pending" => json!(std::fs::read_to_string(invite_file()).map(|t| t.trim().chars().filter(|c| c.is_ascii_alphanumeric()).take(20).collect::<String>()).unwrap_or_default()),
        "sync_games" => {
            drop(svc);
            sync_games(st);
            json!(true)
        }
        "get_week" => week_data(&mut svc),
        "get_streak" => streak(&svc),
        "clear_game_stats" => {
            svc.clear_game_stats();
            game_stats(&mut svc, None)
        }
        "get_game_names" => {
            let dir = svc.stats.icons_dir().cloned();
            json!(svc.game_names().into_iter().map(|(n, i)| json!({"name": n, "icon": data_url(dir.as_deref(), &i)})).collect::<Vec<_>>())
        }
        "get_usage" => {
            // el resumen trae solo nombres de archivo: aquí se pasan a data: URL para que la interfaz los muestre
            let mut u = svc.usage_summary(arg(args, 0).as_str());
            let (gd, md) = (svc.stats.icons_dir().cloned(), svc.music.art_dir().cloned());
            for (key, field, dir) in [("games", "icon", gd), ("artists", "img", md)] {
                if let Some(list) = u.get_mut(key).and_then(|v| v.as_array_mut()) {
                    for it in list {
                        let n = it[field].as_str().unwrap_or("").to_string();
                        it[field] = json!(data_url(dir.as_deref(), &n));
                    }
                }
            }
            u
        }
        "open_url" => {
            if let Some(u) = arg(args, 0).as_str().filter(|u| u.starts_with("https://") || u.starts_with("http://")) {
                let _ = tauri_plugin_opener::open_url(u, None::<&str>);
            }
            json!(true)
        }
        "open_data_folder" | "open_logs_folder" => {
            let _ = tauri_plugin_opener::open_path(fp_core::config::data_dir(), None::<&str>);
            json!(true)
        }
        "check_update" => {
            drop(svc);
            let mut r = fp_core::update::check(VERSION);
            let newer = r["ok"].as_bool().unwrap_or(false) && r["newer"].as_bool().unwrap_or(false);
            *st.update.lock().unwrap() = newer.then(|| r.clone());
            if newer {
                st.notes.lock().unwrap().update_available(r["latest"].as_str().unwrap_or(""), now());
                if let Ok(mut s) = st.svc.lock() {
                    if fp_core::sounds::Notifier::default().update_available(&mut s.cfg, r["latest"].as_str().unwrap_or("")) {
                        play(&s.cfg, "update");
                    }
                }
            }
            if r["ok"].as_bool().unwrap_or(false) {
                *st.update_checked.lock().unwrap() = true;
            }
            r["canInstall"] = json!(!cfg!(debug_assertions));
            r["current"] = json!(VERSION);
            r
        }
        "get_release_history" => {
            drop(svc);
            let mut r = fp_core::update::history();
            r["current"] = json!(VERSION);
            r
        }
        "start_update" => {
            let en = svc.cfg.lang() == "en";
            drop(svc);
            start_update(app, st, en)
        }
        "get_notifications" => {
            drop(svc);
            let n = st.notes.lock().unwrap();
            json!({"items": n.list(), "unread": n.unread(), "rev": n.rev})
        }
        "read_notifications" => {
            drop(svc);
            st.notes.lock().unwrap().mark_read(arg(args, 0).as_str());
            notif_summary(st)
        }
        "hide_window" => {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.close();
            }
            json!(true)
        }
        "quit_app" => {
            drop(svc);
            quit(app, st);
            json!(true)
        }
        other => return Err(format!("función no disponible todavía: {other}")),
    })
}

fn update_event(app: &AppHandle, kind: &str, payload: Value) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.eval(format!("window.onUpdateEvent && window.onUpdateEvent({}, {})", json!(kind), payload));
    }
}

/// Descarga el instalador nuevo, comprueba que está completo y lo ejecuta en silencio: él cierra la app, la actualiza y la vuelve a abrir.
fn start_update(app: &AppHandle, st: &Shared, en: bool) -> Value {
    let info = st.update.lock().unwrap().clone();
    let Some(info) = info else {
        return json!({"ok": false, "error": if en { "No update is ready." } else { "No hay ninguna actualización preparada." }});
    };
    if let Err(code) = fp_core::update::download_ok(&info) {
        return json!({"ok": false, "error": match (code, en) {
            ("nodigest", true) => "This update has no checksum, so it won't be installed. Download it from GitHub instead.",
            ("nodigest", false) => "Esta actualización no trae suma de verificación, así que no se instala. Descárgala desde GitHub.",
            (_, true) => "No update is ready.",
            _ => "No hay ninguna actualización preparada.",
        }});
    }
    {
        let mut u = st.updating.lock().unwrap();
        if *u {
            return json!({"ok": true});
        }
        *u = true;
    }
    let (app, st) = (app.clone(), st.clone());
    std::thread::spawn(move || {
        let a2 = app.clone();
        match fp_core::update::download(&info, en, |got, total| update_event(&a2, "progress", json!({"got": got, "total": total}))) {
            Ok(path) => {
                update_event(&app, "installing", json!({}));
                std::thread::sleep(Duration::from_millis(1200));
                if !run_installer(&app, &st, &path) {
                    *st.updating.lock().unwrap() = false;
                    update_event(&app, "error", json!({"error": if en { "Couldn't start the installer." } else { "No se pudo abrir el instalador." }}));
                }
            }
            Err(e) => {
                *st.updating.lock().unwrap() = false;
                let msg = if en { "Couldn't download the update. Check your connection." } else { "No se pudo descargar la actualización. Revisa tu conexión." };
                update_event(&app, "error", json!({"error": if e.contains("incomplet") || e.contains("coincide") || e.contains("confiable") || e.contains("incomplete") || e.contains("match") || e.contains("untrusted") { e.as_str() } else { msg }}));
            }
        }
    });
    json!({"ok": true})
}

/// Ejecuta el instalador en silencio y cierra la app. false = no arrancó (la app sigue como estaba).
fn run_installer(app: &AppHandle, st: &Shared, path: &std::path::Path) -> bool {
    use std::os::windows::process::CommandExt;
    if let Ok(mut s) = st.svc.lock() {
        let mut c = st.counter.lock().unwrap();
        c.flush(&mut s.cfg);
        s.flush_data();
    }
    if std::process::Command::new(path).args(["/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS"]).creation_flags(0x00000008).spawn().is_err() {
        return false;
    }
    if let Ok(mut s) = st.svc.lock() {
        s.stop();
    }
    std::thread::sleep(Duration::from_millis(800));
    std::thread::spawn(|| {
        std::thread::sleep(Duration::from_secs(4));
        std::process::exit(0);
    });
    *st.quit.lock().unwrap() = true;
    app.exit(0);
    true
}

fn window_open(app: &AppHandle) -> bool {
    app.get_webview_window("main").is_some_and(|w| w.is_visible().unwrap_or(true))
}

/// Marca que deja la actualización automática para que la versión nueva vuelva a abrirse como estaba («tray» o «window»).
fn auto_marker() -> std::path::PathBuf {
    fp_core::config::data_dir().join("auto_update")
}

/// Actualización automática al iniciar. false = sin conexión (vale la pena reintentar en un momento).
/// Si falla, queda el aviso manual de siempre; una versión cuya instalación ya se intentó no se repite.
fn auto_update(app: &AppHandle, st: &Shared) -> bool {
    let Ok(r) = call(app, st, "check_update", &Value::Null) else { return true };
    if !r["ok"].as_bool().unwrap_or(false) {
        return false;
    }
    if cfg!(debug_assertions) {
        return true;
    }
    let Some(info) = st.update.lock().unwrap().clone() else { return true };
    let version = info["latest"].as_str().unwrap_or("").to_string();
    let wanted = st.svc.lock().map(|s| s.cfg.get("autoUpdate").and_then(|v| v.as_bool()).unwrap_or(true)).unwrap_or(false);
    if version.is_empty() || !wanted || fp_core::update::download_ok(&info).is_err() || st.notes.lock().unwrap().get("tried").as_str() == Some(&version) {
        return true;
    }
    {
        let mut u = st.updating.lock().unwrap();
        if *u {
            return true;
        }
        *u = true;
    }
    if let Ok(path) = fp_core::update::download(&info, false, |_, _| {}) {
        st.notes.lock().unwrap().set("tried", json!(version));
        let how = if window_open(app) { "window" } else { "tray" };
        let _ = std::fs::write(auto_marker(), format!("{version} {how}"));
        if let Some(w) = app.get_webview_window("main") {
            let _ = w.eval(format!("window.onAutoUpdate && window.onAutoUpdate({})", json!(version)));
            std::thread::sleep(Duration::from_millis(1500));
        }
        if run_installer(app, st, &path) {
            return true;
        }
        let _ = std::fs::remove_file(auto_marker());
    }
    *st.updating.lock().unwrap() = false;
    true
}

fn notif_summary(st: &Shared) -> Value {
    let n = st.notes.lock().unwrap();
    json!({"unread": n.unread(), "rev": n.rev})
}

/// Semana pasada con el icono del juego ya listo para la interfaz.
fn week_data(svc: &mut Service) -> Value {
    let mut w = svc.last_week();
    let dir = svc.stats.icons_dir().cloned();
    if let Some(n) = w["game"]["icon"].as_str().map(String::from) {
        w["game"]["icon"] = json!(data_url(dir.as_deref(), &n));
    }
    w
}

/// Aviso del lunes: «tu resumen semanal está listo».
fn check_week(st: &Shared) {
    let (w, joined, id) = {
        let Ok(mut s) = st.svc.lock() else { return };
        if !s.cfg.get("weeklySummary").and_then(|v| v.as_bool()).unwrap_or(true) {
            return;
        }
        let joined = s.cfg.get("rankJoined").and_then(|v| v.as_bool()).unwrap_or(false);
        let id = if joined { Counter::new(VERSION, None).anon_id(&mut s.cfg) } else { String::new() };
        (s.last_week(), joined, id)
    };
    let monday = w["monday"].as_str().unwrap_or("").to_string();
    let seen = st.notes.lock().unwrap().get("week");
    if seen.as_str() == Some(monday.as_str()) {
        return;
    }
    // recién instalada a mitad de semana: se anota sin avisar
    let first = seen.is_null() && !w["isMonday"].as_bool().unwrap_or(false);
    let total = w["total"].as_i64().unwrap_or(0);
    let rank = if joined && !first && total >= 60 {
        Counter::new(VERSION, None).rank_call(&format!("/account/week?id={id}"), None).map(|r| r["rank"].clone()).unwrap_or(Value::Null)
    } else {
        Value::Null
    };
    let mut n = st.notes.lock().unwrap();
    n.set("week", json!(monday));
    if !first && total >= 60 {
        n.push("week", format!("week:{monday}"), json!({"seconds": total, "rank": rank}), now());
    }
}

fn invite_file() -> std::path::PathBuf {
    fp_core::config::data_dir().join("invite.txt")
}

/// Lo que se cuenta a los amigos: solo lo que se está mostrando (lo oculto en «Conexiones» no sale). El servidor
/// además respeta los interruptores de «Lo que ven tus amigos».
fn friends_beat(s: &Service) -> Value {
    let shown = |k: &str| s.rt.get("layersShown").and_then(|v| v.as_array()).is_some_and(|a| a.iter().any(|x| x == k));
    let game = s.rt.get("game").filter(|g| shown("game") && g.is_object() && g["anon"] != true);
    let music = s.rt.get("music").filter(|m| shown("music") && m.is_object());
    let song = music.map(|m| [m["title"].as_str(), m["artist"].as_str()].into_iter().flatten().filter(|x| !x.is_empty()).collect::<Vec<_>>().join(" - "));
    json!({"bg": s.cfg.get("flameColor").cloned().unwrap_or(json!("classic")), "now": {
        "game": game.map(|g| g["name"].clone()), "icon": game.map(|g| g["icon"].clone()), "since": game.map(|g| g["start"].clone()), "song": song,
        "art": music.and_then(|_| s.rt.get("cover")).cloned()}, "tx": 1})
}

/// Cada minuto mientras haya amigos: sigue conectada, y avisa de solicitudes y mensajes nuevos.
fn friends_tick(st: &Shared, seen: &mut std::collections::HashMap<String, i64>) {
    let (id, mut body) = {
        let Ok(mut s) = st.svc.lock() else { return };
        let on = |k: &str| s.cfg.get(k).and_then(|v| v.as_bool()).unwrap_or(false);
        if !on("friendsOn") || !on("rankJoined") {
            return;
        }
        let body = friends_beat(&s);
        (Counter::new(VERSION, None).anon_id(&mut s.cfg), body)
    };
    body["id"] = json!(id);
    body["op"] = json!("sync");
    body["v"] = json!(2);
    let Some(r) = Counter::new(VERSION, None).rank_call("/friends", Some(body)) else { return };
    let open = st.chat_open.lock().map(|o| o.clone()).unwrap_or_default();
    let mut fresh = false;
    for f in r["friends"].as_array().into_iter().flatten() {
        let (fid, n) = (f["fid"].as_str().unwrap_or("").to_string(), f["unread"].as_i64().unwrap_or(0));
        if n > seen.get(&fid).copied().unwrap_or(0) && f["muted"] != true && fid != open {
            fresh = true;
        }
        seen.insert(fid, n);
    }
    if !fresh {
        return;
    }
    // solo suena, como un aviso: no se guarda en la campana ni se cuenta; se nota en el chat y en el amigo (● N)
    let Ok(s) = st.svc.lock() else { return };
    if s.cfg.get("chatNotify").and_then(|v| v.as_bool()).unwrap_or(true) && s.cfg.get("sounds").and_then(|v| v.as_bool()).unwrap_or(true) {
        play(&s.cfg, "streak");
    }
}

/// Al salir del todo: se avisa al servidor (borra el chat y te saca de «conectados»), sin demorar la salida.
fn friends_bye(st: &Shared) {
    let id = {
        let Ok(mut s) = st.svc.lock() else { return };
        if !s.cfg.get("friendsOn").and_then(|v| v.as_bool()).unwrap_or(false) {
            return;
        }
        Counter::new(VERSION, None).anon_id(&mut s.cfg)
    };
    let (tx, rx) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(Counter::new(VERSION, None).rank_call("/friends", Some(json!({"id": id, "op": "bye"}))));
    });
    let _ = rx.recv_timeout(Duration::from_millis(1500));
}

/// Envía los juegos con sus horas a tu cuenta (solo si lo activaste en «Tus PCs»).
fn sync_games(st: &Shared) {
    let (id, games) = {
        let Ok(mut s) = st.svc.lock() else { return };
        let on = |k: &str| s.cfg.get(k).and_then(|v| v.as_bool()).unwrap_or(false);
        if !on("rankJoined") || s.cfg.get("rankName").and_then(|v| v.as_str()).unwrap_or("").is_empty() {
            return;
        }
        let games = if on("syncGames") {
            let hidden = s.cfg.get("gamePrivacy").cloned().unwrap_or(json!({}));
            let all = s.stats.summary(60, "total", false, now()).top;
            Value::Array(all.iter().filter(|g| hidden.get(g.name.to_lowercase()).is_none()).map(|g| json!({"name": g.name, "seconds": g.total_seconds, "sessions": g.sessions})).collect())
        } else {
            Value::Null
        };
        (Counter::new(VERSION, None).anon_id(&mut s.cfg), games)
    };
    let _ = Counter::new(VERSION, None).rank_call("/account/sync", Some(json!({"id": id, "games": games})));
}

/// Top Minutos: ¿alguien te pasó esta semana? (con su propia conexión, para no frenar al resto)
/// Mantiene la entrada al Top Minutos al día: con el contador encendido y la privacidad vista, entra como anónimo (una vez);
/// al apagar el contador deja de aparecer y al encenderlo vuelve. Sin internet, se reintenta cada 10 min.
fn rank_sync(st: &Shared) {
    static ONE: Mutex<()> = Mutex::new(());
    let _one = ONE.lock();
    let on = |s: &Service, k: &str| s.cfg.get(k).and_then(|v| v.as_bool()).unwrap_or(false);
    let ok = |r: &Option<Value>| r.as_ref().is_some_and(|r| r["ok"] == true);
    let (id, counting, joined) = {
        let Ok(mut s) = st.svc.lock() else { return };
        let (counting, joined, hidden) = (on(&s, "onlineCounter"), on(&s, "rankJoined"), on(&s, "rankHidden"));
        let todo = if joined { counting == hidden } else { counting && on(&s, "privacyAck") && !on(&s, "rankAuto") };
        if !todo {
            return;
        }
        let mut c = st.counter.lock().unwrap();
        if !joined {
            c.ensure_registered(&mut s.cfg);
        }
        (c.anon_id(&mut s.cfg), counting, joined)
    };
    let c = Counter::new(VERSION, None);
    if joined {
        let r = c.rank_call("/rank/me", Some(json!({"id": id, "action": if counting { "back" } else { "pause" }})));
        if ok(&r) {
            if let Ok(mut s) = st.svc.lock() {
                s.cfg.update(&json!({"rankHidden": !counting}));
            }
        }
        return;
    }
    let r = c.rank_call("/rank/join", Some(json!({"id": id, "auto": true})));
    // un servidor anterior no devuelve «joined»: no se da por hecho
    let Some(entered) = r.filter(|r| r["ok"] == true).and_then(|r| r["joined"].as_bool()) else { return };
    if let Ok(mut s) = st.svc.lock() {
        // si mientras tanto inició sesión con Discord, no se le quita el nombre
        if entered && !on(&s, "rankJoined") {
            s.cfg.update(&json!({"rankJoined": true, "rankAnon": true, "rankAuto": true, "rankName": "", "rankAvatar": ""}));
        } else {
            s.cfg.update(&json!({"rankAuto": true}));
        }
    }
}

fn check_rank(st: &Shared) {
    let id = {
        let Ok(mut s) = st.svc.lock() else { return };
        if !s.cfg.get("rankJoined").and_then(|v| v.as_bool()).unwrap_or(false) {
            return;
        }
        Counter::new(VERSION, None).anon_id(&mut s.cfg)
    };
    if let Some(r) = Counter::new(VERSION, None).rank_call(&format!("/rank?range=week&id={id}"), None).filter(|r| r["top"].is_array()) {
        st.notes.lock().unwrap().rank(&r, &chrono_day(), now());
    }
}

#[tauri::command]
async fn api_call(app: AppHandle, state: tauri::State<'_, Shared>, name: String, args: Value) -> Result<Value, String> {
    let st = state.inner().clone();
    tauri::async_runtime::spawn_blocking(move || call(&app, &st, &name, &args)).await.map_err(|e| e.to_string())?
}

// ---------- arranque con Windows ----------
fn autostart_on(app: &AppHandle) -> bool {
    use tauri_plugin_autostart::ManagerExt;
    app.autolaunch().is_enabled().unwrap_or(false)
}
fn set_autostart(app: &AppHandle, on: bool) {
    use tauri_plugin_autostart::ManagerExt;
    let m = app.autolaunch();
    let _ = if on { m.enable() } else { m.disable() };
}

// ---------- ventana y bandeja ----------
fn open_window(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
        return;
    }
    let _ = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
        .title("FreePresence")
        .inner_size(1120.0, 740.0)
        .resizable(false)
        .maximizable(false)
        .initialization_script(include_str!("shim.js"))
        .build();
}

fn quit(app: &AppHandle, st: &Shared) {
    *st.quit.lock().unwrap() = true;
    friends_bye(st);
    if let Ok(mut s) = st.svc.lock() {
        s.stop();
    }
    app.exit(0);
}

// ---------- sonidos ----------
fn sound_dir() -> std::path::PathBuf {
    std::env::current_exe().ok().and_then(|e| e.parent().map(|p| p.join("sonidos"))).filter(|p| p.is_dir()).unwrap_or_else(|| std::path::PathBuf::from("sonidos"))
}

/// Reproduce un evento (con el volumen de la config) sin bloquear: en su propio hilo, uno a la vez.
fn play(cfg: &Config, ev: &str) {
    play_wav(cfg, fp_core::sounds::wav_path(&sound_dir(), cfg, ev));
}

/// Sonido propio de los logros (se elige aparte de los demás avisos).
fn play_badge(cfg: &Config) {
    let pack = cfg.get("achSound").and_then(|v| v.as_str()).unwrap_or("crystal");
    if pack != "off" {
        play_wav(cfg, sound_dir().join(pack).join("badge.wav"));
    }
}

fn play_wav(cfg: &Config, path: std::path::PathBuf) {
    use windows::Win32::Media::Audio::{PlaySoundW, SND_MEMORY, SND_NODEFAULT};
    let vol = cfg.get("soundVolume").and_then(|v| v.as_i64()).unwrap_or(45);
    static BUSY: Mutex<()> = Mutex::new(());
    std::thread::spawn(move || {
        let Ok(raw) = std::fs::read(&path) else { return };
        let Ok(wav) = fp_core::wav::scaled_wav(&raw, vol) else { return };
        let _guard = BUSY.lock();
        unsafe {
            let _ = PlaySoundW(windows::core::PCWSTR(wav.as_ptr() as *const u16), None, SND_MEMORY | SND_NODEFAULT);
        }
        std::thread::sleep(Duration::from_millis(150));
    });
}

// ---------- insignias ----------
fn game_seconds(s: &Service) -> Vec<i64> {
    s.stats.all_totals().into_iter().map(|g| g.2).collect()
}

/// Un aviso en la campana por cada insignia (el nivel más alto de lo nuevo) y el sonido de logro una vez.
fn announce(st: &Shared, cfg: &Config, new: Vec<(String, usize)>) {
    let mut top = std::collections::BTreeMap::new();
    for (id, lvl) in new {
        let e = top.entry(id).or_insert(lvl);
        *e = lvl.max(*e);
    }
    let mut any = false;
    for (id, lvl) in top {
        any |= st.notes.lock().unwrap().badge(&id, lvl, now());
    }
    if any && cfg.get("sounds").and_then(|v| v.as_bool()).unwrap_or(false) {
        play_badge(cfg);
    }
}

fn refresh_badges(st: &Shared, s: &mut Service) {
    let games = game_seconds(s);
    let best = s.streak_summary().best;
    let (listens, playing) = s.music.listens();
    let Some(b) = s.badges.as_mut() else { return };
    b.set_streak(best);
    b.count_songs(listens, playing);
    let new = b.refresh(&games, now());
    announce(st, &s.cfg, new);
}

/// Trae las insignias del servidor y, con el perfil público activado, envía los datos si cambiaron.
fn sync_badges(st: &Shared) {
    let (id, joined, extra) = {
        let Ok(mut s) = st.svc.lock() else { return };
        refresh_badges(st, &mut s);
        let games = game_seconds(&s);
        let text = |k: &str| s.cfg.get(k).and_then(|v| v.as_str()).unwrap_or("").to_string();
        let (flame, effect, public) = (text("flameColor"), text("flameEffect"), !text("profileUrl").is_empty());
        let on = |k: &str| s.cfg.get(k).and_then(|v| v.as_bool()).unwrap_or(false);
        let (joined, app) = (on("rankJoined"), on("profileApp"));
        if !joined {
            return;
        }
        // nombres de juegos: solo con su propio interruptor (apagado de fábrica) y sin los ocultos en Conexiones
        let top = if on("profileGames") {
            let hidden = s.cfg.get("gamePrivacy").cloned().unwrap_or(json!({}));
            Value::Array(s.stats.top_games(&hidden, 8).into_iter().map(|g| json!({"n": g.0, "h": g.1, "i": g.2})).collect())
        } else {
            Value::Null
        };
        // nombres de artistas: igual, con su interruptor (apagado de fábrica)
        let fans_on = on("profileArtists");
        let art = if fans_on && public { Value::Array(s.top_fans(8).into_iter().map(|a| json!({"n": a.0, "h": a.1, "i": a.2})).collect()) } else { Value::Null };
        let extra = s.badges.as_ref().filter(|_| public).map(|b| {
            json!({"v": 1, "look": {"flame": flame, "effect": effect, "frame": s.cfg.get("profileFrame").and_then(|v| v.as_bool()).unwrap_or(true)}, "app": if app { b.numbers(&games) } else { Value::Null }, "top": top, "art": art, "show": b.show().iter().filter(|i| (!i.starts_with("g:") || s.cfg.get("profileGames").and_then(|v| v.as_bool()).unwrap_or(false)) && (!i.starts_with("a:") || fans_on)).collect::<Vec<_>>()})
        });
        (Counter::new(VERSION, None).anon_id(&mut s.cfg), joined, extra)
    };
    if !joined {
        return;
    }
    let c = Counter::new(VERSION, None);
    if let Some(extra) = extra {
        let body = extra.to_string();
        if *st.sent_extra.lock().unwrap() != body && c.rank_call("/profile/extra", Some(json!({"id": id, "extra": extra}))).is_some_and(|r| r["ok"] == true) {
            *st.sent_extra.lock().unwrap() = body;
        }
    }
    if let Some(r) = c.rank_call(&format!("/badges?id={id}"), None).filter(|r| r["joined"] == true) {
        let Ok(mut s) = st.svc.lock() else { return };
        let Some(b) = s.badges.as_mut() else { return };
        let new = b.from_server(&r, now());
        announce(st, &s.cfg, new);
    }
}

fn sync_badges_later(st: &Shared) {
    let st = st.clone();
    std::thread::spawn(move || sync_badges(&st));
}

// ---------- el servicio en su hilo ----------
fn run_service(st: Shared, need_refresh: bool) {
    if need_refresh {
        if let Ok(mut s) = st.svc.lock() {
            s.games.refresh();
        }
    }
    let mut last_live = Instant::now();
    let mut last_min = Instant::now();
    let mut flushed = Instant::now();
    let mut next = Instant::now();
    let mut notifier = fp_core::sounds::Notifier::default();
    let (tx, rx) = std::sync::mpsc::channel::<fp_core::fetch::Done>();
    let mut last_snd = Instant::now();
    // hitos: horas ya avisadas por juego (se guardan aparte; la primera vez se anotan sin avisar)
    let hitos_path = fp_core::config::data_dir().join("hitos.json");
    let mut hitos: serde_json::Map<String, Value> = std::fs::read_to_string(&hitos_path).ok().and_then(|t| serde_json::from_str(t.trim_start_matches('\u{feff}')).ok()).unwrap_or_default();
    loop {
        if *st.quit.lock().unwrap() {
            return;
        }
        std::thread::sleep(Duration::from_millis(250));
        let mut s = st.svc.lock().unwrap();
        if last_live.elapsed() >= Duration::from_secs(2) {
            last_live = Instant::now();
            s.liveness_tick();
        }
        if s.wake || Instant::now() >= next {
            s.wake = false;
            s.tick();
            next = Instant::now() + Duration::from_secs_f64(s.interval());
        }
        if last_min.elapsed() >= Duration::from_secs(60) {
            last_min = Instant::now();
            refresh_badges(&st, &mut s);
            if s.rt.get("shown").and_then(|v| v.as_bool()).unwrap_or(false) {
                let mut c = st.counter.lock().unwrap();
                c.add_minute(&mut s.cfg);
            }
        }
        if flushed.elapsed() >= Duration::from_secs(600) {
            flushed = Instant::now();
            let mut c = st.counter.lock().unwrap();
            c.flush(&mut s.cfg);
        }
        while let Ok(d) = rx.try_recv() {
            s.finish(d);
        }
        if !s.fetches.is_empty() {
            let (icons, art) = (s.icons_dir().unwrap_or_default(), s.art_dir().unwrap_or_default());
            for f in std::mem::take(&mut s.fetches) {
                let (tx, icons, art) = (tx.clone(), icons.clone(), art.clone());
                std::thread::spawn(move || {
                    if let Some(d) = fp_core::fetch::run(&f, &icons, &art) {
                        let _ = tx.send(d);
                    }
                });
            }
        }
        if last_snd.elapsed() >= Duration::from_secs(5) {
            last_snd = Instant::now();
            let code = s.rt.get("code").and_then(|c| c.as_str()).unwrap_or("").to_string();
            let on = s.cfg.get("enabled").and_then(|v| v.as_bool()).unwrap_or(true);
            let sm = s.streak_summary();
            {
                let color = s.cfg.get("flameColor").and_then(|v| v.as_str()).unwrap_or("classic").to_string();
                let mine = s.cfg.get("myMinutes").and_then(|v| v.as_i64()).unwrap_or(0);
                let shown = s.rt.get("layersShown").and_then(|v| v.as_array()).is_some_and(|a| a.iter().any(|x| x == "game"));
                let game = s.rt.get("game").filter(|g| shown && code == "active" && g.is_object()).cloned();
                let mut n = st.notes.lock().unwrap();
                n.streak(sm.current as i64, &chrono_day(), &color, now());
                if let Some((day, ago)) = sm.saved.as_ref().filter(|x| x.1 <= 7) {
                    n.push("shield", format!("shield:{day}"), json!({"day": day, "ago": ago, "days": sm.current}), now());
                }
                n.minutes(mine, now());
                if let Some(g) = game {
                    let (name, start) = (g["name"].as_str().unwrap_or(""), g["start"].as_i64().unwrap_or(i64::MAX));
                    if now() as i64 - start > fp_core::notify::LONG_SESSION {
                        let icon = s.game_names().into_iter().find(|x| x.0.eq_ignore_ascii_case(name)).map(|x| x.1).unwrap_or_default();
                        let icon = if icon.is_empty() { g["icon"].as_str().unwrap_or("").to_string() } else { data_url(s.stats.icons_dir().map(|p| p.as_path()), &icon) };
                        n.long_game(name, start, &icon, now());
                    }
                }
            }
            if s.cfg.get("rankJoined").and_then(|v| v.as_bool()).unwrap_or(false) && s.cfg.get("rankStreak").and_then(|v| v.as_i64()) != Some(sm.current as i64) {
                s.cfg.update(&json!({"rankStreak": sm.current as i64}));
            }
            let evs = notifier.check(&mut s.cfg, &code, on, sm.current as i64, sm.best as i64);
            for ev in evs {
                play(&s.cfg, ev);
            }
            if s.cfg.get("gameSummary").and_then(|v| v.as_bool()).unwrap_or(true) {
                if let Some((g, secs)) = s.stats.take_ended() {
                    st.events.lock().unwrap().push(json!({"kind": "session", "game": g, "secs": secs as i64}));
                }
            } else {
                let _ = s.stats.take_ended();
            }
            let mut changed = false;
            for (key, name, secs) in s.stats.all_totals() {
                let lvl = [100i64, 50, 10].iter().find(|h| secs >= **h * 3600).copied().unwrap_or(0);
                match hitos.get(&key).and_then(|v| v.as_i64()) {
                    None => {
                        hitos.insert(key, json!(lvl));
                        changed = true;
                    }
                    Some(prev) if lvl > prev => {
                        hitos.insert(key, json!(lvl));
                        changed = true;
                        if s.cfg.get("milestones").and_then(|v| v.as_bool()).unwrap_or(true) {
                            st.events.lock().unwrap().push(json!({"kind": "milestone", "game": name, "hours": lvl}));
                            play(&s.cfg, "unlock");
                        }
                    }
                    _ => {}
                }
            }
            if changed {
                let _ = std::fs::write(&hitos_path, Value::Object(hitos.clone()).to_string());
            }
        }
        if s.steam_auto_due() {
            s.steam_sync(false, false);
        }
    }
}

/// Mutex que el instalador busca para cerrar la app antes de actualizar (el mismo nombre que usaba la versión de Python).
fn hold_installer_mutex() {
    use windows::core::w;
    use windows::Win32::System::Threading::CreateMutexW;
    unsafe {
        if let Ok(h) = CreateMutexW(None, false, w!("ClaudePresenceAppMutex")) {
            let _ = h; // no se cierra: vive mientras viva la app
        }
    }
}

fn main() {
    hold_installer_mutex();
    let first_run = !fp_core::config::data_dir().join("config.json").exists();
    let (mut svc, need_refresh) = build_service();
    if first_run {
        if let Some(l) = winsys::install_lang() {
            svc.cfg.set_lang(if l.starts_with("en") { "en" } else { "es" });
        }
    }
    let args: Vec<String> = std::env::args().collect();
    let after_update = args.iter().any(|a| a == "--after-update");
    // tras una actualización automática se vuelve como estaba (bandeja o ventana)
    let auto_how = std::fs::read_to_string(auto_marker()).ok().and_then(|v| v.strip_prefix(&format!("{VERSION} ")).map(String::from));
    let _ = std::fs::remove_file(auto_marker());
    let mut notes = Notes::new(Some(&fp_core::config::data_dir().to_string_lossy()));
    notes.started(VERSION, after_update, now());
    let boot = args.iter().any(|a| a == "--minimized" || a == "--boot") && !after_update;
    let start_min = svc.cfg.get("startMinimized").and_then(|v| v.as_bool()).unwrap_or(false);
    let welcome = if after_update || start_min { "" } else if boot { "boot" } else { "start" };
    let start_hidden = (boot && start_min) || (after_update && auto_how.as_deref() == Some("tray"));
    let st: Shared = Arc::new(App {
        svc: Mutex::new(svc), counter: Mutex::new(Counter::new(VERSION, None)), quit: Mutex::new(false),
        update: Mutex::new(None), update_checked: Mutex::new(false), updating: Mutex::new(false), welcome: Mutex::new(welcome.to_string()), events: Mutex::new(vec![]), sent_extra: Mutex::new(String::new()), notes: Mutex::new(notes), chat_open: Mutex::new(String::new()), intro: Mutex::new(!first_run && !fp_core::config::data_dir().join("intro_2_0_visto").exists()),
    });
    let for_thread = st.clone();
    let for_updates = st.clone();
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| open_window(app)))
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, Some(vec!["--minimized"])))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(st.clone())
        .invoke_handler(tauri::generate_handler![api_call])
        .setup(move |app| {
            if !cfg!(debug_assertions) && st.svc.lock().unwrap().cfg.get("autostart").and_then(|v| v.as_bool()).unwrap_or(false) {
                set_autostart(app.handle(), true); // refresca la ruta si la app se movió
            }
            let h = app.handle().clone();
            let open = MenuItemBuilder::with_id("open", "Abrir FreePresence").build(app)?;
            let toggle = MenuItemBuilder::with_id("toggle", "Pausar / reanudar").build(app)?;
            let exit = MenuItemBuilder::with_id("exit", "Salir").build(app)?;
            let menu = MenuBuilder::new(app).items(&[&open, &toggle, &exit]).build()?;
            let st2 = st.clone();
            TrayIconBuilder::new()
                .icon(app.default_window_icon().cloned().ok_or("sin icono")?)
                .tooltip("FreePresence")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, ev| match ev.id().as_ref() {
                    "open" => open_window(app),
                    "toggle" => {
                        let _ = call(app, &st2, "toggle_enabled", &Value::Null);
                    }
                    "exit" => quit(app, &st2),
                    _ => {}
                })
                .on_tray_icon_event(|tray, ev| {
                    if let TrayIconEvent::Click { button: MouseButton::Left, .. } = ev {
                        open_window(tray.app_handle());
                    }
                })
                .build(app)?;
            {
                let fst = st.clone();
                std::thread::Builder::new().name("freepresence-friends".into()).spawn(move || {
                    let mut seen = std::collections::HashMap::new();
                    loop {
                        std::thread::sleep(Duration::from_secs(60));
                        friends_tick(&fst, &mut seen);
                    }
                }).ok();
            }
            std::thread::Builder::new().name("freepresence-service".into()).spawn(move || run_service(for_thread, need_refresh)).ok();
            // actualizaciones (al iniciar se instalan solas; después solo avisan) y Top Minutos
            {
                let (ah, ast) = (h.clone(), for_updates);
                std::thread::Builder::new().name("freepresence-updates".into()).spawn(move || {
                    // al iniciar: actualiza sola (si no hay internet aún, prueba un par de veces más)
                    std::thread::sleep(Duration::from_secs(3));
                    for wait in [20u64, 60] {
                        if auto_update(&ah, &ast) {
                            break;
                        }
                        std::thread::sleep(Duration::from_secs(wait));
                    }
                    rank_sync(&ast);
                    check_week(&ast);
                    sync_games(&ast);
                    sync_badges(&ast);
                    for tick in 1u64.. {
                        std::thread::sleep(Duration::from_secs(10 * 60));
                        rank_sync(&ast);
                        sync_games(&ast); // cada 10 min
                        sync_badges(&ast);
                        if tick % 3 == 0 {
                            check_week(&ast);
                            check_rank(&ast); // cada 30 min
                            let _ = call(&ah, &ast, "check_update", &Value::Null); // cada 30 min: solo avisa
                        }
                    }
                }).ok();
            }
            // abierta a mano: con ventana; con Windows (--boot): solo la bandeja
            if !start_hidden {
                open_window(&h);
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar FreePresence");
    app.run(|_h, ev| {
        // al cerrar la ventana la app sigue en la bandeja (y la ventana libera su memoria)
        if let RunEvent::ExitRequested { api, code, .. } = ev {
            if code.is_none() {
                api.prevent_exit();
            }
        }
    });
}
