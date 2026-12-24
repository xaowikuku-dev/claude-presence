//! Envoltorio PyO3 de fp_core::steam (Steam y Epic).
use pyo3::prelude::*;
use pyo3::types::{PyDict, PyList};

#[pyfunction]
pub fn steam_read_hours<'py>(py: Python<'py>, game_names: Vec<String>, steam: String) -> PyResult<Bound<'py, PyDict>> {
    let r = py.detach(|| fp_core::steam::read_hours(&game_names, std::path::Path::new(&steam)));
    let out = PyDict::new(py);
    let m = PyDict::new(py);
    for (g, v) in r.matches {
        m.set_item(g, v)?;
    }
    out.set_item("ok", r.ok)?;
    out.set_item("error", r.error)?;
    out.set_item("matches", m)?;
    Ok(out)
}

#[pyfunction]
pub fn epic_load_manifests<'py>(py: Python<'py>, folder: String) -> PyResult<Bound<'py, PyList>> {
    let items = py.detach(|| fp_core::steam::epic_load_manifests(&folder));
    let list = PyList::empty(py);
    for (name, app, root) in items {
        let d = PyDict::new(py);
        d.set_item("name", name)?;
        d.set_item("app", app)?;
        d.set_item("root", root)?;
        list.append(d)?;
    }
    Ok(list)
}
