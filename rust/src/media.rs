//! Lo que suena ahora, desde la sesión multimedia de Windows (equivale a core/media.py).
//! Un hilo escucha los eventos de las sesiones y guarda una foto del estado; una revisión lenta (5 s) cubre
//! los eventos que Windows no avisa. `now_playing` solo lee esa foto, así que casi no gasta CPU.
use pyo3::exceptions::PyRuntimeError;
use pyo3::prelude::*;
use pyo3::types::{PyDict, PyDictMethods};
use std::sync::{Arc, Condvar, Mutex, OnceLock};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use windows::Foundation::TypedEventHandler;
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session,
    GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};
use windows::core::Ref;
use windows::Media::Control::{MediaPropertiesChangedEventArgs as MpArgs, PlaybackInfoChangedEventArgs as PiArgs, SessionsChangedEventArgs as ScArgs};

const SLOW_CHECK: Duration = Duration::from_secs(6);
const DEBOUNCE: Duration = Duration::from_secs(1);
const FILETIME_UNIX_EPOCH: i64 = 116_444_736_000_000_000; // 100 ns entre 1601 y 1970

#[derive(Clone)]
struct Track {
    app: String,
    playing: bool,
    title: String,
    artist: String,
    album: String,
    pos: Option<f64>,   // posición al momento `stamp`
    dur: f64,
    stamp: f64,         // segundos unix en que se calculó pos
}

struct Shared {
    tracks: Mutex<Option<Vec<Track>>>,   // None = aún sin primera foto
    dirty: Mutex<bool>,
    cv: Condvar,
    ready: Condvar,
    error: Mutex<Option<String>>,
}

static SHARED: OnceLock<Arc<Shared>> = OnceLock::new();

fn now_unix() -> f64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs_f64()).unwrap_or(0.0)
}

fn clean_artist(artist: &str, album: &str) -> (String, String) {
    for sep in [" — ", " – "] {
        if let Some((a, b)) = artist.split_once(sep) {
            if !a.is_empty() && !b.is_empty() {
                let alb = if album.is_empty() { b.to_string() } else { album.to_string() };
                return (a.to_string(), alb);
            }
        }
    }
    (artist.to_string(), album.to_string())
}

const PLATFORMS: &[(&str, &[&str])] = &[
    ("apple", &["applemusic", "itunes", "appleinc."]),
    ("spotify", &["spotify"]),
    ("youtube", &["youtube music", "youtubemusic", "youtube-music"]),
    ("deezer", &["deezer"]),
    ("tidal", &["tidal"]),
    ("amazon", &["amazonmusic", "amazon music", "amazonmobilellc"]),
    ("browser", &["chrome", "msedge", "firefox", "opera", "brave", "vivaldi", "arc"]),
];

fn platform_of(app: &str) -> &'static str {
    let a = app.to_lowercase();
    PLATFORMS.iter().find(|(_, m)| m.iter().any(|x| a.contains(x))).map(|(k, _)| *k).unwrap_or("other")
}

const AD_TITLES: &[&str] = &[
    "advertisement", "advertising", "ad", "anuncio", "publicidad", "anúncio", "publicidade", "werbung",
    "publicité", "annonce", "pubblicità", "annuncio", "reclame", "reklam", "reklama", "реклама",
    "広告", "광고", "广告", "廣告",
];

/// Anuncio de Spotify Free (no una canción): título genérico y sin artista.
fn is_ad(platform: &str, title: &str, artist: &str, album: &str) -> bool {
    if platform != "spotify" {
        return false;
    }
    let t = title.trim().to_lowercase();
    let a = artist.trim().to_lowercase();
    if AD_TITLES.contains(&t.as_str()) && (a.is_empty() || a == "spotify" || a == t) {
        return true;
    }
    a.is_empty() && album.trim().is_empty() && t.starts_with("spotify")
}

fn matches_only(app: &str, only: &str) -> bool {
    let app = app.to_lowercase();
    let items: Vec<String> = only.split(';').map(|x| x.trim().to_lowercase()).filter(|x| !x.is_empty()).collect();
    items.is_empty() || items.iter().any(|i| app.contains(i.as_str()))
}

