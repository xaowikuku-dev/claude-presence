use fp_core::{detect::Detector, winsys};
use std::time::Instant;
fn main() {
    let t = Instant::now(); for _ in 0..20 { winsys::snapshot().unwrap(); } println!("snapshot {:?}/it", t.elapsed() / 20);
    let t = Instant::now(); for _ in 0..20 { winsys::visible_windows(); } println!("windows {:?}/it", t.elapsed() / 20);
    let d = Detector::from_process_env();
    let cfg = fp_core::config::Config::new(Some("C:/nonexistent/x.json")).all();
    let t = Instant::now(); let mut n = 0; for _ in 0..20 { n = d.recent_transcripts(&cfg, 0.0).len(); } println!("transcripts {:?}/it ({} archivos)", t.elapsed() / 20, n);
    let t = Instant::now(); for _ in 0..20 { fp_core::media::now_playing("", &[]).ok(); } println!("media {:?}/it", t.elapsed() / 20);
    let t = Instant::now(); for _ in 0..20 { for p in winsys::snapshot().unwrap() { if p.2.to_lowercase().starts_with("node") { winsys::cmdline_of(p.0); } } } println!("cmdline(node) {:?}/it", t.elapsed() / 20);
}
