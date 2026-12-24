//! Envoltorio PyO3 de fp_core::discord. Errores hacia Python: `OSError` = conexión; `ValueError` = Discord rechazó la actividad.
use fp_core::discord::{self as d, Error};
use pyo3::exceptions::{PyOSError, PyValueError};
use pyo3::prelude::*;

fn err(e: Error) -> PyErr {
    match e {
        Error::Io(e) => PyOSError::new_err(e.to_string()),
        Error::Rejected(m) => PyValueError::new_err(m),
    }
}

#[pyfunction]
pub fn activity_payload(activity_json: &str) -> PyResult<String> {
    d::activity_payload(activity_json).map_err(err)
}

#[pyclass]
pub struct Client {
    inner: d::Client,
}

#[pymethods]
impl Client {
    #[getter]
    fn user(&self) -> &str {
        self.inner.user()
    }

    fn update(&mut self, py: Python<'_>, activity_json: &str) -> PyResult<()> {
        py.detach(|| self.inner.update_json(activity_json)).map_err(err)
    }

    fn clear(&mut self, py: Python<'_>) -> PyResult<()> {
        py.detach(|| self.inner.clear()).map_err(err)
    }

    fn close(&mut self) {
        self.inner.close();
    }
}

/// Conecta con Discord y devuelve el cliente ya saludado.
#[pyfunction]
pub fn connect(py: Python<'_>, client_id: String) -> PyResult<Client> {
    py.detach(|| d::Client::connect(&client_id)).map(|inner| Client { inner }).map_err(err)
}