fn read_session(s: &Session, cached: Option<&Track>, reload: bool) -> Option<Track> {
    let app = s.SourceAppUserModelId().ok()?.to_string();
    let playing = s.GetPlaybackInfo().ok()?.PlaybackStatus().ok()? == Status::Playing;
    let (mut title, mut artist, mut album) = (String::new(), String::new(), String::new());
    match cached {
        // Sin avisos de cambio: se reutiliza el título (la canción dura lo que dura, no hace falta releerla).
        Some(c) if !reload && c.app == app => {
            title = c.title.clone();
            artist = c.artist.clone();
            album = c.album.clone();
        }
        _ => {
            if let Ok(p) = s.TryGetMediaPropertiesAsync().and_then(|o| o.get()) {
                title = p.Title().map(|x| x.to_string()).unwrap_or_default();
                artist = p.Artist().map(|x| x.to_string()).unwrap_or_default();
                album = p.AlbumTitle().map(|x| x.to_string()).unwrap_or_default();
            }
        }
    }
    let (mut pos, mut dur) = (None, 0.0);
    if let Ok(tl) = s.GetTimelineProperties() {
        let ticks = |t: windows::Foundation::TimeSpan| t.Duration as f64 / 1e7;
        if let (Ok(st), Ok(en), Ok(p)) = (tl.StartTime(), tl.EndTime(), tl.Position()) {
            let d = ticks(en) - ticks(st);
            if d > 1.0 {
                let mut p = ticks(p);
                if playing {
                    if let Ok(lu) = tl.LastUpdatedTime() {
                        let lu_unix = (lu.UniversalTime - FILETIME_UNIX_EPOCH) as f64 / 1e7;
                        p += (now_unix() - lu_unix).max(0.0);
                    }
                }
                pos = Some(p.clamp(0.0, d));
                dur = d;
            }
        }
    }
    Some(Track { app, playing, title, artist, album, pos, dur, stamp: now_unix() })
}

fn ping(sh: &Arc<Shared>) {
    *sh.dirty.lock().unwrap() = true;
    sh.cv.notify_one();
}

type Regs = Vec<(Session, [i64; 2])>;

fn register(mgr: &Manager, regs: &mut Regs, shared: &Arc<Shared>) {
    for (s, t) in regs.drain(..) {
        let _ = s.RemoveMediaPropertiesChanged(t[0]);
        let _ = s.RemovePlaybackInfoChanged(t[1]);
    }
    let Ok(list) = mgr.GetSessions() else { return };
    for s in list {
        // No se escucha la línea de tiempo: Windows la avisa muy seguido y la posición se calcula sola.
        let (a, b) = (shared.clone(), shared.clone());
        let t1 = s.MediaPropertiesChanged(&TypedEventHandler::<Session, MpArgs>::new(move |_: Ref<Session>, _: Ref<MpArgs>| { ping(&a); Ok(()) }));
        let t2 = s.PlaybackInfoChanged(&TypedEventHandler::<Session, PiArgs>::new(move |_: Ref<Session>, _: Ref<PiArgs>| { ping(&b); Ok(()) }));
        if let (Ok(t1), Ok(t2)) = (t1, t2) {
            regs.push((s, [t1, t2]));
        }
    }
}

