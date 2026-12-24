//! Partes de FreePresence en Rust, importadas desde Python (un archivo por parte).
use pyo3::prelude::*;

mod detect;
mod discord;
mod media;
mod steam;

#[pymodule]
fn freepresence_core(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_class::<discord::Client>()?;
    m.add_function(wrap_pyfunction!(discord::connect, m)?)?;
    m.add_function(wrap_pyfunction!(discord::activity_payload, m)?)?;
    m.add_function(wrap_pyfunction!(detect::process_snapshot, m)?)?;
    m.add_function(wrap_pyfunction!(detect::process_exe, m)?)?;
    m.add_function(wrap_pyfunction!(detect::window_list, m)?)?;
    m.add_function(wrap_pyfunction!(detect::visible_window_pids, m)?)?;
    m.add_function(wrap_pyfunction!(media::now_playing, m)?)?;
    m.add_function(wrap_pyfunction!(steam::steam_read_hours, m)?)?;
    m.add_function(wrap_pyfunction!(steam::epic_load_manifests, m)?)?;
    Ok(())
}
