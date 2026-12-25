# Avance de FreePresence 2.0.2 (25-dic-2026)

**Estado:** programado en la rama local `update-auto-202` (sale de `main` = v2.0.1). NADA publicado ni subido a GitHub. Falta compilar el instalador, probar la app instalada y el OK de Williams para publicar.

## Ya publicado: v2.0.1 (privacidad)
- Bienvenida en 2 pasos; el paso «Tu privacidad» y el botón con cuenta atrás de 7 s solo la primera vez (ajuste `privacyAck`).
- Tarjeta «Privacidad» en Avanzado: estado de fuentes, interruptor del contador anónimo, política, carpeta de datos, «Borrar mis datos».
- `PRIVACIDAD.md`. Release https://github.com/xaowikuku-dev/claude-presence/releases/tag/v2.0.1 (tag v2.0.1, main = e9c8a21).

## En la rama para la 2.0.2 (commits)
1. `2f90cf0` Update automática: busca 20 s tras abrir y cada 30 min (`rust/app/src/main.rs`); luz naranja + sonido una vez por versión. Causa: la 2.0.x solo buscaba con el botón.
2. `9fd3427` Al pulsar la versión: carga «Verificando si hay actualizaciones…» (mín. 1 s) y luego la ventana con lo nuevo o «Ya tienes la última versión».
3. `d9c5732` «Qué se muestra ahora»: textos largos con puntos suspensivos.
4. `40df84d` Avanzado: iconos de juegos y artistas vuelven a salir (`get_usage` y `get_game_names` pasan a `data:` URL) y ventana fija 1120×740 sin redimensionar.
5. `8803e97` Textos de privacidad corregidos: de Epic solo se leen nombres de juegos instalados, no horas.

## Pendiente / ideas
- **Hitos** (aviso con sonido a las 10, 50 y 100 h de un juego): elegido para la 2.0.2, solo diseño, sin programar.
- Posible: añadir a la política que se lee el nombre de Discord para el saludo (se saca de `global_name`/`username` y no se guarda).
- Las instalaciones 2.0.0/2.0.1 no buscan solas: actualizar una vez a mano con «Buscar actualizaciones».
- Imagen del Presence personalizado: no se aloja nada; se pega un enlace https o la clave de la app de Discord. Botón de subir: descartado por ahora (riesgo de abuso).

## Cómo publicar (a mano; `publicar.ps1` es de la era Python)
1. Subir versión a 2.0.2 en `app.py`, `rust/app/Cargo.toml`, `rust/app/tauri.conf.json`; añadir la entrada en `FALLBACK_RELEASES` de `pagina/src/index.js`.
2. `instalador\build_instalador.ps1` (cambia `ui/index.html`, `Cargo.lock`, `gen/schemas`: commitearlos).
3. Merge ff a `main`, tag `v2.0.2`, push.
4. `gh release create v2.0.2 --verify-tag` con tres .exe de nombres distintos (`FreePresence-Setup-2.0.2.exe`, `FreePresence-Setup.exe`, `ClaudePresence-Setup.exe`); notas `- ` ES / `+ ` EN.
5. Desplegar la página: `cd pagina; ..\..\IGTracker\contador\node_modules\.bin\wrangler.cmd deploy`.
6. Respaldo: copiar a `C:\ClaudeCode\_Apps\ClaudePresence_Traspaso\codigo_fuente` y actualizar `01_ESTADO_APP.md`.
Antes de probar, cerrar otras copias de FreePresence (instancia única).
