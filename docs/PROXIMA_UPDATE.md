# Próxima update de FreePresence (después de la 1.9.0)

PROGRAMADO el 24-12-2026 en la rama local `bienvenida` (sin publicar; entra en la próxima update). Para publicar: unir `bienvenida` a `main` y usar `publicar.ps1`.
Pedido por Williams el 24-12-2026:

1. **Ventana de bienvenida pequeña dentro de la app** (idea de Williams, 24-12-2026): al abrir la app sale un cuadro pequeño en el centro, con los mismos colores de la app: el logo, «¡Buenas tardes, <nombre de Discord>!», «Tu Presence ya se está mostrando en Discord», un resumen de Discord / Música / Juego / Claude con puntitos de estado, el botón «Empezar». Sin casilla «No volver a mostrar»: si «Iniciar minimizado en la bandeja» está activado, la app arranca oculta y no sale la bienvenida (aprobado por Williams, 24-12-2026). Render: `propuestas/bienvenida/bienvenida_v2.png`. El backend ya manda `welcome` = "boot" / "start" en `get_state`. (La primera propuesta, más grande y con aurora, quedó descartada en `propuestas/bienvenida/v1_descartada/`.)
2. **Consejos abajo al centro** (idea de Williams): con la app abierta, de vez en cuando sale un aviso pequeño con un consejo de algo que conviene probar o que está medio escondido. Ejemplos: cambiar la foto y el nombre del Presence con tu propia app de Discord (Avanzado → ID de Discord), «mover cuadros» manteniendo presionado, fondos para toda la app, letra en Discord, No molestar por horario, compartir resumen, privacidad por juego. Lleva solo el texto «Consejo», el botón «Ver cómo» (lleva a esa opción) y ✕; sin icono ni puntitos de número de consejo, para que sea delgado (pedido por Williams). Programado así: entran y salen desde abajo de la app, el borde brilla dos veces, una barrita abajo se gasta en 30 s (se detiene con el ratón encima), el primero a los 2 min y luego cada 8 min, sin repetir (config.tipsSeen), ajuste «Consejos de vez en cuando» en ⚙. Aprobado por Williams el 24-12-2026 («ahora sí está bien»). Render: `propuestas/bienvenida/consejos.png`. Ideas para el diseño: como mucho uno cada pocos minutos, que no repita los ya vistos y un ajuste para apagarlos.

Descartado (no hacer): letras centradas; aligerar la llama de Inicio.

---

# (Histórico) Update después de la 1.7.2 — ya publicada en la 1.8.0

Estado al 23-12-2026. Todo está programado y guardado en la rama `fix-cpu-bandeja` de esta carpeta (`C:\ClaudeCode\_Apps\Claude Presence`).
No se ha hecho push ni publicado nada. Pruebas: 153 pasan (`python -m pytest -q`).

## Lo que entra

### Rendimiento
1. **Menos CPU en la bandeja**: antes cada revisión abría uno por uno todos los procesos del PC; ahora usa una sola foto de Windows y solo mira de cerca los pocos que importan. Cada revisión pasa de ~41 ms a ~16 ms de CPU (~60 % menos, unas 2,5 veces más ligera; medido con 279 procesos). Con más procesos abiertos la diferencia es mayor. (55c7ca1)
2. **Modo Rendimiento automático**: si la app pasa del ~8 % de un núcleo 3 mediciones seguidas, revisa cada 20 s en vez de cada 5 s (~4 veces menos revisiones, ~75 % menos trabajo). Vuelve sola a lo normal por debajo del ~2 %. (c036823)

### «Tu llama» (racha)
3. **Parejas de color**: cada llama sale con su fondo del mismo color el mismo día. Día 3 Ámbar + Brasas, 7 Azul + Noche, 14 Verde + Luciérnagas, 30 Morada + Nebulosa, 60 Rosa + Pétalos, 100 Dorada + Polvo de oro, 200 Cósmica + Aurora, 365 Galaxia + Galaxia.
4. **4 fondos nuevos**: Nebulosa, Pétalos, Polvo de oro y Aurora. Galaxia rediseñado como salto a hiperespacio (morado, rosa y verde).
5. Fondos con más partículas y más rápidos.
6. Llamas **Dorada, Cósmica y Galaxia** en versión especial: más grandes, colores que cambian, y estallido, anillos o rayos alrededor.
7. «Siguiente desbloqueo» muestra la pareja (p. ej. «Llama azul + fondo Noche»).
8. La llama de la tarjeta y el fondo de toda la app van animados; el **menú «Tu llama» va sin animaciones** y las bloqueadas se ven grises.
9. El interruptor **«Aplicar a toda la app»** está en la tarjeta de Racha, al lado del botón de la paleta (ya no en el menú).
10. Arreglo: las estrellas y puntos de las miniaturas de fondos ya no salen estirados.
11. Arreglo: el aro de «mantener presionado para mover» se ve también en la tarjeta de Racha.

### Sonidos
12. **Sonidos de aviso**, también con la ventana cerrada: versión nueva, desbloqueo de llama/fondo, día de racha, Discord desconectado y conectado, mostrar y ocultar actividad.
13. En **Ajustes → Sistema**: activar/desactivar, 4 estilos (Campanitas, Suave, Retro 8 bits, Cristal), volumen 0-100 (por defecto 45) y botón «Probar».
14. Los ajustes de sonido no cambian la vista previa de Discord; el control de volumen no se marca al hacer clic.

## Pedido pero sin programar
- Pantalla de carga fija de 1 s solo al abrir la app (después, cada pestaña muestra su esqueleto solo si tarda).
- Dejar un solo botón de restablecer.
- Idea del presence de Zenless.

## Antes de publicar (solo con el OK de Williams)
- Subir la versión (p. ej. 1.8.0), escribir el changelog (con las comparaciones de CPU de arriba) y compilar el instalador; publicar con `publicar.ps1`.

## Notas
- Lo descartado (llamas bloqueadas animadas en el menú y los arreglos de CPU de las animaciones, que dejaban el menú invisible) está en la rama `respaldo-llamas-animadas`.
- Probar la versión local: cerrar FreePresence instalado y ejecutar `pythonw app.py` en esta carpeta. Si la vista sale vieja, borrar `%APPDATA%\Claude Presence\webview\EBWebView\Default\{Cache,Code Cache,GPUCache}`.
- Los sonidos se generan con `python tools/make_sounds.py` (carpeta `sonidos/<estilo>/`).
