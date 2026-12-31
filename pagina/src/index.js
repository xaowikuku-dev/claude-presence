/**
 * Pagina de descarga de FreePresence (antes Claude Presence) (Cloudflare Worker).
 *
 *   GET /           -> la pagina (espanol / ingles)
 *   GET /api/info   -> {version, downloadUrl, releases: [{version, date, es: [...], en: [...]}], minutes, people}
 *   GET /descargar  -> redirige al instalador de la ultima version
 *   /img/*          -> capturas e icono (archivos estaticos de public/)
 *
 * Las versiones se leen de GitHub (cache de 10 min). Notas de la release: lineas "- " en espanol y "+ " en ingles.
 * Los contadores salen de la misma D1 que usa el contador de la app (solo lectura).
 */
import { invitePage, friendPage, inviteDownload } from "./invitar.js";
import { profilePage, profilePhoto, profileCard, top3 } from "./perfil.js";
import { guides, homeLinks, SITE } from "./guias.js";

const REPO = "xaowikuku-dev/claude-presence";
const DOWNLOAD = `https://github.com/${REPO}/releases/latest/download/FreePresence-Setup.exe`;
const CACHE_SECONDS = 600;
// Interruptor: false = la pagina no ofrece la descarga (boton gris "Disponible pronto"). Para reactivarlo: true y redesplegar.
const DESCARGAS_ACTIVAS = true;
// Archivo de verificación de Google Search Console: no quitarlo o se pierde la propiedad.
// Sale del Worker y no de public/ porque los archivos .html de public/ redirigen a la ruta sin extensión.
const GOOGLE_VERIFY = "google89cb351040c5d913.html";

