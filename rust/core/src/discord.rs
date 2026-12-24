//! Discord Rich Presence por el pipe local (equivale a core/discord.py).
//! `Error::Io` = problema de conexión; `Error::Rejected` = Discord o la actividad lo rechazaron. Sin PyO3.
use serde_json::{json, Map, Value};
use std::fs::{File, OpenOptions};
use std::io::{self, Read, Write};
use std::thread::sleep;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const PIPE_COUNT: u32 = 10;
// Discord «Phoenix» tarda ~50 ms en volver a aceptar conexiones: se abre UNA vez y, si está ocupado, se reintenta.
const BUSY_RETRIES: u32 = 3;
const BUSY_WAIT: Duration = Duration::from_millis(100);
const ERROR_PIPE_BUSY: i32 = 231;
const ERROR_INVALID_PARAMETER: i32 = 87;
const RESPONSE_TIMEOUT: Duration = Duration::from_secs(10);
const MAX_FRAME: usize = 1 << 20;

const OP_HANDSHAKE: u32 = 0;
const OP_FRAME: u32 = 1;
const OP_CLOSE: u32 = 2;
const OP_PING: u32 = 3;
const OP_PONG: u32 = 4;

pub enum Error {
    Io(io::Error),
    Rejected(String),
}

impl From<io::Error> for Error {
    fn from(e: io::Error) -> Self {
        Error::Io(e)
    }
}

/// Bytes listos para leer sin bloquear (así una respuesta que no llega no cuelga la app).
#[cfg(windows)]
fn available(pipe: &File) -> io::Result<usize> {
    use std::ffi::c_void;
    use std::os::windows::io::AsRawHandle;

    #[link(name = "kernel32")]
    extern "system" {
        fn PeekNamedPipe(
            pipe: *mut c_void,
            buf: *mut c_void,
            size: u32,
            read: *mut u32,
            avail: *mut u32,
            left: *mut u32,
        ) -> i32;
    }
    let mut avail = 0u32;
    // SAFETY: el handle es válido mientras viva `pipe`; solo se pide el total disponible.
    let ok = unsafe {
        PeekNamedPipe(
            pipe.as_raw_handle() as *mut c_void,
            std::ptr::null_mut(),
            0,
            std::ptr::null_mut(),
            &mut avail,
            std::ptr::null_mut(),
        )
    };
    if ok == 0 {
        Err(io::Error::last_os_error())
    } else {
        Ok(avail as usize)
    }
}

#[cfg(not(windows))]
fn available(_pipe: &File) -> io::Result<usize> {
    Err(io::Error::new(io::ErrorKind::Unsupported, "solo Windows"))
}

fn read_exact(pipe: &mut File, buf: &mut [u8], deadline: Instant) -> io::Result<()> {
    let mut done = 0;
    while done < buf.len() {
        let ready = available(pipe)?.min(buf.len() - done);
        if ready == 0 {
            if Instant::now() >= deadline {
                return Err(io::Error::new(io::ErrorKind::TimedOut, "Discord no responde"));
            }
            sleep(Duration::from_millis(5));
            continue;
        }
        let n = pipe.read(&mut buf[done..done + ready])?;
        if n == 0 {
            return Err(io::Error::new(io::ErrorKind::UnexpectedEof, "pipe cerrado"));
        }
        done += n;
    }
    Ok(())
}

fn write_frame(pipe: &mut File, op: u32, payload: &Value) -> io::Result<()> {
    let body = payload.to_string();
    let mut frame = Vec::with_capacity(8 + body.len());
    frame.extend_from_slice(&op.to_le_bytes());
    frame.extend_from_slice(&(body.len() as u32).to_le_bytes());
    frame.extend_from_slice(body.as_bytes());
    pipe.write_all(&frame)
}

