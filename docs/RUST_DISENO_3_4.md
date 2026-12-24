# Diseño: terminar el paso a Rust (partes 3 y 4)

Resumen del diseño (Opus). Orden: paso 0 -> 3 -> 3b -> presence -> motor -> Tauri (beta). Nada se publica sin el OK de Williams.

- **Paso 0 (Python, medible ya):** menos despertares: bandeja solo al cambiar, sonidos cada 5 s, contador y racha sin escribir de más, procesos compartidos entre `tick` y `liveness`, transcripts vigilados en vez de recorridos.
- **Parte 3 (PyO3, con respaldo a Python):** 1 steam/epic; 2 lyrics (puro)/sounds; 3 config/backup; 4 streak/gamestats/musicstats; 5 usage/counter/red de letras; 3b games/detect/system/diagnostics.
- **Compatibilidad:** mismos archivos, claves y UTF-8; carpeta `Claude Presence`; hashes SHA-1 de letras, iconos y fotos; un solo dueño por archivo.
- **service/presence:** `presence.rs` puro primero; luego runtime, scheduler y motor con un hilo que espera avisos (no sondea).
- **Parte 4 (Tauri/WebView2):** misma `ui/`, puente `window.pywebview.api` -> `api_call`; bandeja de Tauri; Inno Setup con el mismo AppId.
- **Pruebas por parte:** (1) paridad Rust/Python con copia de datos reales; (2) pytest con y sin `FREEPRESENCE_NO_RUST=1`.
