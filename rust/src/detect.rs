//! Procesos y ventanas visibles de Windows (equivale a core/procs.py y a window_list/visible_window_pids de Python).
use pyo3::prelude::*;
use fp_core::winsys::{exe_path, snapshot, visible_windows};
use std::collections::HashSet;
/// [(pid, ppid, nombre)] de todos los procesos.
#[pyfunction]
pub fn process_snapshot(py: Python<'_>) -> PyResult<Vec<(u32, u32, String)>> {
    py.detach(snapshot).map_err(pyo3::exceptions::PyOSError::new_err)
}

/// Ruta del ejecutable de un proceso; "" si no se puede leer.
#[pyfunction]
pub fn process_exe(py: Python<'_>, pid: u32) -> String {
    py.detach(|| exe_path(pid))
}

/// [(pid, título)] de ventanas visibles con título.
#[pyfunction]
pub fn window_list(py: Python<'_>) -> Vec<(u32, String)> {
    py.detach(|| visible_windows().into_iter().filter_map(|(p, t)| t.map(|t| (p, t))).collect())
}

/// PIDs con alguna ventana visible (con o sin título): sirve para ignorar juegos en segundo plano (Roblox).
#[pyfunction]
pub fn visible_window_pids(py: Python<'_>) -> Vec<u32> {
    py.detach(|| visible_windows().into_iter().map(|(p, _)| p).collect::<HashSet<_>>().into_iter().collect())
}