// Copia del historial: se muestra cuando GitHub rechaza la consulta (limite de 60 por hora sin token).
// Al publicar una version nueva, anadirla aqui arriba y redesplegar.
const FALLBACK_RELEASES = [
  {
    version: "2.0.12",
    date: "2026-12-31T04:00:00Z",
    es: ["Sube hasta 3 imágenes propias para tu presence: se recortan en tu PC y se ven en tu Discord", "Chat libre con tus amigos: escribe lo que quieras (hasta 200 caracteres) y al llegar suena un aviso", "Racha con escudo: un día fallado por semana no rompe tu racha", "Todos entran al Top Minutos como anónimos; tu nombre solo se ve si tú lo muestras", "El aviso de minutos sale cada 1000 en vez de cada 100", "La imagen por defecto es el mando gris, igual en la app que en Discord", "«Ocultar si no hay nada que mostrar» viene activado, y sin nada que mostrar tu texto propio se llama «Sin nombre»", "Nuevo interruptor para ocultar el botón «Mi perfil» en Discord", "Si borras tus datos, no vuelves al Top Minutos hasta que tú lo actives", "La racha de «Mis avances» ya coincide con la de Inicio", "El interruptor del contador funciona igual en sus dos sitios"],
    en: ["Upload up to 3 images of your own for your presence: they are cropped on your PC and show on your Discord", "Free chat with your friends: write anything you like (up to 200 characters) and a sound plays when one arrives", "Streak shield: one missed day a week no longer breaks your streak", "Everyone joins the Top Minutes as anonymous; your name shows only if you choose to show it", "The minutes notice now comes every 1000 instead of every 100", "The default image is the grey gamepad, the same in the app and on Discord", "\"Hide when there is nothing to show\" is on by default, and with nothing to show your own text is called \"No name\"", "New switch to hide the \"My profile\" button on Discord", "If you delete your data, you do not return to the Top Minutes until you turn it on yourself", "The streak in \"My progress\" now matches the one on Home", "The counter switch works the same in both places"],
  },
  {
    version: "2.0.11",
    date: "2026-12-30T02:00:00Z",
    es: ["Tu perfil cobra vida: entra en cascada, los números suben, la llama se mueve y las insignias brillan", "Insignias por juego y por artista en tu perfil: tú eliges cuáles se ven", "La canción que escuchas sale en tu perfil con su portada", "Las ventanas se cierran con animación y las pestañas cambian deslizando, sin parpadeo", "Ranking, amigos y perfil cargan con esqueleto y aparecen suavemente", "Botones, interruptores, avisos y cuadros se mueven con más suavidad", "Personalizar tu perfil vuelve a responder: insignias, marco y fondo", "Los menús de las insignias ya no se quedan abiertos uno encima de otro", "Las fotos de juegos y artistas se ven en tu perfil web"],
    en: ["Your profile comes alive: it cascades in, numbers count up, the flame moves and badges shine", "Game and artist badges on your profile: you pick which ones show", "The song you are playing shows on your profile with its cover", "Windows close with an animation and tabs slide, with no flicker", "Ranking, friends and profile load with a skeleton and fade in", "Buttons, switches, notices and cards move more smoothly", "Customizing your profile works again: badges, frame and background", "Badge menus no longer stay open on top of each other", "Game and artist pictures show on your web profile"],
  },
  {
    version: "2.0.10",
    date: "2026-12-29T22:30:00Z",
    es: ["Personaliza tu perfil: el tema cambia fondo, llama y marco de la foto, y eliges tus insignias", "Los perfiles se ven como la tarjeta, con tu tema de fondo; al pulsar una insignia sale qué es", "El chat usa el fondo de tu tema y «¿Jugamos?» dice el juego de tu amigo, como «¿Roblox?»", "Ajustes → Amigos y perfil: eliges qué ven tus amigos y los avisos de mensajes", "«Mensaje» va fuera, junto a los «···», y los mensajes avisan con sonido y en la campana", "En cuentas nuevas, compartir con amigos viene activado", "Nuevo orden de los cuadros en Inicio y Avanzado (si ya los moviste, se quedan como los dejaste)", "Se quita el calendario de actividad", "Los juegos de GeForce NOW ya muestran su imagen", "El perfil abierto desde el Top Minutos sale encima del ranking", "Tus amigos ya no aparecen desconectados solos"],
    en: ["Customize your profile: the theme changes background, flame and photo frame, and you pick your badges", "Profiles look like the card, with your theme as background; tap a badge to see what it is", "The chat uses your theme background and \"Wanna play?\" names your friend's game, like \"Roblox?\"", "Settings → Friends and profile: choose what friends see and message notices", "\"Message\" is now next to \"···\", and messages notify with a sound and in the bell", "New accounts share with friends by default", "New card order on Home and Advanced (if you already moved them, yours stays)", "The activity calendar is gone", "GeForce NOW games now show their picture", "A profile opened from Top Minutes now sits above the ranking", "Friends no longer show offline on their own"],
  },
  {
    version: "2.0.9",
    date: "2026-12-29T18:45:00Z",
    es: ["Nuevo: Amigos jugando ahora en Inicio, con su perfil y un chat temporal de mensajes ya hechos", "Nuevo: Perfil dentro de la app, también al pulsar en alguien del Top Minutos", "Nuevo: «Ver mis avances»: todas tus insignias, lo que falta y la fecha de cada nivel", "Nuevo: Insignias por juego en tu perfil (se activa en Avanzado)", "Nuevo: Invita a un amigo y los dos ganan la insignia «Embajador»", "Nuevo: Al pegar tu enlace en Discord sale una tarjeta con tu perfil", "Nuevo: En la web, al pulsar una insignia sale qué es", "Cambio: «Tu presence está activo» y «Qué se muestra ahora» pasan a Avanzado", "Cambio: Cuando no hay nada activo se ve un mando gris con «?»", "Arreglo: La foto del Top en la app ya no lleva tu ID de Discord"],
    en: ["New: Friends playing now on Home, with their profile and a temporary chat with ready-made messages", "New: Profiles inside the app, also when you click someone in Top Minutes", "New: \"See my progress\": all your badges, what's left and the date of each level", "New: Per-game badges on your profile (turn it on in Advanced)", "New: Invite a friend and you both earn the \"Ambassador\" badge", "New: Pasting your link on Discord shows a card with your profile", "New: On the website, clicking a badge tells you what it is", "Change: \"Your presence is active\" and \"What's showing now\" moved to Advanced", "Change: When nothing is active you see a grey controller with \"?\"", "Fix: The Top photo in the app no longer carries your Discord ID"],
  },
  {
    version: "2.0.8",
    date: "2026-12-29T01:30:00Z",
    es: ["Nuevo: 16 insignias con niveles: tu progreso en Inicio y las que elijas en tu perfil", "Nuevo: Aviso en la campana al ganar cada una, con un sonido de logro que puedes cambiar", "Nuevo: Perfil público con tu llama, su fondo y tus insignias", "Arreglo: Tu foto del perfil ya no muestra tu ID de Discord en la web"],
    en: ["New: 16 badges with levels: your progress on Home and the ones you pick on your profile", "New: A bell notice for each one, with an achievement sound you can change", "New: Public profile with your flame, its background and your badges", "Fix: Your profile photo no longer exposes your Discord ID on the web"],
  },
  {
    version: "2.0.7",
    date: "2026-12-28T23:58:00Z",
    es: ["Arreglo: Novedades ya tiene una ✕ para cerrarla"],
    en: ["Fix: The What's new screen now has a ✕ to close it"],
  },
  {
    version: "2.0.6",
    date: "2026-12-28T23:59:00Z",
    es: ["Nuevo: Novedades: cada versión con su imagen; se abre sola tras actualizar", "Nuevo: tus PCs en una cuenta: inicia sesión con Discord en cada una, mira sus horas por separado o juntas y desconecta la que quieras", "Nuevo: perfil público con tu puesto, racha e insignias, y botón «Mi perfil» en tu presence", "Nuevo: Top 3 de la semana en la página web", "Nuevo: resumen semanal cada lunes, con tus horas, tu juego top y tu puesto", "Nuevo: temas de San Valentín, Halloween y Navidad", "Nuevo: detección de juegos de GeForce NOW (Beta, apagada por defecto)", "Mejora: Top Minutos muestra cuánto falta para el reinicio y ya no frena la app", "Cambio: el botón de tu presence ahora dice «Descargar FreePresence»"],
    en: ["New: What's new: every version with its picture; it opens by itself after updating", "New: Your PCs in one account: sign in with Discord on each, see their hours apart or together and disconnect any of them", "New: Public profile with your rank, streak and badges, and a \"My profile\" button on your presence", "New: Top 3 of the week on the website", "New: Weekly summary every Monday, with your hours, top game and rank", "New: Valentine's Day, Halloween and Christmas themes", "New: GeForce NOW game detection (Beta, off by default)", "Improved: Top Minutes shows how long until the reset and no longer slows the app", "Change: Your presence button now says \"Get FreePresence\""],
  },
  {
    version: "2.0.5",
    date: "2026-12-28T19:00:00Z",
    es: ["Nuevo: campana de notificaciones con avisos cuando sube tu racha, hay una actualización, te pasan en el Top Minutos, sumas cada 100 minutos o llevas más de 5 h en un juego", "Nuevo: la app se actualiza sola al abrirla (se puede desactivar en Ajustes)", "Nuevo: tema de Año Nuevo del 28 de diciembre al 2 de enero, con cuenta atrás y un presence especial el 1 de enero de 00:00 a 00:59 (se puede apagar)", "Cambio: «Top Global» ahora se llama «Top Minutos»", "Cambio: el interruptor «Presencia en Discord» está dentro de «Qué se muestra ahora»", "Arreglo: los títulos largos ya no ensanchan los cuadros"],
    en: ["New: a notifications bell that tells you when your streak grows, an update is out, someone passes you in Top Minutes, you add another 100 minutes or spend over 5 h in a game", "New: the app updates itself when it starts (you can turn this off in Settings)", "New: New Year theme from December 28 to January 2, with a countdown and a special presence on January 1 from 00:00 to 00:59 (you can turn it off)", "Change: \"Global Top\" is now \"Top Minutes\"", "Change: the \"Discord presence\" switch is now inside \"What's showing now\"", "Fix: long titles no longer stretch the cards"],
  },
  {
    version: "2.0.4",
    date: "2026-12-26T04:00:00Z",
    es: ["Mejora: el código de verificación de Discord sale en su propia ventana, grande, con botón Copiar, y no se cierra solo hasta que lo cierras o termina el inicio de sesión"],
    en: ["Improvement: the Discord verification code now appears in its own large window with a Copy button, and it stays open until you close it or the sign-in finishes"],
  },
  {
    version: "2.0.3",
    date: "2026-12-26T03:00:00Z",
    es: ["Seguridad: al iniciar sesión con Discord, la app muestra un código de 6 cifras que se escribe en la web; así nadie puede vincular tu cuenta con un enlace ajeno", "Seguridad: el Top Global limita instalaciones y peticiones por IP, acepta solo minutos posibles y calcula la racha en el servidor", "Privacidad: el texto explica que canción y artista se buscan en LRCLIB, iTunes y Deezer, y «Borrar mis datos» borra también tus minutos de por vida"],
    en: ["Security: when signing in with Discord, the app shows a 6-digit code you type on the web, so nobody can link your account with someone else's link", "Security: the Global Top limits installs and requests per IP, accepts only possible minutes and computes the streak on the server", "Privacy: the text explains that song and artist are looked up on LRCLIB, iTunes and Deezer, and \"Delete my data\" also deletes your lifetime minutes"],
  },
  {
    version: "2.0.2",
    date: "2026-12-26T02:00:00Z",
    es: ["Nuevo: Top Global (opcional): entra con Discord o como anónimo y compite por minutos, con ranking de semana, mes y total. Ves tu puesto con una flecha si subiste o bajaste y cuántos minutos te faltan para el siguiente. Al salir se conservan tus minutos y tu racha", "Nuevo: el cuadro de Minutos Totales Globales ahora se despliega con tus minutos, tu porcentaje del total, el total de todos y las instalaciones. Tus minutos los guarda el servidor", "Nuevo: calendario de actividad en Avanzado", "Nuevo: resumen de la sesión al cerrar un juego", "Nuevo: hitos de 10, 50 y 100 horas por juego", "Nuevo: aviso automático cuando hay una versión nueva (revisa cada 30 minutos) y pantalla de «Buscando actualizaciones» al pulsar la versión", "Nuevo: recorrido corto de lo nuevo la primera vez que abres la app tras actualizar", "Mejora: en la vista previa los textos largos pasan a una segunda línea y en «Qué se muestra ahora» se cortan con «…»", "Arreglo: los iconos de los juegos se ven en Avanzado y la ventana vuelve a tener tamaño fijo", "Cambio: se quita «Canción del día»"],
    en: ["New: Global Top (optional): join with Discord or anonymously and compete by minutes, with week, month and total rankings. You see your rank with an arrow if you moved up or down and how many minutes you need to pass the next one. Leaving keeps your minutes and streak", "New: the Global Total Minutes box now unfolds with your minutes, your share of the total, everyone's total and the number of installs. Your minutes are saved on the server", "New: activity calendar in Advanced", "New: session summary when a game closes", "New: 10, 50 and 100 hour milestones per game", "New: automatic notice when a new version is out (checked every 30 minutes) and a \"Checking for updates\" screen when you click the version", "New: a short tour of what's new the first time you open the app after updating", "Improved: long texts in the preview wrap to a second line and are cut with \"…\" in \"What's showing now\"", "Fix: game icons show in Advanced and the window is fixed-size again", "Change: \"Song of the day\" is removed"],
  },
  {
    version: "2.0.1",
    date: "2026-12-25T05:00:00Z",
    es: ["Nuevo: al abrir por primera vez, la bienvenida tiene un segundo paso «Tu privacidad» que explica qué lee la app", "Nuevo: tarjeta «Privacidad» en Avanzado con el estado de cada fuente, el interruptor del contador anónimo, la política completa, la carpeta de datos y «Borrar mis datos»"],
    en: ["New: on first launch, the welcome has a second step, \"Your privacy\", explaining what the app reads", "New: \"Privacy\" card in Advanced with each source's status, the anonymous counter switch, the full policy, the data folder and \"Delete my data\""],
  },
  {
    version: "2.0.0",
    date: "2026-12-25T03:30:00Z",
    es: ["Nuevo: FreePresence ahora está hecha en Rust: usa de 20 a 37 MB de memoria (antes 180 a 500 MB) y un instalador de 7 MB (antes 25 MB)", "Nuevo: al actualizar y reabrir, un aviso de 10 segundos (una sola vez) muestra lo que mejoró", "Mejora: menos CPU en reposo", "Arreglo: la vista previa del Inicio muestra ejemplos cuando no hay nada que mostrar", "Arreglo: el cuadro de Minutos Totales Globales vuelve a mostrar su texto"],
    en: ["New: FreePresence is now built in Rust: it uses 20 to 37 MB of memory (was 180 to 500 MB) and a 7 MB installer (was 25 MB)", "New: after updating and reopening, a 10-second notice (shown once) explains what got better", "Improved: less idle CPU", "Fix: the Home preview shows examples when there is nothing to show", "Fix: the Global Total Minutes box shows its label again"],
  },
  {
    version: "1.9.0",
    date: "2026-12-24T18:39:00Z",
    es: ["⚠ FreePresence se seguirá optimizando en las próximas actualizaciones", "Nueva pestaña «Letras»: la letra de la canción sincronizada (LRCLIB), con la línea actual resaltada, la portada y una barra de progreso", "El fondo de Letras toma los colores de la portada y cambia suave con cada canción", "Opción para mostrar la línea que suena en tu presence de Discord, además de «Solo letras sincronizadas» y «Letra grande (modo cine)»", "Al encender el PC, la app se abre con un saludo (puedes volver a iniciarla oculta en Ajustes)", "Mucha menos CPU con la ventana abierta (~1 % en casi todas las pestañas), y las pestañas que no usas se duermen a los 15 s", "El menú de pestañas cabe en una sola línea", "Arreglado: ya no salen las comas «,,,,,,,» arriba a la izquierda"],
    en: ["⚠ FreePresence will keep being optimized in upcoming updates", "New «Lyrics» tab: synced song lyrics (LRCLIB) with the current line highlighted, the cover and a progress bar", "The Lyrics background takes the cover's colors and changes smoothly with each song", "Option to show the current line in your Discord presence, plus «Synced lyrics only» and «Big lyrics (cinema mode)»", "When your PC starts, the app opens with a greeting (you can make it start hidden again in Settings)", "Much less CPU with the window open (~1% on most tabs), and tabs you're not using go to sleep after 15 s", "The tab menu fits on a single line", "Fixed: the «,,,,,,,» commas in the top-left corner are gone"],
  },
  {
    version: "1.8.0",
    date: "2026-12-23T00:37:00Z",
    es: ["Menos CPU: cada revisión de la bandeja pasa de ~41 ms a ~16 ms (≈60 % menos) y el modo Rendimiento automático hace ≈75 % menos revisiones si la app se pone pesada", "Nuevo: «Tu llama» con parejas de color llama + fondo, 4 fondos nuevos (Nebulosa, Pétalos, Polvo de oro, Aurora) y llamas Dorada, Cósmica y Galaxia en versión especial", "Nuevo: sonidos de aviso (4 estilos y volumen) en Ajustes → Sistema, también con la ventana cerrada", "Nuevo: las canciones sin portada muestran un disco gris con «?»", "Nuevo: en juegos con su propio presence (Zenless Zone Zero, Genshin Impact, Honkai) nuestra tarjeta lleva solo la música, las horas y el botón; salen en Conexiones como «tarjeta propia del juego» y un ajuste en Juegos oculta la nuestra", "Mejora: al abrir la app, el esqueleto de carga dura 1 s fijo y no parpadea", "Arreglo: miniaturas de fondos sin estirar y aro de «mantener para mover» visible en la tarjeta de Racha"],
    en: ["Less CPU: each tray check drops from ~41 ms to ~16 ms (≈60 % less) and automatic Performance mode makes ≈75 % fewer checks when the app gets heavy", "New: \"Your flame\" with matching flame + background colors, 4 new backgrounds (Nebula, Petals, Gold dust, Aurora) and special Gold, Cosmic and Galaxy flames", "New: notification sounds (4 styles and volume) in Settings → System, even with the window closed", "New: songs without cover art show a grey disc with \"?\"", "New: for games with their own presence (Zenless Zone Zero, Genshin Impact, Honkai) our card only carries the music, hours and button; they show in Connections as \"game's own card\" and a Games setting hides ours", "Improved: when the app opens, the loading skeleton lasts a fixed 1 s with no flicker", "Fix: stretched background thumbnails and the hold-to-move ring now show correctly on the Streak card"],
  },
  {
    version: "1.7.2",
    date: "2026-12-21T03:12:00Z",
    es: ["Nuevo: mueve y oculta los cuadros de cada pestaña manteniendo presionado uno; el orden se guarda", "Nuevo: la app abre más rápido y muestra esqueletos de carga que se desvanecen suave al llegar el contenido", "Mejora: las estadísticas de uso de Avanzado usan una gráfica en gris y blanco", "Mejora: la vista previa muestra ejemplos aunque algo esté oculto con el ojo en Conexiones", "Arreglo: Discord Phoenix se conecta correctamente"],
    en: ["New: move and hide the cards in each tab by pressing and holding one; the order is saved", "New: the app opens faster and shows loading skeletons that fade out smoothly when the content arrives", "Improved: the usage stats in Advanced use a gray and white chart", "Improved: the preview shows examples even when something is hidden with the eye in Connections", "Fix: Discord Phoenix now connects correctly"],
  },
  {
    version: "1.7.1",
    date: "2026-12-18T17:25:00Z",
    es: ["Cambio: las estadísticas de uso de Avanzado ahora son un gráfico lineal, como el de «Compartir resumen»", "Cambio: se quita la tarjeta de Privacidad de Avanzado"],
    en: ["Change: usage stats in Advanced now use a line chart, like \"Share summary\"", "Change: the Privacy card is removed from Advanced"],
  },
  {
    version: "1.7.0",
    date: "2026-12-18T17:21:00Z",
    es: ["Nuevo: «Tu llama» en la tarjeta de Racha: 9 llamas, efectos, fondos de tarjeta e hitos", "Nuevo: fondo personalizado en toda la app («Aplicar a toda la app»)", "Nuevo: la vista previa rota 6 ejemplos aleatorios con tus juegos y tu música, e incluye juegos de muestra", "Nuevo en Avanzado: copia de seguridad, diagnóstico, carpeta de datos, ahorro con batería baja, estadísticas de uso y «Compartir resumen»", "Nuevo: reconoce juegos de Epic Games por su nombre y logo", "Arreglo: logo de Apple Music mejor ajustado en Discord"],
    en: ["New: \"Your flame\" on the Streak card: 9 flames, effects, card backgrounds and milestones", "New: custom background across the whole app (\"Apply to the whole app\")", "New: the preview rotates 6 random examples with your games and music, plus sample games", "New in Advanced: backup, diagnostics, data folder, low-battery saver, usage stats and \"Share summary\"", "New: Epic Games titles are recognised by name and logo", "Fix: Apple Music logo fits better in Discord"],
  },
  {
    version: "1.6.0",
    date: "2026-12-18T00:08:00Z",
    es: ["Nuevo: racha de días con presencia en Inicio, con llama animada, récord y la semana", "Nuevo: pestaña Música rediseñada con artistas más escuchados (foto, reproducciones y horas) y últimas canciones", "Nuevo: filtros del historial de juegos: Hoy, 3 días, Semana, Mes, Año y Total (se recuerda el elegido)", "Nuevo: con «Mostrar horas totales» el historial y la presencia cuentan también las horas de Steam", "Nuevo: la vista previa alterna ejemplos reales (tus juegos y tu última canción) cuando no hay nada que mostrar", "Mejora: logo de Apple Music más grande y centrado en Discord", "Arreglo: portadas de música incorrectas: ahora solo se usa la que coincide en título y artista", "Mejora: menos memoria y CPU: la ventana se cierra al ir a la bandeja, escaneo más espaciado en reposo y animaciones en pausa al minimizar", "Mejora: ventana de tamaño fijo y scroll de la rueda más fluido", "Seguridad: el actualizador exige la suma SHA-256 y solo descarga desde GitHub; cabeceras de seguridad en la página y contador sin sal fija"],
    en: ["New: day streak with presence on Home, with an animated flame, your record and the week", "New: redesigned Music tab with top artists (photo, plays and hours) and recent songs", "New: game history filters: Today, 3 days, Week, Month, Year and Total (your choice is remembered)", "New: with \"Show total game hours\" on, history and presence also count your Steam hours", "New: the preview alternates real examples (your games and last song) when there is nothing to show", "Improved: bigger, centered Apple Music logo on Discord", "Fix: wrong song covers: only a cover matching title and artist is used now", "Improved: less memory and CPU: the window closes when sent to the tray, spaced-out scanning at rest and animations paused when minimized", "Improved: fixed window size and smoother mouse-wheel scrolling", "Security: the updater requires the SHA-256 checksum and only downloads from GitHub; security headers on the site and no fixed salt in the counter"],
  },
  {
    version: "1.5.1",
    date: "2026-12-17T15:15:00Z",
    es: ["Cambio: las horas de Steam se actualizan cada 5 min y al cerrar un juego (antes cada 6 h)"],
    en: ["Change: Steam hours update every 5 min and when you close a game (was every 6 h)"],
  },
  {
    version: "1.5.0",
    date: "2026-12-17T14:30:00Z",
    es: ["Nuevo: cada juego del historial muestra su logo (el mismo que ves en Discord), que se guarda en tu PC", "Nuevo: botón «Conectar horas con Steam» para ver tus horas de Steam junto a las de FreePresence (se leen de tu PC, sin cuenta ni internet)", "Cambio: se quitan «Juegos ignorados» y «Juegos personalizados» de la pestaña Juegos"],
    en: ["New: every game in the history shows its logo (the same one you see on Discord), saved on your PC", "New: «Connect hours with Steam» button to see your Steam hours next to FreePresence's (read from your PC, no account or internet)", "Change: «Ignored games» and «Custom games» are removed from the Games tab"],
  },
  {
    version: "1.4.0",
    date: "2026-12-17T06:00:00Z",
    es: ["Nueva pestaña Juegos: el juego detectado ahora, juegos ignorados, añadir tu propio .exe, historial y horas jugadas", "Opción para mostrar en Discord las horas totales que llevas en el juego", "Texto propio mientras juegas, con variables como {game}, {time} o {song}", "Puedes elegir si mostrar la música mientras juegas y qué nombre lleva la actividad", "Nueva imagen por defecto (estrella violeta) y logo con esquinas redondeadas", "Si Discord no muestra nada, la vista previa de Inicio queda vacía", "El tutorial ahora enseña «Otros proyectos»"],
    en: ["New Games tab: game detected now, ignored games, add your own .exe, history and hours played", "Option to show on Discord the total hours you've played the game", "Your own text while gaming, with variables like {game}, {time} or {song}", "Choose whether to show music while gaming and what the activity is called", "New default image (violet star) and rounded-corner logo", "When Discord shows nothing, the Home preview stays empty", "The tutorial now shows \"Other projects\""],
  },  {
    version: "1.3.0",
    date: "2026-12-17T12:00:00Z",
    es: ["Nuevo: la app ahora se llama FreePresence, con logo nuevo", "Nuevo: el Modo Libre está siempre activo", "Nuevo: texto propio en tu perfil cuando no hay juego, música ni Claude", "Nuevo: Claude es opcional, con su propia pestaña e interruptor", "Nuevo: pestañas Inicio, Personalizar, Música, Juegos, Claude y Avanzado", "Cambio: el contador cuenta los minutos con el Presence encendido", "Cambio: tu configuración y el inicio con Windows se conservan al actualizar"],
    en: ["New: the app is now called FreePresence, with a new logo", "New: Free Mode is always on", "New: your own text on your profile when there is no game, music or Claude", "New: Claude is optional, with its own tab and switch", "New: Home, Customize, Music, Games, Claude and Advanced tabs", "Change: the counter counts minutes with the Presence on", "Change: your settings and start with Windows are kept when updating"],
  },
  {
    version: "1.2.1",
    date: "2026-12-16T16:30:00Z",
    es: ["Arreglo: un juego en segundo plano (como Roblox cerrado a la bandeja) ya no sigue saliendo en tu perfil; solo cuenta si tiene ventana abierta", "Cambio: nuevo logo oficial de Apple Music", "Cambio: en Música, Apple Music y Spotify vienen activados por defecto en instalaciones nuevas"],
    en: ["Fix: a game running in the background (like Roblox minimized to the tray) no longer stays on your profile; it only counts with an open window", "Change: new official Apple Music logo", "Change: in Music, Apple Music and Spotify are on by default in new installs"],
  },
  {
    version: "1.2.0",
    date: "2026-12-16T15:00:00Z",
    es: ["Nuevo: barra de progreso de la canción en Discord", "Nuevo: la app busca actualizaciones al abrirse y avisa con una luz naranja junto a la versión («Actualizar» o «Estás al día»)", "Nuevo: el Modo Libre viene activado en instalaciones nuevas", "Cambio: el contador de minutos muestra el número completo", "Arreglo: vuelve el logo rojo de Apple Music", "Arreglo: los anuncios de Spotify Free ya no salen como canción", "Arreglo: después de actualizar, la ventana se abre delante"],
    en: ["New: song progress bar on Discord", "New: the app checks for updates when it opens and shows an orange light next to the version («Update» or «You're up to date»)", "New: Free Mode is on by default in new installs", "Change: the minutes counter shows the full number", "Fix: the red Apple Music logo is back", "Fix: Spotify Free ads no longer show as a song", "Fix: after updating, the window opens in front"],
  },
  {
    version: "1.1.1",
    date: "2026-12-15T23:45:00Z",
    es: ["Nuevo: el botón «Conexiones» abre tus fuentes (Claude, Juego y Música) con un ojo para mostrar u ocultar cada una, y «Restablecer»", "Nuevo: cada conexión muestra el icono del juego o la portada de la canción que suena", "Arreglo: al cerrar Claude ya no sigue saliendo en tu perfil"],
    en: ["New: the «Connections» button opens your sources (Claude, Game and Music) with an eye to show or hide each one, plus «Reset»", "New: each connection shows the game icon or the cover of the song playing", "Fix: Claude no longer stays on your profile after you close it"],
  },
  {
    version: "1.1.0",
    date: "2026-12-15T23:00:00Z",
    es: ["Nuevo: Modo Libre, el nombre de tu actividad cambia solo (el juego abierto, Claude Code o Escuchando Apple Music)", "Nuevo: icono del juego, portada de la canción y logo del reproductor", "Cambio: «Mostrar música» pone la canción en la línea 2", "Cambio: el botón dice «Descargar Presence» y lleva a la página", "Arreglo: al desactivar la presencia se borra de verdad de Discord", "Arreglo: el historial de actualizaciones tiene ancho fijo y es más alto"],
    en: ["New: Free Mode, your activity name changes by itself (the open game, Claude Code or Listening to Apple Music)", "New: game icon, song cover art and music player logo", "Change: «Show music» puts the song on line 2", "Change: the button says «Get Presence» and opens the download page", "Fix: turning presence off really clears it from Discord", "Fix: the update history has a fixed width and is taller"],
  },
  {
    version: "1.0.3",
    date: "2026-12-15T04:20:00Z",
    es: ["Arreglo: FollowLog ya no muestra la ventana de Claude Presence cuando las dos están abiertas"],
    en: ["Fix: FollowLog no longer shows the Claude Presence window when both apps are open"],
  },
  {
    version: "1.0.2",
    date: "2026-12-15T00:46:00Z",
    es: ["Arreglo: el historial de actualizaciones es más pequeño y solo se desliza el texto", "Arreglo: tras actualizar ya se ve siempre el diseño nuevo"],
    en: ["Fix: the update history is smaller and only the text scrolls", "Fix: after updating, the new design always shows"],
  },
  {
    version: "1.0.1",
    date: "2026-12-15T00:40:00Z",
    es: ["Mejora: el historial de actualizaciones ocupa todo el ancho y solo se desliza el texto"],
    en: ["Improved: the update history uses the full width and only the text scrolls"],
  },
  {
    version: "1.0.0",
    date: "2026-12-15T00:00:00Z",
    es: [
      "Primera versión pública",
      "Muestra en Discord que usas Claude: modelo, proyecto, estado y subagentes",
      "Música, botón editable, contador global, español e inglés",
    ],
    en: [
      "First public release",
      "Shows on Discord that you're using Claude: model, project, status and subagents",
      "Music, editable button, global counter, Spanish and English",
    ],
  },
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function notesOf(body) {
  const lines = String(body || "").split(/\r?\n/).map((l) => l.trim());
  const pick = (p) => lines.filter((l) => l.startsWith(p)).map((l) => l.slice(2).trim()).filter(Boolean).slice(0, 8);
  const es = pick("- ").length ? pick("- ") : pick("* ");
  const en = pick("+ ");
  return { es: es.length ? es : ["Mejoras y correcciones"], en: en.length ? en : (es.length ? es : ["Improvements and fixes"]) };
}

function ver(v) {
  return (String(v).match(/\d+/g) || []).slice(0, 3).map(Number).concat([0, 0, 0]).slice(0, 3);
}

async function releases(ctx) {
  const cache = caches.default;
  const key = new Request("https://claude-presence.cache/releases");
  const hit = await cache.match(key);
  if (hit) return hit.json();
  let r;
  try {
    r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers: { accept: "application/vnd.github+json", "user-agent": "ClaudePresence-pagina" },
    });
  } catch {
    return FALLBACK_RELEASES;
  }
  if (!r.ok) return FALLBACK_RELEASES;
  const list = (await r.json())
    .filter((x) => !x.draft && !x.prerelease)
    .map((x) => ({ version: String(x.tag_name || "").replace(/^v/i, ""), date: x.published_at || x.created_at, ...notesOf(x.body) }))
    .sort((a, b) => { const [x, y] = [ver(a.version), ver(b.version)]; return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
  if (!list.length) return FALLBACK_RELEASES;   // todavia no hay releases publicadas
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(list), {
    headers: { "content-type": "application/json", "cache-control": `max-age=${CACHE_SECONDS}` },
  })));
  return list;
}

