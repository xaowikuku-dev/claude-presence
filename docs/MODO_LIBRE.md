# Modo Libre (15-12-2026), listo para la update

Estado: programado y probado por Williams en su Discord (Canary). Está en la rama local `modo-libre`, sin subir a GitHub y sin publicar.

## Qué hace
El nombre de la actividad (antes siempre «Clawd») cambia solo:

| Situación | Tarjeta en Discord |
|---|---|
| Juego abierto | «Jugando **<juego>**» con el icono del juego; ♪ canción - artista; álbum; logo del reproductor en la imagen pequeña |
| Solo Claude | «Jugando **Claude Code**» (o Work / Desktop / Web), con las líneas de siempre |
| Solo música | «Escuchando **Apple Music**» (o Spotify, YouTube Music…), canción, artista, portada grande y logo pequeño |
| Nada | Sin presencia |

Se activa en la pestaña **Estado → tarjeta «Modo Libre»**, debajo de la Vista previa (movida ahí a pedido de Williams). Con el Modo Libre activo, la Vista previa muestra el nombre real (juego / Claude Code / Apple Music), «Escuchando» cuando toca y el icono del juego, la portada y el logo del reproductor (ajustes `freeMode`, `freeGames`, `freeCovers`; por defecto apagado).

## Cómo funciona (hallazgos)
- Music Presence usa `activity_type = LISTENING` y una Application ID por reproductor (la app de Discord se llama «Apple Music»). Nosotros no necesitamos varias apps: el campo **`name`** de la actividad (pypresence `update(name=...)`) cambia el nombre con la misma app Clawd. Probado: se vio «Escuchando Prueba Nombre».
- Juegos: lista pública `https://discord.com/api/v9/applications/detectable` (~10 000 juegos de Windows), guardada en `%APPDATA%\Claude Presence\games_index.json` y renovada cada 7 días; se compara con los procesos abiertos. Icono: `/applications/<id>/rpc` → `cdn.discordapp.com/app-icons/...` (caché en `games_icons.json`).
- Portada de la canción: iTunes Search (gratis, sin cuenta).
- Logos de reproductores: icono oficial de la App Store (iTunes Lookup), sin subir imágenes a Discord.
- Discord acepta enlaces https directos en `large_image` / `small_image`.

## Límites
- Discord decide el orden de las tarjetas y su propia tarjeta del juego sigue saliendo. Para ver solo la nuestra hay que quitar ese juego de la detección de Discord (Ajustes → Juegos registrados).
- De Roblox solo sale «Roblox», no el juego concreto de dentro.
- Si Music Presence sigue abierto, la música sale dos veces.
- Mostrar nombre y logo de otro juego desde nuestra app no es un uso oficial (riesgo bajo).
- Discord muestra una sola actividad por app: para probar cosas aparte hay que cerrar Claude Presence.

## También en esta update: botón por defecto
- El botón del perfil dice por defecto **«Descargar Presence»** («Get Presence» en inglés) y lleva a la página **https://claude-presence.willig.workers.dev** (antes «Descargar Claude Presence» → GitHub).
- Quien tenga el texto o el enlace antiguos sin tocar pasa solo a los nuevos al abrir la app (`OLD_BUTTON_LABELS` / `OLD_BUTTON_URLS` en `core/config.py`). Si alguien lo personalizó, se respeta.

## Pendiente para mañana: portadas animadas
Williams confirmó que se refería a las portadas animadas (las que se mueven, solo en algunos álbumes de Apple Music/TIDAL). Music Presence saca el vídeo de la API de Apple Music y lo convierte en servidores de su comunidad. Para nosotros: token web de Apple + conversión con ffmpeg + alojar la animación en Cloudflare para tener un enlace. Se decide mañana si se hace y cuándo.

## Archivos
`core/games.py` (nuevo), `core/presence.py` (`build_free_activity`), `core/service.py` (`_tick_free`; en modo Libre la comprobación rápida no borra la presencia al cerrar Claude), `core/config.py`, `ui/index.html`, `ui/i18n.js`, `tests/test_free_mode.py`.

## Pasos para sacar la update (mañana por la mañana)
1. `git checkout main && git merge modo-libre` en `C:\ClaudeCode\_Apps\Claude Presence`.
2. `python -m pytest -q` (deben pasar todas).
3. Subir `APP_VERSION` (siguiente: 1.1.0, es una función nueva) y compilar con `instalador\build_instalador.ps1`.
4. Probar el instalador: activar Modo Libre, abrir un juego y dejar sonar música.
5. Release `v1.1.0` en GitHub con `ClaudePresence-Setup-1.1.0.exe` y `ClaudePresence-Setup.exe`, con notas `- ` ES / `+ ` EN. **Pedir el OK de Williams antes de publicar.**
6. Añadir la versión a `FALLBACK_RELEASES` en `pagina/` y desplegar la página.
7. Ahora mismo la app corre desde el código (`pythonw app.py`). Tras instalar la versión nueva, cerrar esa y volver a la instalada (autoarranque: `%LOCALAPPDATA%\Programs\Claude Presence\ClaudePresence.exe --minimized`).
