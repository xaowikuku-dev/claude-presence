//! Partes de FreePresence en Rust, importadas desde Python (un archivo por parte).
use pyo3::prelude::*;

mod audio_text;
mod backup;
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
    m.add_function(wrap_pyfunction!(audio_text::parse_lrc, m)?)?;
    m.add_function(wrap_pyfunction!(audio_text::scaled_wav, m)?)?;
    m.add_function(wrap_pyfunction!(backup::backup_read_zip, m)?)?;
    m.add_function(wrap_pyfunction!(backup::backup_export_zip, m)?)?;
    Ok(())
}
