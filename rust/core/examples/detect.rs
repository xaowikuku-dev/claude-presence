// Casos JSON [{k:"classify"|"model"|"tail"|"state", ...}] -> resultados, para compararlos con Python.
use fp_core::detect::*;
use serde_json::{json, Value};
fn main() {
    let cases: Vec<Value> = serde_json::from_slice(&std::fs::read(std::env::args().nth(1).unwrap()).unwrap()).unwrap();
    let out: Vec<Value> = cases.iter().map(|c| match c["k"].as_str().unwrap() {
        "model" => json!(format_model(c["v"].as_str().unwrap())),
        "tail" => { let (m, p) = parse_tail(c["v"].as_str().unwrap()); json!([m, p]) }
        "classify" => {
            let procs: Vec<Proc> = c["procs"].as_array().unwrap().iter().map(|p| (p[0].as_u64().unwrap() as u32, p[1].as_u64().unwrap() as u32, p[2].as_str().unwrap().into(), p[3].as_str().unwrap().into(), p[4].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect())).collect();
            let wins: Vec<(u32, String)> = c["wins"].as_array().unwrap().iter().map(|w| (w[0].as_u64().unwrap() as u32, w[1].as_str().unwrap().into())).collect();
            let ps = classify(&procs, &wins, &c["cfg"]);
            json!([ps.desktop, ps.cli, ps.web, ps.claude_procs.iter().map(|(n, p, x)| json!([n, p, x])).collect::<Vec<_>>()])
        }
        _ => {
            let ps = ProcState { desktop: c["ps"][0].as_bool().unwrap(), cli: c["ps"][1].as_bool().unwrap(), web: c["ps"][2].as_bool().unwrap(), claude_procs: vec![] };
            let items: Vec<Item> = c["items"].as_array().unwrap().iter().map(|i| (i[0].as_str().unwrap().to_string(), i[1].as_f64().unwrap(), if i[2] == "code" { "code" } else { "work" }, i[3].as_bool().unwrap())).collect();
            let mut d = Detector::new(Default::default());
            d.last_alive_ts = c["alive"].as_f64().unwrap();
            let r = d.state_from(&c["cfg"], c["now"].as_f64().unwrap(), &ps, &items);
            json!(r.map(|x| { let mut v = x.as_value(); v["when"] = json!(x.when); v["score"] = json!(x.score); v }))
        }
    }).collect();
    println!("{}", serde_json::to_string(&out).unwrap());
}
