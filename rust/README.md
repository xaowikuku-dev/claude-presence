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
