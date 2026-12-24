//! Steam (horas locales) y Epic (manifiestos). Mismo resultado que core/steam.py y core/epic.py.
use pyo3::prelude::*;
use pyo3::types::{PyDict, PyList};
use serde_json::Value;
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

enum Node {
    S(String),
    M(Vec<(String, Node)>),
}

fn put(m: &mut Vec<(String, Node)>, k: String, v: Node) {
    if let Some(e) = m.iter_mut().find(|e| e.0 == k) {
        e.1 = v;
    } else {
        m.push((k, v));
    }
}

fn at<'a>(stack: &'a mut Vec<Vec<(String, Node)>>) -> &'a mut Vec<(String, Node)> {
    stack.last_mut().unwrap()
}

/// VDF de texto -> árbol (clave repetida: gana la última; archivo cortado: lo leído).
fn parse_vdf(text: &str) -> Vec<(String, Node)> {
    let c: Vec<char> = text.chars().collect();
    let mut stack: Vec<Vec<(String, Node)>> = vec![vec![]];
    let mut keys: Vec<Option<String>> = vec![None]; // clave pendiente por nivel (la que abre el hijo)
    let mut key: Option<String> = None;
    let mut i = 0;
    while i < c.len() {
        match c[i] {
            '"' => {
                let mut j = i + 1;
                let mut s = String::new();
                let mut closed = false;
                while j < c.len() {
                    if c[j] == '\\' && j + 1 < c.len() && c[j + 1] != '\n' {
                        s.push(match c[j + 1] { 'n' => '\n', 't' => '\t', o => o });
                        j += 2;
                    } else if c[j] == '"' {
                        closed = true;
                        break;
                    } else if c[j] == '\\' {
                        break;
                    } else {
                        s.push(c[j]);
                        j += 1;
                    }
                }
                if !closed {
                    i += 1;
                    continue;
                }
                i = j + 1;
                match key.take() {
                    None => key = Some(s),
                    Some(k) => put(at(&mut stack), k, Node::S(s)),
                }
                continue;
            }
            '{' => {
                keys.push(key.take());
                stack.push(vec![]);
            }
            '}' => {
                if stack.len() > 1 {
                    let child = stack.pop().unwrap();
                    if let Some(k) = keys.pop().unwrap() {
                        put(at(&mut stack), k, Node::M(child));
                    }
                }
                key = None;
            }
            '/' if i + 1 < c.len() && c[i + 1] == '/' => {
                while i < c.len() && c[i] != '\n' {
                    i += 1;
                }
                continue;
            }
            _ => {}
        }
        i += 1;
    }
    stack.into_iter().next().unwrap()
}

fn ci<'a>(d: &'a [(String, Node)], name: &str) -> &'a [(String, Node)] {
    for (k, v) in d {
        if k.to_lowercase() == name.to_lowercase() {
            if let Node::M(m) = v {
                return m;
            }
        }
    }
    &[]
}

fn text_of(p: &Path) -> String {
    fs::read(p).map(|b| String::from_utf8_lossy(&b).into_owned()).unwrap_or_default()
}

fn playtimes(vdf: &[(String, Node)], out: &mut HashMap<String, i64>) {
    let mut n = ci(vdf, "UserLocalConfigStore");
    for name in ["Software", "Valve", "Steam", "apps"] {
        n = ci(n, name);
    }
    for (appid, app) in n {
        if let Node::M(a) = app {
            for (k, v) in a {
                let kl = k.to_lowercase();
                if kl == "playtime" || kl == "playtime_forever" {
                    if let Node::S(s) = v {
                        if let Ok(m) = s.trim().parse::<i64>() {
                            if m > 0 {
                                let e = out.entry(appid.clone()).or_insert(0);
                                *e = (*e).max(m);
                            }
                        }
                    }
                }
            }
        }
    }
}

fn normalize(s: &str) -> String {
    s.to_lowercase().replace('™', "").replace('®', "").chars().filter(|c| c.is_alphanumeric()).collect()
}

fn get_s<'a>(m: &'a [(String, Node)], k: &str) -> Option<&'a str> {
    m.iter().find(|e| e.0 == k).and_then(|e| if let Node::S(s) = &e.1 { Some(s.as_str()) } else { None })
}

fn libraries(steam: &Path) -> Vec<PathBuf> {
    let first = steam.join("steamapps");
    let mut libs = vec![first.clone()];
    let v = parse_vdf(&text_of(&first.join("libraryfolders.vdf")));
    for (k, node) in &v {
        if k == "libraryfolders" {
            if let Node::M(items) = node {
                for (_, e) in items {
                    let p = match e {
                        Node::M(m) => get_s(m, "path").map(|s| s.to_string()),
                        Node::S(s) => Some(s.clone()),
                    };
                    if let Some(p) = p.filter(|p| !p.is_empty()) {
                        let l = Path::new(&p).join("steamapps");
                        if !libs.contains(&l) {
                            libs.push(l);
                        }
                    }
                }
            }
        }
    }
    libs
}

