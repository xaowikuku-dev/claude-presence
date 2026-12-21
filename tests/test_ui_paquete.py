"""El paquete de la interfaz (ui/index.html + app.bundle.css + app.bundle.js) se genera con
tools/build_ui.py desde ui/shared y ui/tabs. Estas pruebas fallan si alguien edita una fuente
y olvida reconstruir (python tools/build_ui.py), o si queda un archivo fuente sin usar."""
import importlib.util
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
UI = RAIZ / "ui"

_spec = importlib.util.spec_from_file_location("build_ui", RAIZ / "tools" / "build_ui.py")
build_ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(build_ui)

AYUDA = "Ejecuta: python tools/build_ui.py"


def test_paquete_al_dia():
    malos = build_ui.desactualizados()
    assert not malos, f"Paquete desactualizado respecto a ui/shared y ui/tabs: {malos}. {AYUDA}"


def test_sin_fuentes_huerfanas():
    assert not build_ui.huerfanos(), f"Fuentes que ui/ensamblado.json no usa: {build_ui.huerfanos()}"


def test_manifiesto_apunta_a_archivos_reales():
    faltan = [r for r in build_ui.usados() if not (UI / r).is_file()]
    assert not faltan, f"ui/ensamblado.json cita archivos que no existen: {faltan}"


def test_pestanas_del_manifiesto_coinciden_con_el_menu():
    m = json.loads((UI / "ensamblado.json").read_text(encoding="utf-8"))
    html = (UI / "index.html").read_text(encoding="utf-8")
    for tab in m["tabs"]:
        assert f'id="v-{tab["id"]}"' in html
        assert f'data-v="{tab["id"]}"' in html


def test_paquete_enlaza_solo_los_tres_archivos():
    html = (UI / "index.html").read_text(encoding="utf-8")
    assert html.count("<script src=") == 1 and "app.bundle.js?v=" in html
    assert html.count('rel="stylesheet"') == 1 and "app.bundle.css?v=" in html
    # la app (app.py) y el empaquetado solo necesitan estos archivos
    for n in build_ui.SALIDAS:
        assert (UI / n).is_file()
