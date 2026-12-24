//! Envoltorio PyO3 de fp_core::lrc y fp_core::wav.
use pyo3::exceptions::PyValueError;
use pyo3::prelude::*;
use pyo3::types::PyBytes;

#[pyfunction]
pub fn parse_lrc(py: Python<'_>, text: &str) -> Vec<(f64, String)> {
    let text = text.to_owned();
    py.detach(move || fp_core::lrc::parse_lrc(&text))
}

#[pyfunction]
pub fn scaled_wav<'py>(py: Python<'py>, path: &str, volume: i64) -> PyResult<Bound<'py, PyBytes>> {
    let d = std::fs::read(path).map_err(|e| PyValueError::new_err(e.to_string()))?;
    let out = py.detach(|| fp_core::wav::scaled_wav(&d, volume)).map_err(PyValueError::new_err)?;
    Ok(PyBytes::new(py, &out))
}
