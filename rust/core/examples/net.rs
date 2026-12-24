// Prueba de lectura real: GET /count del contador (no envía nada).
fn main() {
    let mut cfg = fp_core::config::Config::new(Some(&format!("{}/c.json", std::env::temp_dir().display())));
    cfg.update(&serde_json::json!({"onlineCounter": true, "pendingMinutes": 0}));
    let mut c = fp_core::counter::Counter::new("test", None);
    println!("{:?}", c.get(&mut cfg, 0));
}
