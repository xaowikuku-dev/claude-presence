# Claude Presence

Muestra en tu perfil de **Discord** que estás usando **Claude** (Claude Code, Claude Work, Claude Desktop o claude.ai), con el modelo, el proyecto, el estado y los subagentes. Opcionalmente muestra la música que suena, como [Music Presence](https://musicpresence.app).

*Shows on your Discord profile that you're using Claude (Code, Work, Desktop or claude.ai): model, project, status and subagents. Optionally shows what's playing.*

<p align="center"><img src="docs/img/estado.png" alt="Claude Presence" width="820"></p>

## Capturas / Screenshots
| Estado | Música y plataformas |
|---|---|
| <img src="docs/img/estado.png" width="400"> | <img src="docs/img/musica.png" width="400"> |
| **Actividad** | **Ajustes** |
| <img src="docs/img/actividad.png" width="400"> | <img src="docs/img/ajustes.png" width="400"> |
| **English** | **Music (English)** |
| <img src="docs/img/status-en.png" width="400"> | <img src="docs/img/music-en.png" width="400"> |

## Descarga / Download
**[Descargar el instalador (Windows)](../../releases/latest/download/ClaudePresence-Setup.exe)** · instalación por usuario, sin permisos de administrador.

Windows puede mostrar el aviso «SmartScreen» porque el instalador no está firmado: *Más información → Ejecutar de todas formas*.

## Requisitos
- Windows 10/11 con **WebView2 Runtime** (ya viene en Windows 11 y en Windows 10 actualizado).
- **Discord de escritorio** abierto.
- No necesitas crear ningún bot ni aplicación: la app incluye un *Application ID* público. Solo si quieres tus propias imágenes o nombre, pon el tuyo en **Avanzado**.

## Funciones
- Detecta Claude abierto y **se limpia solo al cerrarlo** (segundo reloj independiente cada pocos segundos).
- Textos, nombres, imágenes y botón editables, con vista previa.
- Música desde Windows (Apple Music, Spotify, YouTube…).
- Bandeja del sistema, inicio con Windows, 4 temas, español/inglés, tutorial integrado.
- Busca actualizaciones al abrir y se actualiza sola desde GitHub Releases.
- Contador «Minutos Totales Globales» / *Global Total Minutes*: minutos que toda la comunidad lleva usando Claude (1k, 2k…).
- Instalador en español o inglés; la app usa el idioma elegido.

## Privacidad
Solo se comunica con tu Discord (conexión local), con GitHub para buscar versiones nuevas y con el contador «Minutos Totales Globales» (Cloudflare), que recibe únicamente minutos de uso con un número al azar; se apaga en Ajustes. No envía ni guarda tus conversaciones: solo lee el **nombre del modelo y de la carpeta de trabajo** y las fechas de los archivos de sesión de Claude en tu PC. La configuración vive en `%APPDATA%\Claude Presence`.

## Desarrollo
```powershell
pip install -r requirements-dev.txt
python -m pytest tests
python app.py
powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1   # genera el instalador
```
Para publicar: sube `APP_VERSION` en `app.py`, compila con `build_instalador.ps1` y crea la release `vX.Y.Z` con los dos instaladores (`ClaudePresence-Setup-X.Y.Z.exe` y `ClaudePresence-Setup.exe`). Notas: líneas `- ` en español y `+ ` en inglés.

## Imágenes de Discord
Las claves esperadas (`claude`, `claude_code`, `claude_work`, `clawd_idle`, `claude_desktop`, `claude_web`, `clawd_hello`) están en la aplicación de Discord del Application ID. Si usas tu propio ID, sube allí tus imágenes con esos nombres (ver carpeta `assets/`).

## Otros proyectos / Other projects

<a href="https://followlog.willig.workers.dev"><img src="docs/img/otros/followlog_banner.png" alt="FollowLog" width="520"></a>

**FollowLog** · el registro de tus seguidores de Instagram: quién te siguió, quién se fue y quién cambió de @. Gratis y de código abierto para Windows.
*A log of your Instagram followers: who followed you, who left and who changed their @. Free and open source for Windows.*

<p>
  <a href="https://followlog.willig.workers.dev"><img alt="Descargar FollowLog" src="https://img.shields.io/badge/Descargar%20%2F%20Download-FollowLog-e4e4e7?style=for-the-badge&labelColor=1b1b1e"></a>
  <a href="https://github.com/xaowikuku-dev/followlog"><img alt="FollowLog en GitHub" src="https://img.shields.io/badge/GitHub-followlog-e4e4e7?style=for-the-badge&logo=github&labelColor=1b1b1e"></a>
</p>

| Página de descarga | Qué trae |
|---|---|
| <img src="docs/img/otros/followlog_pagina.png" width="400"> | <img src="docs/img/otros/followlog_funciones.png" width="400"> |

## Aviso
Proyecto independiente de la comunidad. **No está afiliado, patrocinado ni respaldado por Anthropic ni por Discord.** «Claude» es marca de Anthropic; «Discord» es marca de Discord Inc.

## Licencia
GPL-3.0 — ver [LICENSE](LICENSE).
