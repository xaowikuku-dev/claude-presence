//! Detección de Claude (igual que core/detect.py): clasificación de procesos/ventanas y transcripts locales.
//! Los procesos y ventanas los entrega quien llama (en Windows, vía módulo `winsys`).
use regex::Regex;
use serde_json::Value;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::sync::OnceLock;

const GRACE: f64 = 10.0;
const BROWSERS: [&str; 7] = ["chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc"];
const SKIP_TITLE: [&str; 10] = ["chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc", "explorer", "windowsterminal", "code"];

macro_rules! rx {
    ($name:ident, $p:expr) => {
        fn $name() -> &'static Regex {
            static R: OnceLock<Regex> = OnceLock::new();
            R.get_or_init(|| Regex::new($p).unwrap())
        }
    };
}
rx!(cli_re, r"(?i)claude-code|\\\.local\\bin\\|\\\.claude\\|node_modules|\\npm\\");
rx!(desk_re, r"(?i)Anthropic|WindowsApps|\\Claude\\|\\Programs\\claude");
rx!(node_re, r"(?i)claude-code|@anthropic-ai[\\/]claude");
rx!(web_re, r"(^|\s[-–—]\s)Claude(\s[-–—]\s|$)");
rx!(model_re, r#""model"\s*:\s*"(claude-[^"]+)""#);
rx!(cwd_re, r#""cwd"\s*:\s*"((?:[^"\\]|\\.)*)""#);

pub fn format_model(model_id: &str) -> String {
    if model_id.is_empty() {
        return String::new();
    }
    let mut s = model_id.to_lowercase();
    if let Some(r) = s.strip_prefix("claude-") {
        s = r.to_string();
    }
    if s.ends_with(']') {
        if let Some(i) = s.rfind('[') {
            s.truncate(i);
        }
    }
    let t = s.trim_end_matches("-latest").to_string();
    s = if s.ends_with("-latest") { t } else { s };
    if s.len() > 9 && s.as_bytes()[s.len() - 9] == b'-' && s[s.len() - 8..].bytes().all(|b| b.is_ascii_digit()) {
        s.truncate(s.len() - 9);
    }
    let (mut fam, mut nums) = (String::new(), Vec::new());
    for p in s.split('-') {
        if (1..=2).contains(&p.len()) && p.bytes().all(|b| b.is_ascii_digit()) {
            nums.push(p.to_string());
        } else if !p.is_empty() && p.bytes().all(|b| b.is_ascii_lowercase()) && fam.is_empty() {
            let mut c = p.chars();
            fam = c.next().unwrap().to_uppercase().collect::<String>() + c.as_str();
        }
    }
    let name = if nums.is_empty() { fam } else { format!("{} {}", fam, nums.join(".")).trim().to_string() };
    if name.is_empty() { model_id.to_string() } else { name }
}

/// (modelo legible, carpeta de trabajo) del final de un transcript.
pub fn parse_tail(text: &str) -> (String, String) {
    let model = model_re().captures_iter(text).last().map(|c| format_model(&c[1])).unwrap_or_default();
    let cwd = cwd_re().captures_iter(text).last().map(|c| c[1].replace("\\\\", "\\").replace("\\/", "/")).unwrap_or_default();
    let project = if cwd.is_empty() { String::new() } else { cwd.trim_end_matches(['\\', '/']).rsplit(['\\', '/']).next().unwrap_or("").to_string() };
    (model, project)
}

fn read_tail(path: &str, size: u64) -> std::io::Result<String> {
    use std::io::{Read, Seek, SeekFrom};
    let mut f = std::fs::File::open(path)?;
    let len = f.seek(SeekFrom::End(0))?;
    f.seek(SeekFrom::Start(len.saturating_sub(size)))?;
    let mut b = vec![];
    f.read_to_end(&mut b)?;
    Ok(String::from_utf8_lossy(&b).into_owned())
}

#[derive(Default, Clone, Debug, PartialEq)]
pub struct ProcState {
    pub desktop: bool,
    pub cli: bool,
    pub web: bool,
    /// (nombre, pid, ruta)
    pub claude_procs: Vec<(String, u32, String)>,
}

impl ProcState {
    pub fn alive(&self) -> bool {
        self.desktop || self.cli || self.web
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct Candidate {
    pub source: String,
    pub score: f64,
    pub status: String,
    pub model: String,
    pub project: String,
    pub subagents: i64,
    pub sessions: i64,
    pub when: f64,
}

impl Candidate {
    fn new(source: &str, score: f64, status: &str) -> Self {
        Candidate { source: source.into(), score, status: status.into(), model: String::new(), project: String::new(), subagents: 0, sessions: 0, when: 0.0 }
    }
    pub fn as_value(&self) -> Value {
        serde_json::json!({"source": self.source, "status": self.status, "model": self.model, "project": self.project, "subagents": self.subagents, "sessions": self.sessions})
    }
}

pub fn transcript_roots(cfg: &Value, env: &HashMap<String, String>) -> Vec<(String, &'static str)> {
    let join = |a: &str, b: &[&str]| -> String { let mut p = std::path::PathBuf::from(a); for x in b { p.push(x); } p.to_string_lossy().into_owned() };
    let mut roots = vec![];
    let home = env.get("USERPROFILE").cloned().unwrap_or_default();
    if let Some(c) = env.get("CLAUDE_CONFIG_DIR").filter(|c| !c.is_empty()) {
        roots.push((join(c, &["projects"]), "code"));
    }
    roots.push((join(&home, &[".claude", "projects"]), "code"));
    let mut app_dirs = vec![];
    if let Some(a) = env.get("APPDATA").filter(|a| !a.is_empty()) {
        app_dirs.push(join(a, &["Claude"]));
    }
    if let Some(l) = env.get("LOCALAPPDATA").filter(|l| !l.is_empty()) {
        let pk = join(l, &["Packages"]);
        if let Ok(rd) = std::fs::read_dir(&pk) {
            for e in rd.flatten() {
                let n = e.file_name().to_string_lossy().into_owned();
                if n.starts_with("Claude_") {
                    app_dirs.push(join(&pk, &[&n, "LocalCache", "Roaming", "Claude"]));
                }
            }
        }
    }
    for a in &app_dirs {
        roots.push((join(a, &["local-agent-mode-sessions"]), "work"));
        roots.push((join(a, &["claude-code-sessions"]), "code"));
    }
    for x in cfg.get("extraPaths").and_then(|v| v.as_str()).unwrap_or("").split(';') {
        if !x.trim().is_empty() {
            roots.push((x.trim().to_string(), "code"));
        }
    }
    roots
}

fn short(name: &str) -> String {
    let n = name.to_lowercase();
    n.strip_suffix(".exe").map(|s| s.to_string()).unwrap_or(n)
}

fn flag(cfg: &Value, k: &str) -> bool {
    match cfg.get(k) {
        Some(Value::Bool(b)) => *b,
        Some(Value::Number(n)) => n.as_f64().map(|f| f != 0.0).unwrap_or(false),
        Some(Value::String(s)) => !s.is_empty(),
        _ => false,
    }
}

/// Un proceso: (pid, ppid, nombre, ruta, línea de comandos).
pub type Proc = (u32, u32, String, String, Vec<String>);

/// Decide qué Claude está abierto de verdad (ver core/detect.py::classify).
pub fn classify(procs: &[Proc], wins: &[(u32, String)], cfg: &Value) -> ProcState {
    let mut ps = ProcState::default();
    let win_pids: HashSet<u32> = wins.iter().map(|w| w.0).collect();
    let (mut names, mut parent): (HashMap<u32, String>, HashMap<u32, u32>) = (HashMap::new(), HashMap::new());
    let (mut desk_pids, mut cli_pids): (HashSet<u32>, Vec<u32>) = (HashSet::new(), vec![]);
    for (pid, ppid, name, path, cmd) in procs {
        let name = short(name);
        names.insert(*pid, name.clone());
        parent.insert(*pid, *ppid);
        if name.starts_with("claudepresence") || name.starts_with("freepresence") {
            continue;
        }
        if name.starts_with("claude") {
            ps.claude_procs.push((name.clone(), *pid, path.clone()));
            if cli_re().is_match(path) {
                cli_pids.push(*pid);
            } else if desk_re().is_match(path) || win_pids.contains(pid) {
                desk_pids.insert(*pid);
            } else {
                cli_pids.push(*pid);
            }
        } else if name == "node" && node_re().is_match(&cmd.join(" ")) {
            cli_pids.push(*pid);
        }
    }
    let mut desk_visible = desk_pids.iter().any(|p| win_pids.contains(p));
    if !desk_visible {
        desk_visible = wins.iter().any(|(pid, t)| !SKIP_TITLE.contains(&names.get(pid).map(|s| s.as_str()).unwrap_or("")) && t == "Claude");
    }
    ps.desktop = desk_visible;
    let under_desktop = |pid: u32| -> bool {
        let mut seen = HashSet::new();
        let mut cur = parent.get(&pid).copied().unwrap_or(0);
        while cur != 0 && !seen.contains(&cur) && seen.len() < 8 {
            if desk_pids.contains(&cur) {
                return true;
            }
            seen.insert(cur);
            cur = parent.get(&cur).copied().unwrap_or(0);
        }
        false
    };
    for pid in &cli_pids {
        if under_desktop(*pid) {
            if desk_visible {
                ps.cli = true;
            }
        } else {
            ps.cli = true;
        }
    }
    if flag(cfg, "detectWeb") {
        ps.web = wins.iter().any(|(pid, t)| BROWSERS.contains(&names.get(pid).map(|s| s.as_str()).unwrap_or("")) && web_re().is_match(t));
    }
    ps
}

/// (ruta, mtime, origen, es de subagente)
pub type Item = (String, f64, &'static str, bool);

fn iter_jsonl(root: &str, mut f: impl FnMut(&Path, &std::fs::Metadata)) {
    let mut stack = vec![std::path::PathBuf::from(root)];
    while let Some(d) = stack.pop() {
        let Ok(rd) = std::fs::read_dir(&d) else { continue };
        for e in rd.flatten() {
            let Ok(ft) = e.file_type() else { continue };
            if ft.is_dir() {
                stack.push(e.path());
            } else if e.file_name().to_string_lossy().ends_with(".jsonl") {
                if let Ok(m) = e.metadata() {
                    f(&e.path(), &m);
                }
            }
        }
    }
}

pub struct Detector {
    env: HashMap<String, String>,
    info_cache: HashMap<String, (f64, String, String)>,
    pub last_activity_ts: f64,
    pub last_alive_ts: f64,
}

impl Detector {
    pub fn new(env: HashMap<String, String>) -> Self {
        Detector { env, info_cache: HashMap::new(), last_activity_ts: 0.0, last_alive_ts: 0.0 }
    }

    pub fn from_process_env() -> Self {
        Self::new(std::env::vars().collect())
    }

    /// Marca que Claude estaba vivo en `now` (llamar tras clasificar los procesos).
    pub fn note_alive(&mut self, ps: &ProcState, now: f64) {
        if ps.alive() {
            self.last_alive_ts = now;
        }
    }

    pub fn recent_transcripts(&self, cfg: &Value, min_ts: f64) -> Vec<Item> {
        let mut items = vec![];
        for (root, source) in transcript_roots(cfg, &self.env) {
            if !Path::new(&root).is_dir() {
                continue;
            }
            iter_jsonl(&root, |p, m| {
                let mt = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| d.as_secs_f64()).unwrap_or(0.0);
                if mt > min_ts {
                    let path = p.to_string_lossy().into_owned();
                    let sub = path.contains(&format!("{0}subagents{0}", std::path::MAIN_SEPARATOR));
                    items.push((path, mt, source, sub));
                }
            });
        }
        items
    }

    fn transcript_info(&mut self, path: &str, mtime: f64) -> (String, String) {
        if let Some(c) = self.info_cache.get(path).filter(|c| c.0 == mtime) {
            return (c.1.clone(), c.2.clone());
        }
        let (m, p) = read_tail(path, 524288).map(|t| parse_tail(&t)).unwrap_or_default();
        if self.info_cache.len() > 200 {
            self.info_cache.clear();
        }
        self.info_cache.insert(path.to_string(), (mtime, m.clone(), p.clone()));
        (m, p)
    }

    /// Estado completo a partir de los procesos ya clasificados y los transcripts recientes.
    pub fn state_from(&mut self, cfg: &Value, now: f64, ps: &ProcState, items: &[Item]) -> Option<Candidate> {
        let idle = cfg.get("idleSeconds").and_then(|v| v.as_f64()).unwrap_or(60.0);
        let any_proc = ps.desktop || ps.cli;
        let mut cands: Vec<Candidate> = vec![];
        let mut newest_any = 0.0f64;
        for src in ["code", "work"] {
            if !flag(cfg, if src == "code" { "detectCode" } else { "detectWork" }) {
                continue;
            }
            let mine: Vec<&Item> = items.iter().filter(|i| i.2 == src).collect();
            let mut main: Vec<&Item> = mine.iter().copied().filter(|i| !i.3).collect();
            main.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
            let age = main.first().map(|m| now - m.1).unwrap_or(1e9);
            let subs = mine.iter().filter(|i| i.3 && now - i.1 <= idle).count() as i64;
            if let Some(m) = main.first() {
                newest_any = newest_any.max(m.1);
            }
            let mut active = age <= idle || subs > 0;
            if !any_proc && now - self.last_alive_ts > GRACE {
                active = false;
            }
            let recent = age <= 600.0;
            let present = if src == "code" { active || ps.cli || (ps.desktop && recent) } else { active || (ps.desktop && recent) };
            if !present {
                continue;
            }
            let (mut model, mut project) = (String::new(), String::new());
            if let Some(m) = main.first() {
                (model, project) = self.transcript_info(&m.0, m.1);
            }
            let (score, status) = if active { (4.0, "working") } else if recent { (3.0, "idle") } else { (2.0, "idle") };
            let mut c = Candidate::new(src, score, status);
            c.model = model;
            c.project = project;
            c.subagents = subs;
            c.sessions = main.iter().filter(|i| now - i.1 <= 600.0).count() as i64;
            c.when = main.first().map(|m| m.1).unwrap_or(0.0);
            cands.push(c);
        }
        if flag(cfg, "detectDesktop") && ps.desktop {
            cands.push(Candidate::new("desktop", 1.0, "open"));
        }
        if ps.web {
            cands.push(Candidate::new("web", 1.5, "open"));
        }
        if newest_any > 0.0 {
            self.last_activity_ts = self.last_activity_ts.max(newest_any);
        }
        let mut best: Option<Candidate> = None;
        for c in cands {
            if best.as_ref().map(|b| (c.score, c.when) > (b.score, b.when)).unwrap_or(true) {
                best = Some(c);
            }
        }
        best
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn p(pid: u32, ppid: u32, name: &str, path: &str) -> Proc {
        (pid, ppid, name.into(), path.into(), vec![])
    }

    #[test]
    fn modelo_y_proyecto_del_transcript() {
        assert_eq!(format_model("claude-opus-4-5-20251101"), "Opus 4.5");
        assert_eq!(format_model("claude-sonnet-5-5[1m]"), "Sonnet 5.5");
        assert_eq!(format_model("claude-haiku-latest"), "Haiku");
        let (m, pr) = parse_tail(r#"{"model":"claude-opus-4-1"} {"cwd":"C:\\Users\\W\\mi-app\\"}"#);
        assert_eq!((m.as_str(), pr.as_str()), ("Opus 4.1", "mi-app"));
    }

    #[test]
    fn escritorio_solo_con_ventana_y_cli_de_terminal_siempre() {
        let cfg = json!({"detectWeb": true});
        let procs = vec![
            p(1, 0, "Claude.exe", r"C:\Program Files\WindowsApps\Claude\claude.exe"),
            p(2, 1, "claude.exe", r"C:\Users\W\.local\bin\claude.exe"),
            p(3, 0, "chrome.exe", ""),
        ];
        let sin_ventana = classify(&procs, &[], &cfg);
        assert_eq!((sin_ventana.desktop, sin_ventana.cli), (false, false));
        let con = classify(&procs, &[(1, "Claude".into()), (3, "Inicio - Claude".into())], &cfg);
        assert_eq!((con.desktop, con.cli, con.web), (true, true, true));
        let terminal = classify(&[p(9, 0, "claude.exe", r"C:\Users\W\.local\bin\claude.exe")], &[], &cfg);
        assert!(terminal.cli && !terminal.desktop);
    }
}
