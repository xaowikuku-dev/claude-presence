# FreePresence

*Antes se llamaba Claude Presence.*

Your **Discord** profile, your way. FreePresence shows what you're doing on your PC in your Discord activity: the **open game**, the **music** playing (Spotify, Apple Music, YouTube Music…, with album art), or **your own custom text**. Everything is customizable. **Claude** (Claude Code, Claude Work, Claude Desktop or claude.ai) is an optional extra with its own tab.

*FreePresence puts your Discord profile in your hands: the open game, the music you're playing (with cover art) or your own custom text. Fully customizable. Claude (Code, Work, Desktop, claude.ai) is an optional extra.*

<p align="center"><img src="docs/img/estado.png" alt="FreePresence" width="820"></p>

## Screenshots
| Home | Customize |
|---|---|
| <img src="docs/img/estado.png" width="400"> | <img src="docs/img/personalizar.png" width="400"> |
| **Music** | **Games** |
| <img src="docs/img/musica.png" width="400"> | <img src="docs/img/juegos.png" width="400"> |
| **Claude (optional)** | **Advanced** |
| <img src="docs/img/claude.png" width="400"> | <img src="docs/img/avanzado.png" width="400"> |
| **English: Home** | **English: Music** |
| <img src="docs/img/status-en.png" width="400"> | <img src="docs/img/music-en.png" width="400"> |

## Descarga / Download
**[Download the installer (Windows)](../../releases/latest/download/FreePresence-Setup.exe)** · per-user install, no administrator rights needed.

Windows may show a "SmartScreen" warning because the installer is not signed: *More info → Run anyway*.

## Requisitos / Requirements
- Windows 10/11 con **WebView2 Runtime** (ya viene en Windows 11 y en Windows 10 actualizado).
- **Discord de escritorio** abierto.
- No necesitas crear ningún bot ni aplicación: la app incluye un *Application ID* público. Solo si quieres tus propias imágenes o nombre, pon el tuyo en **Avanzado**.

## Features

### Free Presence (main)
- **Open game**: shows "Playing *game*" with the game's icon.
- **Music**: shows what's playing in Windows, with song, artist, album art and the player logo.
- **Your own text**: activity name, two lines, activity type, large image, hover text and a profile button. Shown when there's no game, music or Claude (turn off "Hide when there's nothing to show").
- Picked automatically, in this order: open game (with the music below) → Claude, if enabled (with the music) → music → your own text.
- Hide any source from your profile with the eye in the **Connections** panel.

### Tabs
- **Home**: live preview, what's showing now and quick on/off.
- **Customize**: your own text (activity name, lines, type, image, hover text), profile button and the priority order, with the live preview next to it.
- **Music**: which players to show (Apple Music, Spotify…), line format and covers.
- **Games**: game detection and icons.
- **Claude**: optional. Show Claude Code, Claude Work, Claude Desktop or claude.ai in your activity, with its own texts and variables (model, project, status, subagents), names, mood images and detection settings.
- **Advanced**: Application ID, check interval, version and updates. Language, theme, size and start with Windows are in **Settings** (⚙).

### Also
- Tray icon, start with Windows, 4 themes, Spanish/English, built-in tutorial.
- Checks for updates on launch and updates itself from GitHub Releases.
- Optional "Global Total Minutes" counter: total minutes the community has had Presence showing on Discord. Can be turned off in Settings.
- Installer in Spanish or English; the app uses the language you chose.

## Privacy
FreePresence talks only to Discord (local connection), GitHub (to check for new versions) and, when enabled, to the "Global Total Minutes" counter (Cloudflare), which only receives usage minutes under a random number. With Free Presence it also reads the public Discord game list and fetches album art from the iTunes Search service. It does not send or store your conversations. For Claude detection it reads only the **model name, the work folder name** and session file dates on your PC. Settings are stored in `%APPDATA%\Claude Presence`.

## Development
```powershell
pip install -r requirements-dev.txt
python -m pytest tests
python app.py
powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1   # builds the installer
```
To release: bump `APP_VERSION` in `app.py`, build with `build_instalador.ps1` and create the `vX.Y.Z` release with both installers (`FreePresence-Setup-X.Y.Z.exe` and `FreePresence-Setup.exe`). Release notes: `- ` lines in Spanish and `+ ` lines in English.

## Discord images
The large image (`claude` by default) can be any image key of the Discord application or an `https://` link. The Claude mood images (`claude_code`, `claude_work`, `clawd_idle`, `claude_desktop`, `claude_web`, `clawd_hello`) are only used when Claude is shown. If you use your own Application ID, upload your images there with those names (see the `assets/` folder).

## Other projects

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
FreePresence es un proyecto independiente de la comunidad. **No está afiliado, patrocinado ni respaldado por Anthropic ni por Discord.** «Claude» es marca de Anthropic; «Discord» es marca de Discord Inc.

## Licencia
GPL-3.0 — ver [LICENSE](LICENSE).
