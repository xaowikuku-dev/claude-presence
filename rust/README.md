# freepresence_core (Rust)

Partes de FreePresence pasadas a Rust e importadas desde Python. Si el módulo no está o falla, la app usa el código
Python de siempre. Plan completo en [../docs/RUST_PLAN.md](../docs/RUST_PLAN.md).

| Archivo | Qué hace |
|---|---|
| `src/lib.rs` | Registro del módulo |
| `src/discord.rs` | Conexión con Discord (reemplaza a `core/discord.py`) |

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