async function counters(env) {
  try {
    const rows = await env.DB.prepare("SELECT k, n FROM totals").all();
    const t = Object.fromEntries((rows.results || []).map((r) => [r.k, r.n]));
    return { minutes: t.minutes || 0, people: t.people || 0 };
  } catch {
    return { minutes: null, people: null };
  }
}

// Cabeceras de seguridad en todas las respuestas (página, API e imágenes).
const SECURITY_HEADERS = {
  "content-security-policy": "default-src 'none'; img-src 'self' data: https://cdn.discordapp.com/app-icons/ https://*.steamstatic.com https://cdn-images.dzcdn.net https://e-cdn-images.dzcdn.net; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "strict-transport-security": "max-age=31536000",
};

function secure(response) {
  const r = new Response(response.body, response);   // copia con cabeceras editables (las de assets y redirecciones no lo son)
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) r.headers.set(k, v);
  return r;
}

export default {
  async fetch(request, env, ctx) {
    return secure(await route(request, env, ctx));
  },
};

async function route(request, env, ctx) {
  const { pathname } = new URL(request.url);
  if (pathname === "/descargar") return Response.redirect(DESCARGAS_ACTIVAS ? DOWNLOAD : new URL("/", request.url).toString(), 302);
  if (pathname === "/api/info") {
    const [list, cnt] = await Promise.all([releases(ctx).catch(() => FALLBACK_RELEASES), counters(env)]);
    return json({ version: list[0]?.version || null, downloadUrl: DESCARGAS_ACTIVAS ? DOWNLOAD : null, releases: list, ...cnt });
  }
  if (pathname === "/" || pathname === "/index.html") {
    return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "max-age=300" } });
  }
  if (pathname === "/api/top3") return json({ top: await top3(env).catch(() => []) });
  const inv = /^\/invitar\/([a-z0-9]{1,20})(\/descargar)?$/.exec(pathname);
  if (inv) return inv[2] ? (DESCARGAS_ACTIVAS ? inviteDownload(env, inv[1], DOWNLOAD) : Response.redirect(new URL("/", request.url).toString(), 302)) : invitePage(request, env, inv[1]);
  const amigo = /^\/amigo\/([A-Za-z0-9]{4})-?([A-Za-z0-9]{4})$/.exec(pathname);
  if (amigo) return friendPage(request, (amigo[1] + amigo[2]).toUpperCase());
  const u = /^\/u\/([a-z0-9-]{1,32})$/.exec(pathname);
  if (u) return profilePage(request, env, u[1]);
  const tarjeta = /^\/u\/([a-z0-9-]{1,32})\/card\.png$/.exec(pathname);
  if (tarjeta) return profileCard(env, tarjeta[1]);
  const foto = /^\/u\/([a-z0-9-]{1,32})\/foto$/.exec(pathname);
  if (foto) return profilePhoto(env, foto[1], new URL(request.url).searchParams.get("s"));
  if (pathname === "/" + GOOGLE_VERIFY) return new Response("google-site-verification: " + GOOGLE_VERIFY, { headers: { "content-type": "text/html; charset=utf-8" } });
  const guia = guides(pathname);
  if (guia) return guia;
  if (env.ASSETS) return env.ASSETS.fetch(request);
  return new Response("No encontrado", { status: 404 });
}