#[pyfunction]
#[pyo3(signature = (game_names, steam))]
pub fn steam_read_hours<'py>(py: Python<'py>, game_names: Vec<String>, steam: String) -> PyResult<Bound<'py, PyDict>> {
    let steam = PathBuf::from(steam);
    let (minutes, names) = py.detach(|| {
        let mut minutes: HashMap<String, i64> = HashMap::new();
        let ud = steam.join("userdata");
        if let Ok(rd) = fs::read_dir(&ud) {
            let mut dirs: Vec<PathBuf> = rd.flatten().map(|e| e.path()).collect();
            dirs.sort();
            for d in dirs {
                playtimes(&parse_vdf(&text_of(&d.join("config").join("localconfig.vdf"))), &mut minutes);
            }
        }
        let mut names: HashMap<String, String> = HashMap::new();
        if !minutes.is_empty() {
            for lib in libraries(&steam) {
                if let Ok(rd) = fs::read_dir(&lib) {
                    for e in rd.flatten() {
                        let f = e.file_name().to_string_lossy().into_owned();
                        if !(f.starts_with("appmanifest_") && f.ends_with(".acf")) {
                            continue;
                        }
                        let v = parse_vdf(&text_of(&e.path()));
                        let st = ci(&v, "AppState");
                        let stem = f.trim_end_matches(".acf").splitn(2, '_').last().unwrap_or("").to_string();
                        if let Some(n) = get_s(st, "name").filter(|n| !n.is_empty()) {
                            let id = get_s(st, "appid").filter(|s| !s.is_empty()).map(|s| s.to_string()).unwrap_or(stem);
                            if !id.is_empty() {
                                names.insert(id, n.to_string());
                            }
                        }
                    }
                }
            }
        }
        (minutes, names)
    });
    let out = PyDict::new(py);
    if minutes.is_empty() {
        out.set_item("ok", false)?;
        out.set_item("error", "nodata")?;
        out.set_item("matches", PyDict::new(py))?;
        return Ok(out);
    }
    let mut by_norm: HashMap<String, i64> = HashMap::new();
    for (id, nm) in &names {
        let n = normalize(nm);
        if let Some(&m) = minutes.get(id) {
            if !n.is_empty() && m != 0 {
                let e = by_norm.entry(n).or_insert(0);
                *e = (*e).max(m);
            }
        }
    }
    let matches = PyDict::new(py);
    for g in &game_names {
        if let Some(m) = by_norm.get(&normalize(g)).filter(|_| !normalize(g).is_empty()) {
            matches.set_item(g, *m)?;
        }
    }
    out.set_item("ok", true)?;
    out.set_item("error", "")?;
    out.set_item("matches", matches)?;
    Ok(out)
}

fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().map(|f| f != 0.0).unwrap_or(true),
        Value::String(s) => !s.is_empty(),
        Value::Array(a) => !a.is_empty(),
        Value::Object(o) => !o.is_empty(),
    }
}

fn pystr(v: &Value) -> String {
    match v {
        Value::Null => String::new(),
        Value::String(s) => s.clone(),
        o => o.to_string(),
    }
}

fn norm_path(p: &str) -> String {
    p.trim().trim_matches('"').replace('\\', "/").trim_end_matches('/').to_lowercase()
}

/// [{name, app, root}] de los manifiestos .item de Epic (carpeta más específica primero).
#[pyfunction]
pub fn epic_load_manifests<'py>(py: Python<'py>, folder: String) -> PyResult<Bound<'py, PyList>> {
    let items: Vec<(String, String, String)> = py.detach(|| {
        let mut out = vec![];
        let Ok(rd) = fs::read_dir(&folder) else { return out };
        let mut files: Vec<PathBuf> = rd.flatten().map(|e| e.path()).filter(|p| p.extension().map(|x| x == "item").unwrap_or(false)).collect();
        files.sort();
        for f in files {
            let Ok(b) = fs::read(&f) else { continue };
            let b = b.strip_prefix(&[0xEF, 0xBB, 0xBF][..]).unwrap_or(&b);
            let Ok(m) = serde_json::from_slice::<Value>(b) else { continue };
            let Some(o) = m.as_object() else { continue };
            if o.get("bIsIncompleteInstall").map(truthy).unwrap_or(false) {
                continue;
            }
            let name = o.get("DisplayName").filter(|v| truthy(v)).map(pystr).unwrap_or_default().trim().to_string();
            let root = norm_path(&o.get("InstallLocation").filter(|v| truthy(v)).map(pystr).unwrap_or_default());
            let cats: Vec<String> = o.get("AppCategories").and_then(|v| v.as_array()).map(|a| a.iter().map(|c| pystr(c).to_lowercase()).collect()).unwrap_or_default();
            if name.is_empty() || root.is_empty() || (!cats.is_empty() && !cats.iter().any(|c| c == "games")) {
                continue;
            }
            let app = ["AppName", "CatalogItemId"].iter().filter_map(|k| o.get(*k)).find(|v| truthy(v)).map(pystr).unwrap_or(name.clone());
            out.push((name, app, root));
        }
        out.sort_by_key(|x| std::cmp::Reverse(x.2.chars().count()));
        out
    });
    let list = PyList::empty(py);
    for (name, app, root) in items {
        let d = PyDict::new(py);
        d.set_item("name", name)?;
        d.set_item("app", app)?;
        d.set_item("root", root)?;
        list.append(d)?;
    }
    Ok(list)
}
