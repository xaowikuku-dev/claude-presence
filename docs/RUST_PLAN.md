# Plan: FreePresence a Rust

Las partes 1-3 son un módulo Rust (`freepresence_core`, carpeta `rust/`) que Python importa; si no carga o falla,
se usa el código Python actual. La parte 4 cambia la app a Tauri (v2.0.0) con la misma interfaz (`ui/tabs/`).

| Orden | Parte | Estado |
|---|---|---|
| 1 | Conexión con Discord | En la rama `rust-parte1` |
| 2 | Detección de juegos y música | Pendiente |
| 3 | Steam, estadísticas, letras y configuración | Pendiente |
| 4 | Tauri v2.0.0 (misma `ui/tabs/`) | Pendiente |

Reglas: nada se publica sin el OK de Williams; un archivo por parte en `rust/src/`.
