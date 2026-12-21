#!/usr/bin/env python3
"""Ensambla la interfaz de FreePresence en UN paquete (solo biblioteca estándar).

Fuentes (se editan a mano):  ui/shared/** y ui/tabs/**   (orden en ui/ensamblado.json)
Paquete generado (se commitea): ui/index.html + ui/app.bundle.css + ui/app.bundle.js

Uso:
    python tools/build_ui.py            # reconstruye el paquete
    python tools/build_ui.py --check    # no escribe; sale con 1 si el paquete está desactualizado
Ver ui/MAPA.md.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
UI = RAIZ / "ui"
MANIFIESTO = UI / "ensamblado.json"
SALIDAS = ("index.html", "app.bundle.css", "app.bundle.js")
AVISO = "GENERADO por tools/build_ui.py a partir de ui/shared y ui/tabs. No editar a mano (ver ui/MAPA.md)."


def version_app():
    m = re.search(r'(?m)^APP_VERSION\s*=\s*"([^"]+)"', (RAIZ / "app.py").read_text(encoding="utf-8"))
    if not m:
        raise SystemExit("No encuentro APP_VERSION en app.py")
    return m.group(1)


def manifiesto():
    return json.loads(MANIFIESTO.read_text(encoding="utf-8"))


def _leer(rel):
    p = UI / rel
    if not p.is_file():
        raise SystemExit(f"Falta {rel} (lo pide ui/ensamblado.json)")
    b = p.read_bytes()
    if b.startswith(b"\xef\xbb\xbf"):
        raise SystemExit(f"{rel} tiene BOM")
    if b and not b.endswith(b"\n"):
        b += b"\r\n" if b"\r\n" in b else b"\n"
    return b


def _tabs_html(m):
    secciones = []
    for i, tab in enumerate(m["tabs"]):
        s = f'<section class="view{" on" if i == 0 else ""}" id="v-{tab["id"]}"><div class="grid">\r\n'.encode()
        for col in tab["columnas"]:
            s += b'  <div class="stack">\r\n'
            for cuadro in col:
                cuerpo = _leer(f"tabs/{tab['id']}/{cuadro}/card.html").rstrip(b"\r\n")
                s += b"    " + cuerpo + b"\r\n"
            s += b"  </div>\r\n"
        s += b"</div></section>\r\n"
        secciones.append(s)
    return b"\r\n".join(secciones)


def construir():
    """Devuelve {nombre_de_salida: bytes}."""
    m = manifiesto()
    ver = version_app().encode()
    html = b""
    for it in m["html"]:
        html += _tabs_html(m) if it == "@tabs" else _leer(it)
    html = html.replace(b"{{V}}", ver)
    css = (f"/* {AVISO} */\r\n").encode() + b"".join(_leer(r) for r in m["css"])
    js = (f"/* {AVISO} */\r\n").encode() + b"".join(_leer(r) for r in m["js"])
    return {"index.html": html, "app.bundle.css": css, "app.bundle.js": js}


def usados():
    """Rutas (relativas a ui/) que el manifiesto referencia."""
    m = manifiesto()
    u = {r for r in m["html"] if r != "@tabs"} | set(m["css"]) | set(m["js"])
    for tab in m["tabs"]:
        for col in tab["columnas"]:
            for cuadro in col:
                u.add(f"tabs/{tab['id']}/{cuadro}/card.html")
    return u


def huerfanos():
    """Archivos fuente en ui/shared o ui/tabs que el manifiesto no usa."""
    u = usados()
    return sorted(
        p.relative_to(UI).as_posix()
        for base in ("shared", "tabs")
        for p in (UI / base).rglob("*")
        if p.is_file() and p.suffix in (".html", ".css", ".js") and p.relative_to(UI).as_posix() not in u
    )


def normalizar(b):
    """Para comparar: LF y sin el número de versión de caché (?v=...)."""
    return re.sub(rb'\?v=[0-9.]*"', b'?v="', b.replace(b"\r\n", b"\n"))


def desactualizados():
    gen = construir()
    return [n for n in SALIDAS if not (UI / n).is_file() or normalizar((UI / n).read_bytes()) != normalizar(gen[n])]


def main(argv):
    if "--check" in argv:
        malos = desactualizados() + [f"huérfano: {h}" for h in huerfanos()]
        if malos:
            print("Paquete de la interfaz desactualizado o incompleto:", ", ".join(malos))
            print("Ejecuta: python tools/build_ui.py")
            return 1
        print("Paquete de la interfaz al día.")
        return 0
    for n, b in construir().items():
        (UI / n).write_bytes(b)
        print(f"ui/{n}: {len(b):,} bytes")
    h = huerfanos()
    if h:
        print("AVISO: archivos fuente sin usar en ui/ensamblado.json:", ", ".join(h))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
