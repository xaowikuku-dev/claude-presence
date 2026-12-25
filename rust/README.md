# freepresence_core (Rust)

Partes de FreePresence pasadas a Rust e importadas desde Python. Si el módulo no está o falla, la app usa el código
Python de siempre. Plan completo en [../docs/RUST_PLAN.md](../docs/RUST_PLAN.md).

| Archivo | Qué hace |
|---|---|
| `src/lib.rs` | Registro del módulo |
| `src/discord.rs` | Conexión con Discord (reemplaza a `core/discord.py`) |
| `src/detect.rs` | Procesos y ventanas visibles (respaldo: `core/procs.py`, `window_list` de `core/detect.py`, `visible_window_pids` de `core/games.py`) |
| `src/media.rs` | Música de Windows por eventos + revisión lenta de 5 s, oculta anuncios de Spotify (respaldo: `core/media.py`) |

## Compilar e instalar (Windows)

Requisitos: Rust (rustup, MSVC), Build Tools de Visual Studio con C++ y `pip install maturin`.

```powershell
cd rust
maturin build --release
pip install --force-reinstall (Get-ChildItem target\wheels\*.whl | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
```

- Qué motor se usó: `%APPDATA%\Claude Presence\discord-motor.log`.
- Forzar Python: variable de entorno `FREEPRESENCE_NO_RUST=1`.
- Quitar el módulo: `pip uninstall freepresence_core`.

## Núcleo sin PyO3 (`core/`, crate `fp_core`)
Lógica pura en Rust (sin Python): `steam.rs` (Steam y Epic), `lrc.rs` (letras), `wav.rs` (volumen), `backup.rs` (zip).
Los archivos de `src/` (steam, audio_text, backup) son solo envoltorios PyO3 de estas funciones. La parte 4 (Tauri) usará `fp_core` directamente.
Las piezas con estado que faltan (config, racha, estadísticas, uso, contador) se escriben aquí, directamente en el núcleo.

## App nueva (Tauri) — `rust/app`
FreePresence 2.x sin Python: ventana WebView2 con la misma interfaz (`ui/`), bandeja, servicio, actualizaciones, sonidos,
copia de seguridad y letras, todo sobre `fp_core`. `ui/` va dentro del .exe y un puente (`app/src/shim.js`) hace que
`window.pywebview.api.X(...)` llame a `api_call` en Rust.
- Compilar el instalador: `powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1` (deja `build\installer\FreePresence-Setup-<versión>.exe`).
- La versión está en `rust/app/Cargo.toml`. El instalador conserva AppId, `FreePresence.exe` y el nombre `FreePresence-Setup-*.exe`, así la 1.9.0 se actualiza sola.
- La versión de Python sigue en `instalador\build_instalador_python.ps1`.
- Probar sin tocar tus datos: `$env:CLAUDEPRESENCE_DATA="C:\ruta\copia"` antes de abrir el .exe.
