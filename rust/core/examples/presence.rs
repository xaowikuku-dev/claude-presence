// Lee casos JSON [{cfg, st, np, game, cover, start, now, logo, total}] y escribe el resultado de build_free_activity.
use serde_json::{json, Value};
fn main() {
    let path = std::env::args().nth(1).unwrap();
    let cases: Vec<Value> = serde_json::from_slice(&std::fs::read(path).unwrap()).unwrap();
    let out: Vec<Value> = cases.iter().map(|c| {
        let opt = |k: &str| c.get(k).filter(|v| !v.is_null());
        let (a, m) = fp_core::presence::build_free_activity(opt("st"), &c["cfg"], opt("np"), opt("game"), c["cover"].as_str().unwrap(), c["start"].as_i64().unwrap(), c["now"].as_f64().unwrap(), c["logo"].as_str().unwrap(), opt("total").and_then(|t| t.as_f64()));
        json!([a, m])
    }).collect();
    println!("{}", serde_json::to_string(&out).unwrap());
}
