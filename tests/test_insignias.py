"""La app usa una copia de las definiciones del servidor; los umbrales de Rust deben coincidir."""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
LEE = lambda p: (RAIZ / p).read_text(encoding="utf-8")


def test_copia_de_la_app():
    assert LEE("ui/shared/js/badges-data.js").split("\n", 1)[1] == LEE("contador/src/badges.js").replace("export ", "")


def test_umbrales_de_rust():
    js = LEE("contador/src/badges.js")
    for ident, steps in re.findall(r'\("(\w+)", "\w+", &\[([\d, ]+)\]\)', LEE("rust/core/src/badges.rs")):
        m = re.search(r'id: "%s",[^\n]*?steps: \[([\d,]+)\]' % ident, js)
        assert [int(x) for x in steps.split(",")] == [int(x) for x in m.group(1).split(",")], ident
