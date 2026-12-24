//! Envoltorio PyO3 de fp_core::media.
use pyo3::exceptions::PyRuntimeError;
use pyo3::prelude::*;
use pyo3::types::{PyDict, PyDictMethods};

/// {title, artist, album, app, platform, position, duration} de lo que suena, o None.
/// Lanza RuntimeError si Windows no deja leer las sesiones multimedia (Python usa entonces su respaldo).
#[pyfunction]
#[pyo3(signature = (only="", apps=None))]
pub fn now_playing<'py>(py: Python<'py>, only: &str, apps: Option<&Bound<'py, PyDict>>) -> PyResult<Option<Bound<'py, PyDict>>> {
    let allowed: Vec<(String, bool)> = match apps {
        Some(d) => d.iter().filter_map(|(k, v)| Some((k.extract::<String>().ok()?, v.extract::<bool>().unwrap_or(true)))).collect(),
        None => Vec::new(),
    };
    let only = only.to_string();
    let r = py.detach(|| fp_core::media::now_playing(&only, &allowed)).map_err(PyRuntimeError::new_err)?;
    let Some(t) = r else { return Ok(None) };
    let d = PyDict::new(py);
    d.set_item("title", t.title)?;
    d.set_item("artist", t.artist)?;
    d.set_item("album", t.album)?;
    d.set_item("app", t.app)?;
    d.set_item("platform", t.platform)?;
    d.set_item("position", t.position)?;
    d.set_item("duration", t.duration)?;
    Ok(Some(d))
}
