# Probar FreePresence sin compilar el instalador

**Abrir:** doble clic en `C:\ClaudeCode\_Apps\FreePresence-Pruebas\Probar.cmd`. Cierra la FreePresence que esté abierta y arranca la de pruebas con tus datos reales. Deja esa ventana negra abierta mientras pruebas.

- **Cambios de pantalla** (`ui/`): la app se recarga sola, en segundos. Si se editó `ui/shared` o `ui/tabs`, antes hay que correr `python tools/build_ui.py`.
- **Cambios en Rust** (`rust/`): se recompila solo lo cambiado y la app se reabre.
- **Cambios del servidor** (`contador/`): no se prueban aquí; llegan al publicar.
- La primera vez tarda unos minutos.
- **Al terminar:** cierra la app (icono junto al reloj → Salir) y abre tu FreePresence de siempre.

La versión de pruebas no toca el «Iniciar con Windows». El lanzador apunta al worktree `.worktrees\insignias`; si el trabajo pasa a otra carpeta, cambia la línea `WT=`.
