// Carga los archivos reales y escribe un resumen para compararlo con Python (uso: cargo run --example real <carpeta de datos>).
use fp_core::{gamestats::GameStats, musicstats::MusicStats};
fn main() {
    let d = std::env::args().nth(1).unwrap();
    let g = GameStats::new(Some(&d));
    let s = g.summary(10, "total", true, 1_800_000_000.0);
    println!("games count={} total={} top={:?}", s.count, s.total, s.top.iter().map(|r| (r.name.clone(), r.period_seconds)).collect::<Vec<_>>());
    let mut m = MusicStats::new(Some(&d));
    let (s, _) = m.summary("total", 8, 8, 1_800_000_000.0);
    println!("music total={} artists={:?} recent={:?}", s.total, s.artists.iter().map(|a| (a.name.clone(), a.plays, a.seconds)).collect::<Vec<_>>(), s.recent.iter().map(|x| x.title.clone()).collect::<Vec<_>>());
}