const DL_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>`;

const PAGE = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FreePresence · Descargar</title>
<meta name="description" content="FreePresence: tu Presence libre y personalizable en Discord. Muestra el juego abierto, la música con portada o tu propio texto; Claude es un extra opcional. Gratis y de código abierto para Windows.">
<meta property="og:title" content="FreePresence">
<meta property="og:description" content="Tu Presence libre en Discord: juego abierto, música con portada o tu propio texto. Claude, opcional.">
<meta property="og:image" content="/img/estado.png">
<link rel="canonical" href="${SITE}/">
<link rel="icon" type="image/png" href="/img/icono.png">
<style>
  :root{--bg:#141416;--panel:#1b1b1e;--panel2:#222226;--line:#2d2d32;--line2:#3a3a40;--txt:#ececef;--mut:#8c8c95;--main:#a1a1aa;--main-hi:#e4e4e7;--ok:#6fcf97;--accent:#e08a5f}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--bg);color:var(--txt);font:15px/1.5 "Segoe UI",system-ui,-apple-system,sans-serif;min-height:100vh}
  a{color:inherit}
  .wrap{max-width:900px;margin:0 auto;padding:28px 22px 60px}
  header{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px}
  header img{width:32px;height:32px;border-radius:22.5%}
  .hr{margin-left:auto;display:flex;gap:8px;align-items:center}
  .pill{font-weight:600;font-size:13px;color:var(--mut);text-decoration:none;padding:7px 13px;border:1px solid var(--line2);border-radius:10px;background:none;cursor:pointer;font-family:inherit}
  .pill:hover{color:var(--txt);border-color:var(--main)}
  .lang{display:flex;border:1px solid var(--line2);border-radius:10px;overflow:hidden}
  .lang button{background:none;border:0;color:var(--mut);font:600 13px inherit;font-family:inherit;padding:7px 11px;cursor:pointer}
  .lang button.on{background:var(--panel2);color:var(--txt)}
  .hero{text-align:center;padding:54px 0 26px;animation:pop .5s}
  .big{width:120px;height:120px;margin:0 auto;border-radius:30px;background:linear-gradient(#2c2c31,#1c1c20);display:grid;place-items:center;box-shadow:0 18px 50px rgba(0,0,0,.5)}
  .big img{width:84px;height:84px;border-radius:22.5%;animation:bob 2.8s ease-in-out infinite}
  h1{font-size:40px;letter-spacing:-.5px;margin-top:22px}
  .tag{color:var(--mut);font-size:17px;margin-top:6px;max-width:620px;margin-left:auto;margin-right:auto}
  .btn{display:inline-flex;align-items:center;gap:10px;margin-top:28px;padding:15px 30px;border-radius:14px;background:var(--accent);color:#141416;font-weight:700;font-size:16px;text-decoration:none;transition:transform .15s, box-shadow .2s}
  .btn:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(224,138,95,.25)}
  .btn svg{width:18px;height:18px}
  .btn.off,.btn.off:hover{background:var(--panel2);color:var(--mut);border:1px solid var(--line2);cursor:not-allowed;transform:none;box-shadow:none}
  .meta{margin-top:12px;color:var(--mut);font-size:13px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:16px}
  .shot{margin-top:8px;padding:10px;border-radius:20px;animation:pop .6s backwards .15s;box-shadow:0 18px 50px rgba(0,0,0,.45)}
  .shot img{display:block;width:100%;border-radius:12px;background:#0e0e10}
  .tabs{display:flex;gap:6px;justify-content:center;margin:12px 0 0;flex-wrap:wrap}
  .tabs button{background:none;border:1px solid var(--line);color:var(--mut);font:600 13px inherit;font-family:inherit;padding:6px 14px;border-radius:20px;cursor:pointer}
  .tabs button.on{border-color:var(--accent);color:var(--txt)}
  .stats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:30px}
  .stat{padding:18px 22px;animation:pop .5s backwards}
  .stat small{color:var(--mut);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:center;gap:8px}
  .stat b{display:block;font-size:30px;margin-top:4px;font-variant-numeric:tabular-nums}
  .dot{width:8px;height:8px;border-radius:50%;background:#3ddc84;animation:blink 1.6s ease-in-out infinite}
  h2{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:34px 0 10px}
  .feats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
  .guias[hidden]{display:none} .guias a{text-decoration:none;transition:border-color .15s} .guias a:hover{border-color:var(--main)}
  .feat{padding:16px 18px;font-size:13.5px;color:var(--mut)} .feat b{display:block;color:var(--txt);font-size:14.5px;margin-bottom:3px}
  .hist{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:2px 2px 12px;scrollbar-width:thin;scrollbar-color:var(--line2) transparent}
  .hcard{flex:0 0 260px;scroll-snap-align:start;padding:14px 16px;background:var(--panel2);animation:pop .4s backwards}
  .hcard.cur{border-color:color-mix(in srgb, var(--accent) 55%, var(--line))}
  .hv{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px}
  .hb{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:20px;background:color-mix(in srgb, var(--accent) 16%, var(--panel));color:var(--accent)}
  .hd{font-size:12px;color:var(--mut);margin:2px 0 8px}
  .hcard ul{list-style:none;font-size:13px} .hcard li{padding:2px 0 2px 14px;position:relative}
  .hcard li::before{content:"";position:absolute;left:2px;top:10px;width:5px;height:5px;border-radius:50%;background:var(--accent)}
  .note{padding:16px 18px;font-size:13.5px;color:var(--mut);line-height:1.6} .note b{color:var(--txt)}
  .note + .note{margin-top:10px}
  .pod{margin-top:12px;padding:20px 24px 0}.pod>b{font-size:20px;display:block}.pod>small{color:var(--mut)}
  .pods{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:end;margin-top:18px;text-align:center}
  .pp .av{width:64px;height:64px;border-radius:50%;margin:0 auto 8px;background:#2b2b31;display:grid;place-items:center;font-size:24px;font-weight:800;overflow:hidden;color:var(--mut)} .pp .av img{width:100%;height:100%}
  .pp.p1 .av{width:84px;height:84px;box-shadow:0 0 0 3px #f2c14e}.pp .av.n{background:#5865f2;color:#fff}
  .pp b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp small{color:var(--mut)}
  .pstep{margin-top:10px;height:80px;border:1px solid var(--line);border-bottom:0;border-radius:12px 12px 0 0;background:var(--panel2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:22px;font-weight:800}
  .p1 .pstep{height:110px;background:linear-gradient(#4a3f26,var(--panel2))}.p2 .pstep{height:92px}.pstep .pill{font-size:12px;padding:4px 10px;color:var(--txt)}
  footer{margin-top:40px;text-align:center;color:var(--mut);font-size:12.5px;line-height:1.7}
  @keyframes pop{from{opacity:0;transform:translateY(8px) scale(.98)}}
  @keyframes blink{50%{opacity:.35}}
  @keyframes bob{50%{transform:translateY(-5px)}}
  @media (max-width:680px){h1{font-size:32px}.feats{grid-template-columns:1fr}.stats{grid-template-columns:1fr}.hr .pill{display:none}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important;scroll-behavior:auto!important}}
</style>
</head>
<body>
<div class="wrap">
  <header><img src="/img/icono.png" alt="">FreePresence
    <div class="hr">
      <a class="pill" id="gl" href="/guias" data-t="guias">Guías</a>
      <a class="pill" href="https://github.com/${REPO}" target="_blank" rel="noopener" data-t="gh">Código abierto en GitHub</a>
      <div class="lang"><button data-l="es">ES</button><button data-l="en">EN</button></div>
    </div>
  </header>

  <section class="hero">
    <div class="big"><img src="/img/icono.png" alt=""></div>
    <h1>FreePresence</h1>
    <p class="tag" data-t="tag">Tu Presence libre y personalizable en Discord: muestra el juego que tienes abierto, la música que suena con su portada o tu propio texto. Claude es un extra opcional.</p>
    ${DESCARGAS_ACTIVAS
      ? `<a class="btn" id="dl" href="/descargar">${DL_ICON}<span data-t="dl">Descarga la última versión</span></a>`
      : `<span class="btn off" aria-disabled="true">${DL_ICON}<span data-t="soon">Descarga disponible pronto</span></span>`}
    <p class="meta" id="meta"></p>
    <p class="meta" data-t="aka">Antes se llamaba Claude Presence</p>
  </section>

  <div class="card shot"><img id="shot" src="/img/estado.png" alt="FreePresence"></div>
  <div class="tabs" id="tabs"></div>

  <div class="stats">
    <div class="card stat"><small><span class="dot"></span><span data-t="sMin">Minutos totales globales</span></small><b id="sMin">—</b></div>
    <div class="card stat" style="animation-delay:80ms"><small><span class="dot"></span><span data-t="sPeople">Instalaciones</span></small><b id="sPeople">—</b></div>
  </div>

  <div class="card pod" id="pod" hidden><b data-t="hTop">Top de la semana</b><small data-t="topSub">Quienes más minutos llevan mostrando su presence</small><div class="pods" id="pods"></div></div>

  <h2 data-t="hFeat">Qué trae</h2>
  <div class="feats" id="feats"></div>

  <h2 id="guias" data-t="hGuias">Guías</h2>
  ${homeLinks()}

  <h2 data-t="hHist">Historial de actualizaciones</h2>
  <div class="hist" id="hist"><div class="card hcard"><div class="hd" data-t="loading">Cargando…</div></div></div>

  <h2 data-t="hInst">Al instalar</h2>
  <div class="card note" data-t="inst">Windows puede mostrar <b>«Windows protegió su PC»</b> porque la app es nueva y no tiene una firma digital de pago. Pulsa <b>«Más información» → «Ejecutar de todas formas»</b>. Solo sale la primera vez. No necesita permisos de administrador y se actualiza sola.</div>
  <div class="card note" data-t="req">Necesitas <b>Windows 10 u 11</b> y <b>Discord de escritorio</b> abierto. No hace falta crear ningún bot.</div>
  <div class="card note" data-t="priv">Tus conversaciones nunca salen de tu PC: solo lee el nombre del juego, de la canción y, si activas Claude, del modelo y de la carpeta de trabajo. En el Top Minutos entras como «Anónimo»: solo se ven tus minutos y tu racha. Tu nombre y foto de Discord se guardan solo si inicias sesión. Para no aparecer, apaga el contador. El contador global recibe únicamente minutos con el Presence encendido y un número al azar, y se apaga en Avanzado.</div>

  <footer><span data-t="foot">Proyecto independiente de la comunidad. No está afiliado, patrocinado ni respaldado por Anthropic ni por Discord. «Claude» es marca de Anthropic; «Discord» es marca de Discord Inc.</span><br>
    <a href="https://github.com/${REPO}" target="_blank" rel="noopener">github.com/${REPO}</a> · <a href="https://followlog.willig.workers.dev" target="_blank" rel="noopener" data-t="other">Otro proyecto: FollowLog</a></footer>
</div>
<script>
const T = {
  es: {
    title: 'FreePresence · Descargar', aka: 'Antes se llamaba Claude Presence', gh: 'Código abierto en GitHub',
    tag: 'Tu Presence libre y personalizable en Discord: muestra el juego que tienes abierto, la música que suena con su portada o tu propio texto. Claude es un extra opcional.',
    dl: 'Descarga la última versión', soon: 'Descarga disponible pronto',
    meta: 'Gratis · Windows 10 y 11 (64 bits) · Español e inglés', ver: 'Versión ',
    sMin: 'Minutos totales globales', sPeople: 'Instalaciones', hTop: 'Top de la semana', topSub: 'Quienes más minutos llevan mostrando su presence', anon: 'Anónimo', see: 'Ver perfil',
    hFeat: 'Qué trae', hGuias: 'Guías', guias: 'Guías', hHist: 'Historial de actualizaciones', hInst: 'Al instalar', loading: 'Cargando…', last: 'Última', noHist: 'No se pudo cargar el historial.',
    inst: 'Windows puede mostrar <b>«Windows protegió su PC»</b> porque la app es nueva y no tiene una firma digital de pago. Pulsa <b>«Más información» → «Ejecutar de todas formas»</b>. Solo sale la primera vez. No necesita permisos de administrador y se actualiza sola.',
    req: 'Necesitas <b>Windows 10 u 11</b> y <b>Discord de escritorio</b> abierto. No hace falta crear ningún bot.',
    priv: 'Tus conversaciones nunca salen de tu PC: solo lee el nombre del juego, de la canción y, si activas Claude, del modelo y de la carpeta de trabajo. El contador global recibe únicamente minutos con el Presence encendido y un número al azar, y se apaga en Avanzado.',
    foot: 'Proyecto independiente de la comunidad. No está afiliado, patrocinado ni respaldado por Anthropic ni por Discord. «Claude» es marca de Anthropic; «Discord» es marca de Discord Inc.',
    other: 'Otro proyecto: FollowLog',
    tabs: [['estado','Inicio'],['perfil','Perfil público'],['semana','Tu semana'],['top','Top Minutos'],['letras','Letras'],['musica','Música'],['fondos','Fondos'],['personalizar','Personalizar'],['juegos','Juegos'],['claude','Claude'],['avanzado','Avanzado']],
    feats: [
      ['Presence libre','Muestra el juego que tienes abierto, con su icono, sin configurar nada.'],
      ['Música con portada','Lo que suena en Spotify, Apple Music, YouTube y más, con portada, y eliges qué plataformas.'],
      ['Letras sincronizadas','La letra de la canción al ritmo de la música, con el fondo del color de la portada.'],
      ['Letra en Discord','Si quieres, la línea que suena sale en tu presence, como una vista previa en vivo.'],
      ['Tu propio texto','Cuando no hay juego ni música, tu perfil muestra el texto que tú escribas.'],
      ['Todo editable','Textos, imágenes y un botón propio, con vista previa antes de mostrarlo.'],
      ['Claude, opcional','Si lo usas, muestra Claude Code, Desktop o Web con su propia pestaña e interruptor.'],
      ['Fondos animados','Galaxia, aurora, estrellas y más: aplícalos a tu Racha o a toda la app.'],
      ['Top Minutos','Entras como anónimo y compites por minutos; con Discord sales con tu nombre. Ves tu puesto y si subiste o bajaste.'],
      ['Tus minutos','Cuántos minutos llevas, tu parte del total y el total de toda la comunidad, en un cuadro que se despliega.'],
      ['Calendario de actividad','Cada día con presence en un calendario, y un resumen cada vez que cierras un juego.'],
      ['Perfil público','Una página con tu puesto, racha e insignias para tu bio, y el botón «Mi perfil» en tu presence.'],
      ['Tus PCs en una cuenta','Entra con Discord en cada PC: horas por separado o juntas y un solo puesto en el Top.'],
      ['Resumen semanal','Cada lunes: tus horas, tu juego top y tu puesto.'],
      ['Ligera y al día','Bandeja del sistema, inicio con Windows, 4 temas y actualizaciones automáticas.']
    ],
    months: ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], locale: 'es-PE'
  },
  en: {
    title: 'FreePresence · Download', aka: 'Formerly Claude Presence', gh: 'Open source on GitHub',
    tag: 'Your free, customizable Discord Presence: show the game you have open, the music playing with its cover art, or your own text. Claude is an optional extra.',
    dl: 'Download the latest version', soon: 'Download available soon',
    meta: 'Free · Windows 10 and 11 (64-bit) · English and Spanish', ver: 'Version ',
    sMin: 'Global total minutes', sPeople: 'Installs', hTop: 'Top of the week', topSub: 'Who has shown their presence the longest', anon: 'Anonymous', see: 'View profile',
    hFeat: 'What it does', hGuias: 'Guides', guias: 'Guides', hHist: 'Update history', hInst: 'Installing', loading: 'Loading…', last: 'Latest', noHist: 'Could not load the history.',
    inst: 'Windows may show <b>"Windows protected your PC"</b> because the app is new and has no paid digital signature. Click <b>"More info" → "Run anyway"</b>. It only shows the first time. No admin rights needed, and it updates itself.',
    req: 'You need <b>Windows 10 or 11</b> and the <b>Discord desktop app</b> open. No bot to create.',
    priv: 'Your conversations never leave your PC: it only reads the game and song names and, if you turn Claude on, the model and working folder names. You join the Top Minutes as “Anonymous”: only your minutes and streak are shown. Your Discord name and photo are saved only if you sign in. To stop appearing, turn off the counter. The global counter only receives minutes with the Presence on and a random number, and you can turn it off in Advanced.',
    foot: 'Independent community project. Not affiliated with, sponsored or endorsed by Anthropic or Discord. "Claude" is a trademark of Anthropic; "Discord" is a trademark of Discord Inc.',
    other: 'Another project: FollowLog',
    tabs: [['status-en','Home'],['perfil-en','Public profile'],['semana-en','Your week'],['top-en','Top Minutes'],['lyrics-en','Lyrics'],['music-en','Music'],['backgrounds-en','Backgrounds']],
    feats: [
      ['Free Presence','Shows the game you have open, with its icon, with nothing to set up.'],
      ['Music with cover art','What is playing on Spotify, Apple Music, YouTube and more, with cover art, and you pick the platforms.'],
      ['Synced lyrics','The song lyrics in time with the music, with a background in the colors of the cover art.'],
      ['Lyrics on Discord','If you want, the current line shows in your presence, like a live preview.'],
      ['Your own text','When there is no game or music, your profile shows the text you write.'],
      ['Fully editable','Texts, images and your own button, with a preview before it shows.'],
      ['Claude, optional','If you use it, shows Claude Code, Desktop or Web with its own tab and switch.'],
      ['Animated backgrounds','Galaxy, aurora, stars and more: apply them to your Streak card or the whole app.'],
      ['Top Minutes','You join anonymously and compete by minutes; sign in with Discord to show your name. See your rank and whether you moved up or down.'],
      ['Your minutes','How many minutes you have, your share of the total and the whole community\\'s total, in a box that unfolds.'],
      ['Activity calendar','Every day with presence on a calendar, plus a summary each time you close a game.'],
      ['Public profile','A page with your rank, streak and badges for your bio, and a "My profile" button on your presence.'],
      ['Your PCs in one account','Sign in with Discord on each PC: hours apart or together and a single place in the Top.'],
      ['Weekly summary','Every Monday: your hours, top game and rank.'],
      ['Light and up to date','System tray, start with Windows, 4 themes and automatic updates.']
    ],
    months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], locale: 'en-US'
  }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang = localStorage.getItem('cp_lang') || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');
let info = null, counted = false;
const $ = id => document.getElementById(id);
const fecha = iso => { const d = new Date(iso); const m = T[lang].months; return isNaN(d) ? '' : (lang === 'es' ? d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear() : m[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()); };
const num = n => Number(n).toLocaleString(T[lang].locale);
function countUp(el, to){
  if(to === null || to === undefined) return;
  if(counted){ el.textContent = num(to); return; }
  const t0 = performance.now(), dur = 1100;
  const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = num(Math.round(to * (1 - Math.pow(1 - k, 3)))); if(k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function shots(){
  const tabs = $('tabs');
  tabs.innerHTML = T[lang].tabs.map((t, i) => '<button data-s="' + t[0] + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(t[1]) + '</button>').join('');
  $('shot').src = '/img/' + T[lang].tabs[0][0] + '.png';
  tabs.querySelectorAll('button').forEach(b => b.onclick = () => {
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    $('shot').src = '/img/' + b.dataset.s + '.png';
  });
}
function renderInfo(){
  const t = T[lang];
  $('meta').textContent = (info && info.version ? t.ver + info.version + ' · ' : '') + t.meta;
  if(!info) return;
  countUp($('sMin'), info.minutes); countUp($('sPeople'), info.people); counted = true;
  const list = info.releases || [];
  $('hist').innerHTML = list.length ? list.map((v, i) => '<div class="card hcard' + (i === 0 ? ' cur' : '') + '" style="animation-delay:' + Math.min(i, 6) * 60 + 'ms">' +
      '<div class="hv">v' + esc(v.version) + (i === 0 ? '<span class="hb">' + t.last + '</span>' : '') + '</div>' +
      '<div class="hd">' + esc(fecha(v.date)) + '</div><ul>' + (v[lang] || v.es || []).map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>').join('')
    : '<div class="card hcard"><div class="hd">' + t.noHist + '</div></div>';
}
let podio = [];
function renderTop(){
  const t = T[lang];
  $('pod').hidden = !podio.length;
  $('pods').innerHTML = [1, 0, 2].map(i => { const u = podio[i]; if(!u) return '<div></div>';
    const av = u.avatar ? '<img src="' + esc(u.avatar) + '" alt="">' : u.name ? esc(u.name.charAt(0).toUpperCase()) : '?';
    return '<div class="pp p' + (i + 1) + '"><div class="av' + (u.name ? ' n' : '') + '">' + av + '</div><b>' + esc(u.name || t.anon) + '</b><small>' + num(u.minutes) + ' min' + (u.streak ? ' · 🔥 ' + u.streak : '') + '</small>' +
      '<div class="pstep">' + (i + 1) + (u.slug ? '<a class="pill" href="/u/' + encodeURIComponent(u.slug) + '">' + t.see + '</a>' : '') + '</div></div>'; }).join('');
}
function apply(){
  const t = T[lang];
  document.documentElement.lang = lang; document.title = t.title;
  document.querySelectorAll('[data-t]').forEach(el => { if(t[el.dataset.t] !== undefined) el.innerHTML = t[el.dataset.t]; });
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  $('feats').innerHTML = t.feats.map((f, i) => '<div class="card feat" style="animation:pop .4s backwards ' + i * 50 + 'ms"><b>' + esc(f[0]) + '</b>' + esc(f[1]) + '</div>').join('');
  document.querySelectorAll('[data-gl]').forEach(d => { d.hidden = d.dataset.gl !== lang; });
  $('gl').href = lang === 'es' ? '/guias' : '/en/guides';
  shots(); renderInfo(); renderTop();
}
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.l; localStorage.setItem('cp_lang', lang); apply(); });
const hist = $('hist');
hist.addEventListener('wheel', e => { if(Math.abs(e.deltaY) > Math.abs(e.deltaX) && hist.scrollWidth > hist.clientWidth){ e.preventDefault(); hist.scrollBy({left: e.deltaY > 0 ? 270 : -270}); } }, {passive: false});
apply();
fetch('/api/top3').then(r => r.json()).then(d => { podio = d.top || []; renderTop(); }).catch(() => {});
fetch('/api/info').then(r => r.json()).then(d => { info = d; renderInfo(); })
  .catch(() => { hist.innerHTML = '<div class="card hcard"><div class="hd">' + T[lang].noHist + '</div></div>'; });
</script>
</body>
</html>`;