/// Siguiente mensaje de Discord (contesta los ping por el camino).
fn read_frame(pipe: &mut File) -> Result<(u32, Value), Error> {
    let deadline = Instant::now() + RESPONSE_TIMEOUT;
    loop {
        let mut head = [0u8; 8];
        read_exact(pipe, &mut head, deadline)?;
        let op = u32::from_le_bytes([head[0], head[1], head[2], head[3]]);
        let len = u32::from_le_bytes([head[4], head[5], head[6], head[7]]) as usize;
        if len > MAX_FRAME {
            return Err(Error::Rejected("respuesta demasiado grande".into()));
        }
        let mut body = vec![0u8; len];
        read_exact(pipe, &mut body, deadline)?;
        let data: Value = serde_json::from_slice(&body)
            .map_err(|e| Error::Rejected(format!("respuesta no válida: {e}")))?;
        if op == OP_PING {
            write_frame(pipe, OP_PONG, &data)?;
            continue;
        }
        return Ok((op, data));
    }
}

/// Saludo inicial; devuelve el nombre del usuario que trae el READY.
fn handshake(pipe: &mut File, client_id: &str) -> Result<String, Error> {
    write_frame(pipe, OP_HANDSHAKE, &json!({"v": 1, "client_id": client_id}))?;
    let (op, data) = read_frame(pipe)?;
    if op == OP_CLOSE || data.get("code").is_some() {
        let msg = data["message"].as_str().unwrap_or("saludo rechazado");
        return Err(Error::Rejected(msg.to_string()));
    }
    let user = &data["data"]["user"];
    let name = ["global_name", "username"]
        .iter()
        .find_map(|k| user[*k].as_str().filter(|s| !s.is_empty()))
        .unwrap_or("");
    Ok(name.to_string())
}

fn open_pipe(path: &str) -> io::Result<File> {
    let mut tries = 0;
    loop {
        match OpenOptions::new().read(true).write(true).open(path) {
            Ok(f) => return Ok(f),
            Err(e) => {
                let busy = matches!(e.raw_os_error(), Some(ERROR_PIPE_BUSY | ERROR_INVALID_PARAMETER));
                if !busy || tries >= BUSY_RETRIES {
                    return Err(e);
                }
                tries += 1;
                sleep(BUSY_WAIT);
            }
        }
    }
}

/// Recorre discord-ipc-0..9 y devuelve el primero que complete el saludo.
fn find_discord(client_id: &str) -> Result<(File, String), Error> {
    let mut last = Error::Io(io::Error::new(io::ErrorKind::NotFound, "Discord no encontrado"));
    for i in 0..PIPE_COUNT {
        let path = format!(r"\\?\pipe\discord-ipc-{i}");
        let result = open_pipe(&path)
            .map_err(Error::Io)
            .and_then(|mut pipe| handshake(&mut pipe, client_id).map(|user| (pipe, user)));
        match result {
            Ok(found) => return Ok(found),
            Err(e) => last = e,
        }
    }
    Err(last)
}

/// Quita los `null` y los objetos que queden vacíos (igual que pypresence).
fn prune(map: &mut Map<String, Value>) {
    map.retain(|_, v| {
        if let Value::Object(inner) = v {
            prune(inner);
            !inner.is_empty()
        } else {
            !v.is_null()
        }
    });
}

/// Convierte la actividad de la app (claves de pypresence) al formato de Discord.
fn build_activity(act: &Value) -> Result<Value, Error> {
    const KNOWN: [&str; 11] = [
        "activity_type", "name", "details", "state", "start", "end",
        "large_image", "large_text", "small_image", "small_text", "buttons",
    ];
    let act = act
        .as_object()
        .ok_or_else(|| Error::Rejected("la actividad no es un objeto".into()))?;
    if let Some(k) = act.keys().find(|k| !KNOWN.contains(&k.as_str())) {
        return Err(Error::Rejected(format!("clave desconocida: {k}")));
    }
    let get = |k: &str| act.get(k).cloned().unwrap_or(Value::Null);
    let time = |k: &str| match act.get(k).and_then(Value::as_f64) {
        Some(t) => Value::from(t as i64),
        None => Value::Null,
    };
    let mut out = json!({
        "type": act.get("activity_type").and_then(Value::as_i64).unwrap_or(0),
        "status_display_type": 0,
        "state": get("state"),
        "details": get("details"),
        "name": get("name"),
        "timestamps": {"start": time("start"), "end": time("end")},
        "assets": {
            "large_image": get("large_image"),
            "large_text": get("large_text"),
            "small_image": get("small_image"),
            "small_text": get("small_text"),
        },
        "buttons": get("buttons"),
        "instance": true,
    });
    if let Value::Object(map) = &mut out {
        prune(map);
    }
    Ok(out)
}

