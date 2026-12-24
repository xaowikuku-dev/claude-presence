// Carga los archivos reales y escribe un resumen para compararlo con Python (uso: cargo run --example real <carpeta de datos>).
use fp_core::{gamestats::GameStats, musicstats::MusicStats};
fn main() {
    let d = std::env::args().nth(1).unwrap();
    if std::env::args().nth(2).as_deref() == Some("config") {
        let c = fp_core::config::Config::new(Some(&format!("{}/config.json", d)));
        println!("{}", serde_json::to_string_pretty(&c.all()).unwrap());
        return;
    }
    if std::env::args().nth(2).as_deref() == Some("usage") {
        let (s, g, mut m) = (fp_core::streak::Streak::new(Some(&d), fp_core::streak::MIN_SECONDS), GameStats::new(Some(&d)), MusicStats::new(Some(&d)));
        for r in ["today", "week", "month", "year", "total"] {
            println!("{}", serde_json::to_string(&fp_core::usage::summary(&s, &g, &mut m, r, 1_798_150_000.0, true)).unwrap());
        }
        return;
    }
    let g = GameStats::new(Some(&d));
    let s = g.summary(10, "total", true, 1_800_000_000.0);
    println!("games count={} total={} top={:?}", s.count, s.total, s.top.iter().map(|r| (r.name.clone(), r.period_seconds)).collect::<Vec<_>>());
    let mut m = MusicStats::new(Some(&d));
    let (s, _) = m.summary("total", 8, 8, 1_800_000_000.0);
    println!("music total={} artists={:?} recent={:?}", s.total, s.artists.iter().map(|a| (a.name.clone(), a.plays, a.seconds)).collect::<Vec<_>>(), s.recent.iter().map(|x| x.title.clone()).collect::<Vec<_>>());
}
