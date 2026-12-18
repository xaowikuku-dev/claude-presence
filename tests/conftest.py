"""Las pruebas nunca tocan la carpeta de datos real (%APPDATA%\\Claude Presence): cada prueba usa una carpeta temporal propia."""
import os
import tempfile

import pytest

os.environ["CLAUDEPRESENCE_DATA"] = tempfile.mkdtemp(prefix="fp_tests_")


@pytest.fixture(autouse=True)
def _datos_aislados(tmp_path, monkeypatch):
    d = tmp_path / "datos"
    d.mkdir()
    monkeypatch.setenv("CLAUDEPRESENCE_DATA", str(d))
    monkeypatch.setenv("CLAUDEPRESENCE_COUNTER", str(d / "counter.json"))
