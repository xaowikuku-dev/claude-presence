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

6. Hitos: aviso con sonido (evento `unlock`) y mensaje al llegar a 10, 50 y 100 h de un juego. Estado en `hitos.json` (la primera vez se anota en silencio). Ajuste `milestones`. Cola de avisos `events` que lee la interfaz con `get_state`.
7. Resumen al cerrar un juego («Jugaste X a Y», mín. 1 min). Ajuste `gameSummary`. `GameStats::take_ended`.
8. Calendario de actividad en Avanzado (53 semanas, como GitHub): `calendar` dentro de `get_usage`.
9. Canción del día en Inicio (la más escuchada hoy, con portada): comando `get_song_of_day`, `MusicStats::song_of_day`.
10. «Tú aportaste: N min (X %)» bajo Minutos Totales Globales: ajuste `myMinutes`, suma cada minuto que cuenta el contador (solo con el contador encendido); se conserva al restablecer.

## Pendiente / ideas
- **Top Global (12): PROGRAMADO. Worker DESPLEGADO el 25-12-2026** (versión c32dcc09: tablas nuevas en la D1 real, secreto DISCORD_CLIENT_SECRET puesto por Williams, redirect añadido en el Developer Portal; /count intacto, /rank responde, /auth/start redirige a Discord). La app con la tarjeta aún no está publicada (va en la 2.0.2). Falta probar el inicio de sesión de punta a punta con la app instalada. Lo de abajo es el detalle original: App: tarjeta y ventana en Inicio (`ui/tabs/status/top-global/`), comandos `rank_login/rank_status/rank_join_anon/rank_set/rank_get` en `main.rs`, ajustes `rank*`. Worker: `contador/src/rank.js` + tablas nuevas en `contador/schema.sql` (probado en local con `wrangler dev`: unirse, minutos, racha, semana/mes/total, salir). Política actualizada en `PRIVACIDAD.md`.
  Para que funcione hace falta (con OK de Williams en el momento): 1) en el Developer Portal de la app «Clawd» (id 1576699801616121926) → OAuth2 → Redirects: añadir `https://claude-presence-contador.willig.workers.dev/auth/callback`; 2) guardar el Client Secret como secreto del worker (`wrangler secret put DISCORD_CLIENT_SECRET`, lo escribe Williams; nunca en el chat ni en el repo); 3) aplicar el esquema a la D1 real (`wrangler d1 execute claude-presence-contador --remote --file=schema.sql`); 4) `wrangler deploy` en `contador/`. Sin 1–4 el botón de Discord dice «no está listo» y «Entrar como anónimo» tampoco funciona (faltan 3–4). Desplegar el worker ANTES de publicar la app.
- Numeración de la lista del hilo de ideas (puntos 7–12): 7 Hitos, 8 Resumen al cerrar un juego, 9 Calendario de actividad, 10 Canción del día, 11 «Tú aportaste», 12 Top Global. Los puntos 7–11 están programados; el 12 (Top Global) está sin programar.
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


## Pausa (25-12-2026, noche)
Cambios locales SIN desplegar del Top Global (commits en `update-auto-202`): login de Discord sin `prompt=none` (causaba el error), «Salir del ranking» solo oculta y conserva datos (columna nueva `active` en `rank_users`; «Borrar mis datos» sí borra), calendario fluido, sin Canción del día, Inicio reordenado, Minutos Globales con texto.
Pendiente con OK de Williams: `ALTER TABLE rank_users ADD COLUMN active INTEGER NOT NULL DEFAULT 1` en la D1 real y `wrangler deploy` en `contador/`; luego probar login de punta a punta. La app de la rama (modo desarrollo) puede seguir abierta en su PC.
