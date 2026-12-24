// Casos JSON [{k:"norm"|"cover"|"match", ...}] -> resultados, para compararlos con Python.
use fp_core::games::*;
use serde_json::{json, Value};
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cases: Vec<Value> = serde_json::from_slice(&std::fs::read(&a[1]).unwrap()).unwrap();
    let idx: Value = serde_json::from_slice(&std::fs::read(&a[2]).unwrap()).unwrap();
    let out: Vec<Value> = cases.iter().map(|c| match c["k"].as_str().unwrap() {
        "norm" => json!(norm(c["v"].as_str().unwrap())),
        "cover" => json!(pick_cover(c["items"].as_array().unwrap(), c["title"].as_str().unwrap(), c["artist"].as_str().unwrap())),
        "base" => json!(exe_base(c["v"].as_str().unwrap())),
        _ => json!(match_process(&idx, c["name"].as_str().unwrap(), c["exe"].as_str().unwrap())),
    }).collect();
    println!("{}", serde_json::to_string(&out).unwrap());
}