fn parse(activity_json: &str) -> Result<Value, Error> {
    let value = serde_json::from_str(activity_json)
        .map_err(|e| Error::Rejected(format!("actividad no válida: {e}")))?;
    build_activity(&value)
}

/// Lo que se mandaría a Discord para esa actividad (para las pruebas).
pub fn activity_payload(activity_json: &str) -> Result<String, Error> {
    Ok(parse(activity_json)?.to_string())
}

pub struct Client {
    pipe: Option<File>,
    client_id: String,
    user: String,
}

impl Client {
    pub fn connect(client_id: &str) -> Result<Client, Error> {
        let (pipe, user) = find_discord(client_id)?;
        Ok(Client { pipe: Some(pipe), client_id: client_id.to_string(), user })
    }

    pub fn user(&self) -> &str {
        &self.user
    }

    pub fn client_id(&self) -> &str {
        &self.client_id
    }

    pub fn update_json(&mut self, activity_json: &str) -> Result<(), Error> {
        let a = parse(activity_json)?;
        self.set_activity(Some(a))
    }

    pub fn clear(&mut self) -> Result<(), Error> {
        self.set_activity(None)
    }

    pub fn close(&mut self) {
        if let Some(mut pipe) = self.pipe.take() {
            let _ = write_frame(&mut pipe, OP_CLOSE, &json!({"v": 1, "client_id": self.client_id}));
        }
    }

    /// SET_ACTIVITY; sin actividad = borrar la presence.
    fn set_activity(&mut self, activity: Option<Value>) -> Result<(), Error> {
        let pipe = self
            .pipe
            .as_mut()
            .ok_or_else(|| Error::Io(io::Error::new(io::ErrorKind::NotConnected, "sin conexión")))?;
        let mut args = json!({"pid": std::process::id()});
        if let Some(a) = activity {
            args["activity"] = a;
        }
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos().to_string())
            .unwrap_or_default();
        write_frame(pipe, OP_FRAME, &json!({"cmd": "SET_ACTIVITY", "args": args, "nonce": nonce}))?;
        let (op, data) = read_frame(pipe)?;
        if op == OP_CLOSE {
            return Err(Error::Io(io::Error::new(io::ErrorKind::ConnectionAborted, "Discord cerró la conexión")));
        }
        if data["evt"] == "ERROR" {
            let msg = data["data"]["message"].as_str().unwrap_or("error de Discord");
            return Err(Error::Rejected(msg.to_string()));
        }
        Ok(())
    }
}

/// Implementación del `Rpc` del servicio sobre el pipe de Discord.
pub struct DiscordRpc {
    client: Option<Client>,
}

impl DiscordRpc {
    pub fn new() -> Self {
        DiscordRpc { client: None }
    }
}

impl Default for DiscordRpc {
    fn default() -> Self {
        Self::new()
    }
}

impl crate::service::Rpc for DiscordRpc {
    fn connected(&self) -> bool {
        self.client.is_some()
    }
    fn user(&self) -> String {
        self.client.as_ref().map(|c| c.user().to_string()).unwrap_or_default()
    }
    fn client_id(&self) -> String {
        self.client.as_ref().map(|c| c.client_id().to_string()).unwrap_or_default()
    }
    fn connect(&mut self, client_id: &str) {
        self.client = Client::connect(client_id).ok();
    }
    fn update(&mut self, activity: &Value) -> bool {
        let Some(c) = self.client.as_mut() else { return false };
        match c.update_json(&activity.to_string()) {
            Ok(()) => true,
            Err(Error::Rejected(_)) => false,
            Err(Error::Io(_)) => {
                self.client = None;
                false
            }
        }
    }
    fn clear(&mut self) {
        if let Some(c) = self.client.as_mut() {
            if c.clear().is_err() {
                self.client = None;
            }
        }
    }
    fn close(&mut self) {
        if let Some(mut c) = self.client.take() {
            c.close();
        }
    }
}
