//! Envoltorio PyO3 de fp_core::backup.
use pyo3::prelude::*;
use pyo3::types::{PyBytes, PyDict};

#[pyfunction]
pub fn backup_read_zip<'py>(py: Python<'py>, src: String) -> PyResult<Bound<'py, PyDict>> {
    let d = PyDict::new(py);
    match py.detach(|| fp_core::backup::read_zip(&src)) {
        Err(e) => {
            d.set_item("ok", false)?;
            d.set_item("error", e)?;
        }
        Ok(files) => {
            let f = PyDict::new(py);
            for (n, b) in files {
                f.set_item(n, PyBytes::new(py, &b))?;
            }
            d.set_item("ok", true)?;
            d.set_item("files", f)?;
        }
    }
    Ok(d)
}

#[pyfunction]
pub fn backup_export_zip(py: Python<'_>, data_dir: String, dest: String, version: String, now: i64) -> PyResult<Vec<String>> {
    py.detach(|| fp_core::backup::export_zip(&data_dir, &dest, &version, now))
        .map_err(|e| pyo3::exceptions::PyOSError::new_err(e.to_string()))
}
