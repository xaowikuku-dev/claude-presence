# Mapa de la interfaz (ui/)

La app (`app.py`) carga **solo el paquete generado**: `ui/index.html` + `ui/app.bundle.css` + `ui/app.bundle.js`
(un HTML, un CSS y un JS: arranque rápido). Ese paquete **se commitea** y **no se edita a mano**.
Lo que se edita son las fuentes de `ui/shared/` y `ui/tabs/`.

## Reconstruir

```
python tools/build_ui.py          # regenera el paquete tras tocar cualquier fuente
python tools/build_ui.py --check  # solo comprueba (lo mismo hace tests/test_ui_paquete.py)
```
`instalador/build_instalador.ps1` lo ejecuta solo antes de compilar y empaqueta únicamente el paquete + `img/` + `blank.html`.
El número `?v=` de los enlaces sale de `APP_VERSION` (app.py); las pruebas lo ignoran.

## Orden de ensamblado: `ui/ensamblado.json`
Es la única fuente de verdad del orden:
- `html`: piezas en orden; `@tabs` se sustituye por las 6 secciones (pestaña → columnas → cuadros).
- `tabs`: cada pestaña con sus dos columnas y los cuadros (carpetas) de cada una; la primera pestaña es la visible al inicio.
- `css` y `js`: lista **ordenada** de archivos que se concatenan tal cual. **El orden importa** (cascada CSS; en JS todo `app.js`
  es un único IIFE que abre `shared/js/app/00-nucleo.js` y cierra `13-arranque.js`; las variables `let/const` deben definirse antes de usarse al cargar,
  p. ej. `mockArt` en `02-utilidades.js` antes de `MOCK_STATS`/`MOCK_MUSIC`).

## Pestaña → cuadros → archivos (`ui/tabs/<pestaña>/<cuadro>/`)
Cada cuadro tiene `card.html` y, solo si lo necesita, `card.css` / `card.js`.

| Pestaña | Cuadros (columna 1 · columna 2) |
|---|---|
| **status** Inicio | vista-previa, presencia · bienvenida, ahora, racha (+ `flame.js`, `flame.css`, `dialogo.html` = menú «Tu llama») |
| **custom** Personalizar | actividad, imagenes · vista-previa (hueco), boton, prioridad |
| **music** Música | estadisticas (artistas + recientes, 2 tarjetas) · ahora-suena, plataformas, ajustes |
| **games** Juegos | ahora-jugando, mostrar-en-discord · vista-previa (hueco), historial (+ Steam; su JS cablea también `#gVars` de mostrar-en-discord) |
| **claude** Claude | activar, contexto, variables, deteccion · nombres, estados-animo, tiempos |
| **adv** Avanzado | estadisticas (uso + top juegos + top artistas) · rendimiento, datos, discord-id, acerca-de, otros-proyectos; extras sin tarjeta: compartir-resumen (`dialogo.html` + JS/CSS del canvas), privacidad (JS/CSS sin HTML actual), `_comun/` (cabecera y cableado del IIFE de adv) |

Notas: la **vista previa** es una sola tarjeta (`status/vista-previa`, con su JS/CSS) que `go()` mueve entre los huecos de Inicio, Personalizar y Juegos.
Los `.card` de una pestaña comparten funciones del IIFE de `app.js` (no hay módulos): por eso el JS de un cuadro puede llamar a otro.

## Compartido: `ui/shared/`
- `html/`: `inicio` (head + enlaces al paquete), `cabecera` (marca, horas globales, menú de pestañas, Conexiones, Apoyar, ⚙), `main-abre`, `main-cierra`,
  `flotantes` (versión, ayuda, velo), `ajustes` (cajón), `dialogos` (apoyo, diagnóstico, confirmar, tutorial), `actualizacion` (+ aviso), `fin` (script).
- `js/mover-cuadros.js` + `css/mover-cuadros.css`: «mover cuadros» (mantener presionado → ordenar/ocultar cuadros por pestaña; se guarda en `config.ui.layout`; usa `window.FP`; va tras el IIFE de app.js).
- `css/`: `00-base`, `cabecera`, `conexiones`, `componentes` (card, row, btn, switch, opts, chip, hero, dot, kv, vars), `superposiciones` (cajón, diálogos, avisos, botones flotantes),
  `actualizacion`, `tutorial`, `utilidades` (listas `.glist`, `[hidden]`, `.ghead`…; va después de superposiciones a propósito), `fondo`, `esqueletos`.
- `js/`: `i18n.js`, `i18n2.js` (textos es/en), `app/00…13` (núcleo, esqueletos, utilidades, idioma y campos, horas globales, actualizaciones, estado, sondeo,
  Conexiones, navegación, tutorial, scroll, cableado, arranque).

## Añadir un cuadro
1. Crea `ui/tabs/<pestaña>/<cuadro>/card.html` (un `<div class="card">…</div>`; sin sangría inicial).
2. Añade el nombre del cuadro a la columna que toque en `tabs` de `ensamblado.json`.
3. Si necesita CSS/JS: crea `card.css` / `card.js` y añádelos a las listas `css` / `js` en la posición correcta (JS: antes de `13-arranque.js`).
4. Textos: `shared/js/i18n.js` / `i18n2.js`. Luego `python tools/build_ui.py` y `python -m pytest -q`.
