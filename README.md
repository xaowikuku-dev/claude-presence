# FreePresence

*Antes se llamaba Claude Presence.*

Your **Discord** profile, your way. FreePresence shows what you're doing on your PC in your Discord activity: the **open game** (with its hours), the **music** you're playing (with cover art) or **your own text**. **Claude** (Code, Work, Desktop, claude.ai) is an optional extra.

<p align="center"><img src="docs/img/estado.png" alt="FreePresence Home" width="820"></p>

| Music | Games |
|---|---|
| <img src="docs/img/musica.png" width="400"> | <img src="docs/img/juegos.png" width="400"> |

| Lyrics | Backgrounds |
|---|---|
| <img src="docs/img/letras.png" width="400"> | <img src="docs/img/fondos.png" width="400"> |

| Global Top |
|---|
| <img src="docs/img/top.png" width="820"> |

## New in 2.0.6
| Public profile and your PCs | Weekly summary |
|---|---|
| <img src="docs/img/perfil.png" width="400"> | <img src="docs/img/semana.png" width="400"> |

- **What's new** screen with every version, opened by itself after updating.
- **Your PCs** in one Discord account: hours apart or together, one place in the ranking, disconnect any PC.
- **Public profile** page (off by default) with a "My profile" button on your presence, and a weekly top 3 on the website.
- **Weekly summary** every Monday, countdown to the ranking reset, Valentine's, Halloween and Christmas themes.
- **GeForce NOW** game detection (Beta, off by default).

## Download
**[Download the installer (Windows)](../../releases/latest/download/FreePresence-Setup.exe)** · per-user install, no administrator rights needed. Windows may show a SmartScreen warning because the installer is not signed: *More info → Run anyway*.

Requires Windows 10/11 with WebView2 (already included in up-to-date Windows) and the Discord desktop app open. No bot or application needed: the app includes a public *Application ID*.

## What it does
- **Game**: "Playing *game*" with its icon and, if you want, total hours (FreePresence + Steam). History with filters: Today, 3 days, Week, Month, Year, Total.
- **Music**: what's playing in Windows (Apple Music, Spotify, YouTube Music…) with cover art and the player logo. Your top artists and latest songs.
- **Streak**: days in a row with your presence on, like Duolingo.
- **Top Minutes**: you join as "Anonymous" and compete by minutes; sign in with Discord to show your name (week, month, total). You see your rank, whether you moved up or down and how far you are from the next place. Turn off the minutes counter to stop appearing; your minutes and streak are kept.
- **Your minutes**: the Global Total Minutes box unfolds with your minutes, your share of the total and the number of installs. Activity calendar and a summary when a game closes.
- **Your own text**: name, two lines, image and button, shown when there's nothing else.
- Picked automatically: game → Claude (if enabled) → music → your own text. Hide any source with the eye in **Connections**.
- Tray icon, start with Windows, 4 themes, Spanish/English, self-updating from GitHub Releases.

## Privacy
Everything stays on your PC (`%APPDATA%\Claude Presence`). The app talks to Discord (local), GitHub (updates), the public Discord game list, iTunes Search (covers), Deezer (artist photos) and, if enabled, the "Global Total Minutes" counter, which only receives minutes under a random number. Updates are checked against the release's SHA-256 before installing. Claude detection reads only the model name, the work folder name and session file dates. You appear in the **Top Minutes** as "Anonymous" (only your minutes and streak); your Discord name and photo are stored on the counter server only if you sign in. Turning off the minutes counter removes you from the ranking; "Delete my data" in Advanced → Privacy removes them. See [PRIVACIDAD.md](PRIVACIDAD.md).

## Development
```powershell
pip install -r requirements-dev.txt
python -m pytest tests
python app.py
powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1   # builds the installer
```
To release, use `publicar.ps1` (tests, installer, tag, GitHub release and page deploy).

## Other projects
**[FollowLog](https://followlog.willig.workers.dev)** · a log of your Instagram followers: who followed you, who left and who changed their @. Free and open source for Windows. [GitHub](https://github.com/xaowikuku-dev/followlog)

## Aviso / Disclaimer
FreePresence es un proyecto independiente. **No está afiliado ni respaldado por Anthropic ni por Discord.** «Claude» es marca de Anthropic; «Discord» es marca de Discord Inc.

## Licencia / License
GPL-3.0 — see [LICENSE](LICENSE).