fn worker(shared: Arc<Shared>) -> windows::core::Result<()> {
    let mgr = Manager::RequestAsync()?.get()?;
    let m_sessions = shared.clone();
    let _t = mgr.SessionsChanged(&TypedEventHandler::<Manager, ScArgs>::new(move |_: Ref<Manager>, _: Ref<ScArgs>| { ping(&m_sessions); Ok(()) }))?;
    let mut regs: Regs = Vec::new();
    let mut need_register = true;
    let mut reload = true;
    let mut last: Vec<Track> = Vec::new();
    loop {
        if need_register {
            register(&mgr, &mut regs, &shared);
            need_register = false;
        }
        let mut snap = Vec::new();
        let mut count = 0usize;
        if let Ok(list) = mgr.GetSessions() {
            for s in list {
                count += 1;
                let app = s.SourceAppUserModelId().map(|x| x.to_string()).unwrap_or_default();
                let cached = last.iter().find(|t| t.app == app);
                if let Some(t) = read_session(&s, cached, reload) {
                    snap.push(t);
                }
            }
        }
        if count != regs.len() {
            need_register = true;           // la lista cambió sin aviso
        }
        last = snap.clone();
        *shared.tracks.lock().unwrap() = Some(snap);
        shared.ready.notify_all();
        // Espera un aviso de cambio (canción, pausa, sesión nueva) o la revisión lenta de 6 s.
        let ev = {
            let mut d = shared.dirty.lock().unwrap();
            if !*d {
                d = shared.cv.wait_timeout(d, SLOW_CHECK).unwrap().0;
            }
            let ev = *d;
            *d = false;
            ev
        };
        reload = true;                      // cada 6 s se comprueba que siga sonando lo mismo
        if ev {
            need_register = true;
            std::thread::sleep(DEBOUNCE);   // avisos seguidos se juntan en una sola lectura
            *shared.dirty.lock().unwrap() = false;
        }
    }
}

fn start() -> Arc<Shared> {
    SHARED
        .get_or_init(|| {
            let sh = Arc::new(Shared { tracks: Mutex::new(None), dirty: Mutex::new(false), cv: Condvar::new(), ready: Condvar::new(), error: Mutex::new(None) });
            let for_thread = sh.clone();
            std::thread::Builder::new()
                .name("freepresence-media".into())
                .spawn(move || {
                    if let Err(e) = worker(for_thread.clone()) {
                        *for_thread.error.lock().unwrap() = Some(e.to_string());
                        for_thread.ready.notify_all();
                    }
                })
                .ok();
            sh
        })
        .clone()
}

/// {title, artist, album, app, platform, position, duration} de lo que suena, o None.
/// Lanza RuntimeError si Windows no deja leer las sesiones multimedia (Python usa entonces su respaldo).
#[pyfunction]
#[pyo3(signature = (only="", apps=None))]
pub fn now_playing<'py>(
    py: Python<'py>,
    only: &str,
    apps: Option<&Bound<'py, PyDict>>,
) -> PyResult<Option<Bound<'py, PyDict>>> {
    let allowed: Vec<(String, bool)> = match apps {
        Some(d) => d
            .iter()
            .filter_map(|(k, v)| Some((k.extract::<String>().ok()?, v.extract::<bool>().unwrap_or(true))))
            .collect(),
        None => Vec::new(),
    };
    let sh = start();
    let tracks = py.detach(|| {
        let mut g = sh.tracks.lock().unwrap();
        let t0 = std::time::Instant::now();
        while g.is_none() {
            if let Some(e) = sh.error.lock().unwrap().clone() {
                return Err(e);
            }
            if t0.elapsed() > Duration::from_secs(3) {
                return Err("sin respuesta de las sesiones multimedia".to_string());
            }
            g = sh.ready.wait_timeout(g, Duration::from_millis(100)).unwrap().0;
        }
        Ok(g.clone().unwrap_or_default())
    });
    let tracks = tracks.map_err(PyRuntimeError::new_err)?;
    let now = now_unix();
    for t in tracks {
        if !matches_only(&t.app, only) {
            continue;
        }
        let plat = platform_of(&t.app);
        if allowed.iter().any(|(k, v)| k == plat && !*v) {
            continue;
        }
        if !t.playing || t.title.is_empty() {
            continue;
        }
        let (artist, album) = clean_artist(&t.artist, &t.album);
        if is_ad(plat, &t.title, &artist, &album) {
            continue;
        }
        let pos = t.pos.map(|p| if t.playing { (p + (now - t.stamp)).clamp(0.0, t.dur) } else { p });
        let d = PyDict::new(py);
        d.set_item("title", t.title)?;
        d.set_item("artist", artist)?;
        d.set_item("album", album)?;
        d.set_item("app", t.app)?;
        d.set_item("platform", plat)?;
        d.set_item("position", pos)?;
        d.set_item("duration", if pos.is_some() { t.dur } else { 0.0 })?;
        return Ok(Some(d));
    }
    Ok(None)
}
