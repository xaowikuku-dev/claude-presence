//! Partes de FreePresence en Rust, importadas desde Python (un archivo por parte).
use pyo3::prelude::*;

mod discord;

#[pymodule]
fn freepresence_core(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_class::<discord::Client>()?;
    m.add_function(wrap_pyfunction!(discord::connect, m)?)?;
    m.add_function(wrap_pyfunction!(discord::activity_payload, m)?)?;
    Ok(())
}
