// Un servicio real (procesos, ventanas, música, juegos) pero con Discord de mentira: imprime lo que enviaría.
// Uso: cargo run --example live <carpeta de datos (copia)>
use fp_core::{config::Config, detect::Detector, games::Games, gamestats::GameStats, musicstats::MusicStats, service::*, streak::Streak, winsys};
use serde_json::{json, Value};
struct Print(bool);
impl Rpc for Print {
    fn connected(&self) -> bool { self.0 }
    fn user(&self) -> String { "demo".into() }
    fn client_id(&self) -> String { "1576699801616121926".into() }
    fn connect(&mut self, _: &str) { self.0 = true; }
    fn update(&mut self, a: &Value) -> bool { println!("ENVIA {}", a); true }
    fn clear(&mut self) { println!("BORRA"); }
    fn close(&mut self) { self.0 = false; }
}
fn main() {
    let d = std::env::args().nth(1).unwrap();
    let cfg = Config::new(Some(&format!("{d}/config.json")));
    let (games, _) = Games::new(&d, "", now());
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
    let mut s = Service::new(cfg, Detector::from_process_env(), games, GameStats::new(Some(&d)), MusicStats::new(Some(&d)), Streak::new(Some(&d), 900.0), Box::new(Print(false)), hooks);
    let t = std::time::Instant::now();
    s.tick();
    println!("code={} detected={} game={} t={:?}", s.rt["code"], s.rt["detected"], s.rt["gameNow"], t.elapsed());
    let t = std::time::Instant::now();
    for _ in 0..20 { s.tick(); }
    println!("20 ticks en {:?}", t.elapsed());
}
fn now() -> f64 { std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs_f64() }
