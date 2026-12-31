/* GENERADO por tools/build_ui.py a partir de ui/shared y ui/tabs. No editar a mano (ver ui/MAPA.md). */
window.I18N={
es:{
tab_status:"Inicio",tab_custom:"Personalizar",tab_music:"Música",tab_games:"Juegos",tab_claude:"Claude",tab_adv:"Avanzado",
now_t:"Qué se muestra ahora",claude_off:"Desactivado",own_note:"Tu texto propio: ahora no hay juego, música ni Claude.",pv_none:"Ahora mismo Discord no muestra nada.",pv_paused:"Presencia en pausa: Discord no muestra nada.",own_off:"Así se vería tu texto propio. Ahora tu perfil queda limpio porque «Ocultar si no hay nada» está activado (Personalizar).",hide_nothing_d:"Si no hay nada que mostrar, tu perfil queda limpio. Apágalo para mostrar siempre tu texto propio.",
claude_t:"Claude",claude_d:"Claude es una fuente más de tu Presence (opcional). Si lo apagas, se ignora por completo. Encendido, un juego abierto va primero; la canción que suene se añade a la actividad de Claude.",claude_on:"Mostrar Claude en mi Presence",
games_t:"Juegos",games_d:"Cuando abres un juego, tu actividad pasa a «Jugando <juego>» con su nombre e icono.",
g_now_t:"Juego detectado ahora",g_none:"Ninguno",g_now_on:"Abierto ahora",g_now_off:"Detección apagada",
g_with_fp:"{t} con FreePresence",g_steam_h:"{n} h en Steam",g_steam:"Conectar horas con Steam",g_steam_on:"Steam conectado · actualizar",g_steam_off:"Desconectar",
g_steam_d:"Lee las horas de Steam desde tu PC (sin cuenta ni internet). Solo para los juegos de esta lista. Se actualiza cada 5 min y al cerrar un juego.",
g_steam_ok:"Steam conectado: {n} juegos con horas.",g_steam_none:"Steam conectado, pero ningún juego de tu lista coincide todavía.",g_steam_nosteam:"No encuentro Steam en este PC.",g_steam_nodata:"No encuentro horas de Steam en este PC. Abre Steam una vez con tu cuenta.",g_steam_uptodate:"Ya está al día: se vuelve a leer cada 5 min y al cerrar un juego.",g_steam_off_ok:"Steam desconectado.",
g_hist_t:"Historial y tiempo jugado",g_hist_d:"Se guarda solo en tu PC, mientras la detección de juegos esté activada.",g_hist_top:"Más jugados",g_hist_recent:"Últimos jugados",g_hist_empty:"Todavía no hay juegos registrados.",g_hist_clear:"Borrar historial",g_hist_clear_q:"¿Borrar todo el historial de juegos? No se puede deshacer.",g_sessions:"sesiones",g_session:"sesión",g_just_now:"ahora mismo",g_ago_min:"hace {n} min",g_ago_h:"hace {n} h",g_ago_d:"hace {n} d",g_h:"h",g_m:"min",g_less_min:"menos de 1 min",

sk_t:"Racha",sk_days:"{n} días",sk_day:"1 día",sk_best:"Récord: {n}",sk_best1:"Récord: 1 día",sk_done:"¡Hoy ya cuenta! Sigue así.",sk_left:"Te faltan {m} min con presencia para que hoy cuente.",sk_start:"Muestra tu presencia {m} min hoy para empezar tu racha.",sk_days_l:["L","M","X","J","V","S","D"],
r_today:"Hoy",r_3d:"3 días",r_week:"Semana",r_month:"Mes",r_year:"Año",r_total:"Total",g_range_empty:"No jugaste nada en este periodo.",g_total_r:"{r}: {t}",g_with_steam:"{t} en total",
mus_artists:"Artistas más escuchados",mus_recent:"Últimas canciones",mus_plays:"{n} reproducciones",mus_play:"1 reproducción",mus_empty_a:"Cuando escuches música, tus artistas aparecerán aquí.",mus_empty_r:"Todavía no hay canciones registradas.",mus_clear:"Borrar historial de música",mus_clear_q:"¿Borrar el historial de música (artistas y últimas canciones)? No se puede deshacer.",
pv_examples:"Ejemplo con tus datos: así se verá cuando haya algo que mostrar.",listening:"Escuchando",
support:"Apoyar",settings:"Ajustes",help:"Ayuda",
conn_n:"Conexiones:",conn_title:"Conexiones del Presence",conn_d:"Oculta con el ojo lo que no quieras en tu perfil.",conn_reset:"Restablecer",conn_claude:"Claude",conn_game:"Juego",conn_music:"Música",conn_shown:"En tu perfil",conn_hidden:"Oculto",conn_none:"No detectado",conn_notnow:"No se muestra ahora",conn_native:"tarjeta propia del juego",g_native_hide:"Ocultar mi tarjeta en juegos con presence propio",g_native_hide_d:"Zenless, Genshin, Honkai…: solo se ve la tarjeta del juego, sin música ni horas mías.",conn_eye_hide:"Ocultar en Discord",conn_eye_show:"Mostrar en Discord",conn_all_hidden:"Todo está oculto: Discord no muestra nada.",conn_pv_hidden:"Ocultado en Conexiones: ahora Discord no muestra nada.",live_on:"Mostrando en Discord",live_paused:"Pausado",live_none:"Nada detectado",live_dc:"Discord no detectado",live_start:"Iniciando…",
hero_on:"Tu Presence está activo",hero_none:"No hay nada que mostrar ahora",hero_paused:"La presencia está en pausa",hero_dc:"Abre Discord (la app de escritorio)",
hero_on_d:"Se actualiza sola: juego, música, Claude o tu texto.",hero_none_d:"Cuando abras un juego o pongas música, aparecerá en tu perfil. Para mostrar siempre tu texto, apaga «Ocultar si no hay nada» en Personalizar.",hero_paused_d:"Actívala para volver a mostrarla.",hero_dc_d:"Lo intento de nuevo cada pocos segundos.",
presence:"Presencia en Discord",presence_d:"Activa o pausa lo que se muestra en tu perfil.",
refresh:"Actualizar ahora",diag:"Diagnóstico",preview:"Vista previa",playing:"Jugando",
detected:"Detectado",src:"Origen",model:"Modelo",project:"Proyecto",status:"Estado",subs:"Subagentes",discord:"Discord",yes:"Conectado",no:"Sin conexión",
act_t:"Tu texto propio",act_d:"Lo que muestra tu perfil cuando no hay juego, música ni Claude.",l_name:"Nombre de la actividad",l_name_ph:"Vacío = «Sin nombre»",l_details:"Línea 1",l_state:"Línea 2",l_large:"Texto al pasar el mouse",
prio_t:"Qué se muestra",prio_d:"La app elige sola, en este orden:",prio_1:"Juego abierto (con la música debajo)",prio_2:"Claude, si lo activaste (con la música)",prio_3:"Música que suena",prio_4:"Tu texto propio, si «Ocultar si no hay nada» está apagado",
ctxt_t:"Textos de Claude",ctxt_d:"Qué dice cada línea cuando se muestra Claude. Usa las variables.",moods_t:"Imagen pequeña de Claude",moods_d:"Cambia según lo que hace Claude. Son claves de imágenes de tu aplicación de Discord.",ctime_t:"Detección de Claude",t_update_d:"Juego, música y Claude.",
names:"Nombres",st_working:"Trabajando",st_idle:"En espera",st_open:"Abierto",
show:"Mostrar",show_elapsed:"Tiempo transcurrido",show_project:"Nombre del proyecto",show_model:"Modelo",hide_nothing:"Ocultar si no hay nada que mostrar",
detect:"Qué detectar",btn_t:"Botón",btn_show:"Mostrar botón de descarga",btn_profile:"Mostrar botón «Mi perfil»",btn_d:"Un botón en tu perfil de Discord. Lo ven los demás (Discord no te lo muestra a ti).",btn_label:"Texto del botón",btn_url:"Enlace (https://…)",
act_type:"Tipo de actividad",at0:"Jugando",at2:"Escuchando",at3:"Viendo",at5:"Compitiendo",
vars_t:"Variables",
img_t:"Imagen grande",img_d:"Clave de una imagen de tu aplicación de Discord o un enlace https://…. Se usa en tu texto propio y si un juego o una canción no tienen imagen. Si la cambias, Claude también la usa.",
img_large:"Imagen",img_small_show:"Mostrar imagen pequeña",mood_hello:"Recién abierto",mood_subagents:"Con subagentes",mood_working:"Trabajando",mood_idle:"En espera",mood_open:"Abierto",mood_web:"Web",
assets_folder:"Abrir carpeta de imágenes",
free_games:"Mostrar el juego abierto (nombre e icono)",free_covers:"Portada de la canción",g_music_on:"Mostrar la música mientras juego",g_name_mode:"Nombre de la actividad al jugar",g_name_game:"El juego («Jugando <juego>»)",g_name_app:"FreePresence (el juego en la línea 1)",g_show_t:"Cómo se muestra",g_show_d:"Así aparece tu actividad mientras juegas. El resultado se ve en la vista previa.",g_music_on_d:"La canción que suena va junto al juego (texto e icono pequeño).",g_total_on:"Mostrar horas totales del juego",g_total_on_d:"Añade «120 h en total» (según tu historial; con Steam conectado cuenta también sus horas) en la línea de estado, y el historial muestra ese total. Con texto propio, usa {total}.",g_txt_t:"Texto propio al jugar",g_txt_d:"Vacío = texto automático. Si escribes algo, se usan tus líneas y la música solo sale donde pongas {song}.",g_txt_ph1:"Vacío = automático (ej. {game} · {time})",g_txt_ph2:"Vacío = automático (ej. ♪ {song})",g_vars_d:"Toca una variable para añadirla. {time} es el tiempo de esta partida; las de música quedan vacías si no suena nada o si la música al jugar está apagada.",g_var_add:"Añadir a la línea",g_total:"Total: {t}",g_pv_sample:"Ejemplo: así se verá cuando abras un juego.",g_pv_real:"Así se ve con el juego que tienes abierto.",g_pv_off:"La detección de juegos está apagada: esto no se mostrará.",g_pv_hidden:"El juego está oculto en Conexiones: ahora no se muestra.",
mus_t:"Música",mus_d:"Lee lo que suena en Windows (Apple Music, Spotify, YouTube…) igual que Music Presence.",
mus_show:"Mostrar música",mus_hover:"Mostrar al pasar el mouse sobre la imagen",mus_state:"Agregar a la línea 2",mus_line:"Formato de la línea",mus_only:"Solo estas apps (opcional)",mus_only_d:"Separadas por ; — ej: AppleMusic;Spotify",mus_now:"Sonando ahora",mus_plats:"Plataformas",mus_plats_d:"Elige de qué apps se muestra la música en tu perfil.",mus_plat_show:"Mostrar la plataforma (ej: · Apple Music)",mus_on:"Sonando en",mus_none:"Nada sonando",
adv_t:"Avanzado",t_update:"Revisar actividad cada",t_live:"Comprobar que Claude sigue abierto cada",t_idle:"«En espera» tras sin actividad",secs:"segundos",
live_d:"Segundo reloj, más rápido: reacciona en cuanto abres o cierras Claude.",
cid:"Application ID de Discord",cid_d:"Vacío = usa el de la app. No necesitas crear el tuyo; solo si quieres tus propias imágenes y nombre.",cid_open:"Portal de Discord",
extra:"Carpetas extra de transcripts",extra_d:"Separadas por ;",
set_t:"Ajustes",lang:"Idioma",size:"Tamaño",theme:"Tema",motion:"Movimiento",m_full:"Completo",m_red:"Reducido",
th_gray:"Gris",th_oled:"Negro OLED",th_slate:"Azul noche",th_warm:"Cálido",
sys:"Sistema",snd:"Sonidos de aviso",snd_d:"Versión nueva, color o fondo desbloqueado, día de racha, Discord desconectado y mostrar/ocultar actividad. Suenan aunque la ventana esté cerrada.",snd_test:"Probar",snd_pack:"Estilo de sonido",snd_vol:"Volumen",snd_bell:"Campanitas",snd_soft:"Suave",snd_retro:"Retro 8 bits",snd_crystal:"Cristal",autostart:"Iniciar con Windows",min_start:"Iniciar minimizado en la bandeja",close_tray:"Al cerrar, seguir en la bandeja",chk_upd:"Buscar actualizaciones",
tut_again:"Ver tutorial otra vez",data_folder:"Abrir carpeta de datos",reset:"Restablecer configuración",reset_q:"¿Restablecer toda la configuración? Se conserva tu Application ID.",
about:"Acerca de",other_t:"Otros proyectos",fl_d:"El registro de tus seguidores de Instagram: quién te siguió, quién se fue y quién cambió de @. Gratis y de código abierto.",fl_get:"Descargar",version:"Versión",repo:"Código en GitHub",disclaimer:"FreePresence no está afiliada a Anthropic ni a Discord. «Claude» es marca de Anthropic.",
upd_new:"Hay una versión nueva",upd_get:"Descargar",upd_ok:"Ya tienes la última versión",upd_fail:"No se pudo comprobar",check:"Buscar ahora",
support_t:"Apoyar el proyecto",support_d:"FreePresence es gratis y de código abierto. Si te sirve, puedes invitarme un café.",support_go:"Apoyar ♥",close:"Cerrar",
gh_label:"Minutos Totales Globales",gh_pop_you:"Tus minutos",gh_pop_pct:"Tu parte del total",gh_pop_total:"Total de todos",gh_people_l:"Instalaciones",gh_tip:"Minutos que suma el contador de todas las instalaciones de FreePresence con el Presence encendido. Solo se envían números, nada de tu cuenta.",gh_people:"instalaciones",gh_off:"Contador apagado",gh_wait:"Sin conexión",
gh_set:"Sumar mis minutos al contador global",gh_set_d:"Envía solo minutos con un número al azar. Nada de tu cuenta ni tus proyectos.",
ver_lbl:"Versión",ver_tip:"Buscar actualizaciones",ver_tip_new:"Actualización disponible",upd_title:"Nueva versión disponible",upd_now:"Actualizar",upd_later:"Más tarde",upd_dl:"Descargando la nueva versión",upd_of:"de",upd_inst:"Reiniciando…",upd_inst_d:"Instalando la nueva versión. FreePresence se abrirá de nuevo en un momento.",
upd_dev:"Esta es la copia de desarrollo: descarga el instalador desde GitHub.",upd_hist:"Historial de actualizaciones",upd_cur:"Instalada",upd_loading:"Cargando…",upd_nohist:"No se pudo cargar el historial. Revisa tu conexión.",upd_uptodate_d:"Tienes la última versión",upd_generic:"Mejoras y correcciones",
saved:"Guardado",done:"Listo",copy:"Copiar",copied:"Copiado",refreshed:"Actualizado",
tut_next:"Siguiente",tut_prev:"Atrás",tut_end:"Terminar",tut_skip:"Saltar",tut2_skip:"Omitir",tut2_ok:"Entendido",
tut2:[
[".card:has(#imChange)","Pon tu propia imagen","Sube una foto y será la que vean en tu perfil de Discord.","custom","ua"],
["#imMine","Guarda hasta 3","Elige una con un clic, borra la que no uses o sube otra.","custom","","menu"]
],
tut:[
["nav","Pestañas","Inicio, Personalizar, Música, Juegos, Claude y Avanzado. Todo se guarda solo."],
["#ghours","Minutos Totales Globales","Los minutos que suma la comunidad de FreePresence con el Presence encendido. Puedes apagarlo en Ajustes."],
[".live","Estado en vivo","Aquí ves si tu perfil de Discord está mostrando algo ahora mismo."],
["#card","Vista previa","Así se ve en Discord. Cambia lo que quieras y mira el resultado al instante."],
["#btnRefresh","Actualizar ahora","¿No detecta algo? Fuerza una revisión inmediata, o abre el Diagnóstico.","adv"],
[".support","Apoyar","Si la app te sirve, puedes ayudar a mantenerla."],
["#btnSettings","Ajustes","Idioma, tema, tamaño, inicio con Windows y más."],
["#otherCard","Otros proyectos","Aquí ves otros proyectos del autor, como FollowLog.","adv"]
]},
en:{
tab_status:"Home",tab_custom:"Customize",tab_music:"Music",tab_games:"Games",tab_claude:"Claude",tab_adv:"Advanced",
now_t:"What's showing now",claude_off:"Off",own_note:"Your own text: no game, music or Claude right now.",pv_none:"Discord shows nothing right now.",pv_paused:"Presence paused: Discord shows nothing.",own_off:"This is how your own text would look. Your profile is clear right now because «Hide when there's nothing to show» is on (Customize).",hide_nothing_d:"With nothing to show, your profile stays clean. Turn it off to always show your own text.",
claude_t:"Claude",claude_d:"Claude is just one more optional source for your Presence. When off it is ignored completely. When on, an open game comes first; the song playing is added to the Claude activity.",claude_on:"Show Claude in my Presence",
games_t:"Games",games_d:"When you open a game, your activity becomes «Playing <game>» with its name and icon.",
g_now_t:"Game detected now",g_none:"None",g_now_on:"Open now",g_now_off:"Detection is off",
g_with_fp:"{t} with FreePresence",g_steam_h:"{n} h on Steam",g_steam:"Connect hours with Steam",g_steam_on:"Steam connected · refresh",g_steam_off:"Disconnect",
g_steam_d:"Reads your Steam hours from this PC (no account or internet). Only for the games in this list. Updates every 5 min and when you close a game.",
g_steam_ok:"Steam connected: {n} games with hours.",g_steam_none:"Steam connected, but none of your listed games match yet.",g_steam_nosteam:"I can't find Steam on this PC.",g_steam_nodata:"No Steam hours found on this PC. Open Steam once with your account.",g_steam_uptodate:"Already up to date: it's read again every 5 min and when you close a game.",g_steam_off_ok:"Steam disconnected.",
g_hist_t:"History and time played",g_hist_d:"Stored only on your PC, while game detection is on.",g_hist_top:"Most played",g_hist_recent:"Recently played",g_hist_empty:"No games recorded yet.",g_hist_clear:"Clear history",g_hist_clear_q:"Clear the whole game history? This can't be undone.",g_sessions:"sessions",g_session:"session",g_just_now:"just now",g_ago_min:"{n} min ago",g_ago_h:"{n} h ago",g_ago_d:"{n} d ago",g_h:"h",g_m:"min",g_less_min:"under 1 min",

sk_t:"Streak",sk_days:"{n} days",sk_day:"1 day",sk_best:"Best: {n}",sk_best1:"Best: 1 day",sk_done:"Today counts! Keep it up.",sk_left:"{m} more min of presence to make today count.",sk_start:"Show your presence for {m} min today to start your streak.",sk_days_l:["M","T","W","T","F","S","S"],
r_today:"Today",r_3d:"3 days",r_week:"Week",r_month:"Month",r_year:"Year",r_total:"Total",g_range_empty:"You didn't play anything in this period.",g_total_r:"{r}: {t}",g_with_steam:"{t} total",
mus_artists:"Top artists",mus_recent:"Recent songs",mus_plays:"{n} plays",mus_play:"1 play",mus_empty_a:"When you listen to music, your artists will show up here.",mus_empty_r:"No songs recorded yet.",mus_clear:"Clear music history",mus_clear_q:"Clear the music history (artists and recent songs)? This can't be undone.",
pv_examples:"Example with your data: how it will look when there's something to show.",listening:"Listening",
support:"Support",settings:"Settings",help:"Help",
conn_n:"Connections:",conn_title:"Presence connections",conn_d:"Hide anything you don't want on your profile with the eye.",conn_reset:"Reset",conn_claude:"Claude",conn_game:"Game",conn_music:"Music",conn_shown:"On your profile",conn_hidden:"Hidden",conn_none:"Not detected",conn_notnow:"Not shown right now",conn_native:"game's own card",g_native_hide:"Hide my card in games with their own presence",g_native_hide_d:"Zenless, Genshin, Honkai…: only the game's card shows, no music or hours from me.",conn_eye_hide:"Hide on Discord",conn_eye_show:"Show on Discord",conn_all_hidden:"Everything is hidden: Discord shows nothing.",conn_pv_hidden:"Hidden in Connections: Discord shows nothing right now.",live_on:"Showing on Discord",live_paused:"Paused",live_none:"Nothing detected",live_dc:"Discord not detected",live_start:"Starting…",
hero_on:"Your Presence is on",hero_none:"Nothing to show right now",hero_paused:"Presence is paused",hero_dc:"Open Discord (desktop app)",
hero_on_d:"It updates by itself: game, music, Claude or your text.",hero_none_d:"When you open a game or play music, it will show on your profile. To always show your text, turn off «Hide when there's nothing to show» in Customize.",hero_paused_d:"Turn it on to show it again.",hero_dc_d:"I retry every few seconds.",
presence:"Discord presence",presence_d:"Turn what's shown on your profile on or off.",
refresh:"Refresh now",diag:"Diagnostics",preview:"Preview",playing:"Playing",
detected:"Detected",src:"Source",model:"Model",project:"Project",status:"Status",subs:"Subagents",discord:"Discord",yes:"Connected",no:"Not connected",
act_t:"Your own text",act_d:"What your profile shows when there's no game, music or Claude.",l_name:"Activity name",l_name_ph:"Empty = “No name”",l_details:"Line 1",l_state:"Line 2",l_large:"Hover text",
prio_t:"What gets shown",prio_d:"The app picks by itself, in this order:",prio_1:"Open game (with the music below)",prio_2:"Claude, if you turned it on (with the music)",prio_3:"Music playing",prio_4:"Your own text, if «Hide when there's nothing to show» is off",
ctxt_t:"Claude texts",ctxt_d:"What each line says when Claude is shown. Use the variables.",moods_t:"Claude small image",moods_d:"Changes with what Claude is doing. These are image keys from your Discord application.",ctime_t:"Claude detection",t_update_d:"Game, music and Claude.",
names:"Names",st_working:"Working",st_idle:"Idle",st_open:"Open",
show:"Show",show_elapsed:"Elapsed time",show_project:"Project name",show_model:"Model",hide_nothing:"Hide when there's nothing to show",
detect:"What to detect",btn_t:"Button",btn_show:"Show download button",btn_profile:"Show “My profile” button",btn_d:"A button on your Discord profile. Others see it (Discord doesn't show it to you).",btn_label:"Button text",btn_url:"Link (https://…)",
act_type:"Activity type",at0:"Playing",at2:"Listening",at3:"Watching",at5:"Competing",
vars_t:"Variables",
img_t:"Large image",img_d:"Key of an image in your Discord application, or an https://… link. Used for your own text and when a game or song has no image. If you change it, Claude uses it too.",
img_large:"Image",img_small_show:"Show small image",mood_hello:"Just opened",mood_subagents:"With subagents",mood_working:"Working",mood_idle:"Idle",mood_open:"Open",mood_web:"Web",
assets_folder:"Open images folder",
free_games:"Show the open game (name and icon)",free_covers:"Song cover art",g_music_on:"Show music while playing",g_name_mode:"Activity name while playing",g_name_game:"The game («Playing <game>»)",g_name_app:"FreePresence (game on line 1)",g_show_t:"How it looks",g_show_d:"How your activity looks while you play. See the result in the preview.",g_music_on_d:"The song playing goes with the game (text and small icon).",g_total_on:"Show total game hours",g_total_on_d:"Adds \u00ab120 h total\u00bb (from your history; with Steam connected it counts its hours too) to the status line, and the history shows that total. With your own text, use {total}.",g_txt_t:"Your own text while playing",g_txt_d:"Empty = automatic text. If you type something, your lines are used and the music only shows where you put {song}.",g_txt_ph1:"Empty = automatic (e.g. {game} · {time})",g_txt_ph2:"Empty = automatic (e.g. ♪ {song})",g_vars_d:"Tap a variable to add it. {time} is the time in this session; the music ones stay empty if nothing is playing or music while playing is off.",g_var_add:"Add to the line",g_total:"Total: {t}",g_pv_sample:"Example: how it will look when you open a game.",g_pv_real:"How it looks with the game you have open.",g_pv_off:"Game detection is off: this won't be shown.",g_pv_hidden:"The game is hidden in Connections: it isn't shown right now.",
mus_t:"Music",mus_d:"Reads what's playing on Windows (Apple Music, Spotify, YouTube…) like Music Presence.",
mus_show:"Show music",mus_hover:"Show on image hover",mus_state:"Add to line 2",mus_line:"Line format",mus_only:"Only these apps (optional)",mus_only_d:"Separated by ; — e.g. AppleMusic;Spotify",mus_now:"Now playing",mus_plats:"Platforms",mus_plats_d:"Choose which apps can show their music on your profile.",mus_plat_show:"Show the platform (e.g. · Apple Music)",mus_on:"Playing on",mus_none:"Nothing playing",
adv_t:"Advanced",t_update:"Check activity every",t_live:"Check Claude is still open every",t_idle:"“Idle” after no activity for",secs:"seconds",
live_d:"Second, faster timer: reacts as soon as you open or close Claude.",
cid:"Discord Application ID",cid_d:"Empty = the app's own. You don't need your own; only for custom images and name.",cid_open:"Discord portal",
extra:"Extra transcript folders",extra_d:"Separated by ;",
set_t:"Settings",lang:"Language",size:"Size",theme:"Theme",motion:"Motion",m_full:"Full",m_red:"Reduced",
th_gray:"Gray",th_oled:"OLED black",th_slate:"Night blue",th_warm:"Warm",
sys:"System",snd:"Notification sounds",snd_d:"New version, color or background unlocked, streak day, Discord disconnected and show/hide activity. They play even with the window closed.",snd_test:"Test",snd_pack:"Sound style",snd_vol:"Volume",snd_bell:"Chimes",snd_soft:"Soft",snd_retro:"Retro 8-bit",snd_crystal:"Crystal",autostart:"Start with Windows",min_start:"Start minimized to tray",close_tray:"Keep running in tray on close",chk_upd:"Check for updates",
tut_again:"Replay tutorial",data_folder:"Open data folder",reset:"Reset settings",reset_q:"Reset all settings? Your Application ID is kept.",
about:"About",other_t:"Other projects",fl_d:"A log of your Instagram followers: who followed you, who left and who changed their @. Free and open source.",fl_get:"Download",version:"Version",repo:"Code on GitHub",disclaimer:"FreePresence is not affiliated with Anthropic or Discord. “Claude” is a trademark of Anthropic.",
upd_new:"A new version is available",upd_get:"Download",upd_ok:"You're up to date",upd_fail:"Couldn't check",check:"Check now",
support_t:"Support the project",support_d:"FreePresence is free and open source. If it helps you, you can buy me a coffee.",support_go:"Support ♥",close:"Close",
gh_label:"Global Total Minutes",gh_pop_you:"Your minutes",gh_pop_pct:"Your share of the total",gh_pop_total:"Everyone's total",gh_people_l:"Installs",gh_tip:"Minutes the counter adds up from every FreePresence install with Presence turned on. Only numbers are sent, nothing from your account.",gh_people:"installs",gh_off:"Counter off",gh_wait:"Offline",
gh_set:"Add my minutes to the global counter",gh_set_d:"Sends only minutes with a random number. Nothing from your account or projects.",
ver_lbl:"Version",ver_tip:"Check for updates",ver_tip_new:"Update available",upd_title:"New version available",upd_now:"Update",upd_later:"Later",upd_dl:"Downloading the new version",upd_of:"of",upd_inst:"Restarting…",upd_inst_d:"Installing the new version. FreePresence will open again in a moment.",
upd_dev:"This is the development copy: download the installer from GitHub.",upd_hist:"Update history",upd_cur:"Installed",upd_loading:"Loading…",upd_nohist:"Couldn't load the history. Check your connection.",upd_uptodate_d:"You have the latest version",upd_generic:"Improvements and fixes",
saved:"Saved",done:"Done",copy:"Copy",copied:"Copied",refreshed:"Refreshed",
tut_next:"Next",tut_prev:"Back",tut_end:"Finish",tut_skip:"Skip",tut2_skip:"Skip",tut2_ok:"Got it",
tut2:[
[".card:has(#imChange)","Add your own image","Upload a photo and it will be the one shown on your Discord profile.","custom","ua"],
["#imMine","Keep up to 3","Pick one with a click, delete the one you don't use or upload another.","custom","","menu"]
],
tut:[
["nav","Tabs","Home, Customize, Music, Games, Claude and Advanced. Everything saves itself."],
["#ghours","Global Total Minutes","Minutes the whole FreePresence community has added up with Presence turned on. You can turn it off in Settings."],
[".live","Live status","See whether your Discord profile is showing anything right now."],
["#card","Preview","This is how it looks on Discord. Change anything and watch it update."],
["#btnRefresh","Refresh now","Not detecting something? Force a check, or open Diagnostics.","adv"],
[".support","Support","If the app helps you, you can help keep it going."],
["#btnSettings","Settings","Language, theme, size, start with Windows and more."],
["#otherCard","Other projects","Here you can see other projects by the author, like FollowLog.","adv"]
]}};
/* Textos nuevos de la v1.7.0 (Tu llama, fondos, Avanzado, Compartir resumen, No molestar). Se suman a I18N de i18n.js. */
(()=>{
const es={
live_dnd:"No molestar: Discord no muestra nada ahora",hero_dnd:"No molestar está activo",hero_dnd_d:"En este horario tu perfil queda limpio. Tu historial de juegos y música sigue guardándose.",
pv_dnd:"No molestar: Discord no muestra nada en este horario.",pv_ex_tag:"Ejemplo",pv_ex_hidden_note:"Ocultado en Conexiones: Discord no muestra nada ahora. Estos son ejemplos de lo que podrías mostrar.",pv_ex_note:"Ejemplos con tus juegos y tu música (cambian solos). Cuando abras algo de verdad, saldrá en su lugar.",
now_ex:"Actividad",now_ex_music:"Música",now_ex_plat:"Plataforma",now_ex_game:"Juego",
/* Tu llama */
fl_btn:"Tu llama",fl_menu_d:"Se desbloquea con tus días de racha.",fl_best:"Tu mejor racha: {n} días",fl_colors:"Colores de llama",fl_effects:"Efectos",fl_bgs:"Fondos de tarjeta",fl_hitos:"Hitos",
fl_next:"Siguiente desbloqueo",fl_all:"¡Lo tienes todo desbloqueado!",fl_use:"Usar",fl_inuse:"En uso",fl_day:"día {n}",fl_free:"gratis",fl_prog:"{a}/{b} días",fl_left:"{n} días",fl_locked:"Se desbloquea con {n} días de racha.",
fl_flame_of:"Llama {n}",fl_bgall:"Aplicar a toda la app",fl_bgall_d:"El fondo cubre todas las pestañas, con transición suave.",
fl_c_classic:"Clásica",fl_c_amber:"Ámbar",fl_c_blue:"Azul",fl_c_green:"Verde",fl_c_purple:"Morada",fl_c_pink:"Rosa",fl_c_gold:"Dorada",fl_c_cosmic:"Cósmica",fl_c_galaxy:"Galaxia",
fl_c_classic_f:"clásica",fl_c_amber_f:"ámbar",fl_c_blue_f:"azul",fl_c_green_f:"verde",fl_c_purple_f:"morada",fl_c_pink_f:"rosa",fl_c_gold_f:"dorada",fl_c_cosmic_f:"cósmica",fl_c_galaxy_f:"galaxia",
fl_e_sparks:"Chispas",fl_e_sparks_d:"Partículas que suben",fl_e_halo:"Halo",fl_e_halo_d:"Brillo pulsante",fl_e_aura:"Aura",fl_e_aura_d:"Anillos de energía",fl_e_embers:"Lluvia de brasas",fl_e_embers_d:"Cae por la tarjeta",fl_e_glow:"Resplandor",fl_e_glow_d:"Destello suave de luz",
fl_b_normal:"Normal",fl_b_embers:"Brasas",fl_b_night:"Noche",fl_b_fireflies:"Luciérnagas",fl_b_galaxy:"Galaxia",fl_b_nebula:"Nebulosa",fl_b_petals:"Pétalos",fl_b_golddust:"Polvo de oro",fl_b_aurora:"Aurora",fl_bg_of:"fondo {n}",
fl_m7:"1 semana",fl_m30:"1 mes",fl_m100:"100 días",fl_m365:"1 año",fl_unlocked_t:"¡Desbloqueaste algo nuevo!",
/* Avanzado */
adv_stats_t:"Estadísticas de uso",adv_stats_d:"Todo se calcula en tu PC. Nada se envía a internet.",adv_share:"Compartir resumen",
us_presence:"Presencia activa",us_games:"Juegos jugados",us_songs:"Canciones",us_streak:"Racha",us_vs_prev:"{p} vs. periodo anterior",us_sessions_n:"{n} juegos distintos",us_plays_lead:"{a} lidera",us_plays_n:"{n} reproducciones",us_streak_d:"mostrando presencia",
us_chart:"Horas con presencia",us_chart_day:"por día",us_chart_month:"por mes",us_top_games:"Juegos más jugados",us_top_artists:"Artistas más escuchados",us_empty_g:"Aún no hay juegos en este periodo.",us_empty_a:"Aún no hay música en este periodo.",us_empty_chart:"Todavía no hay horas con presencia en este periodo.",
us_days:"{n} días",us_day1:"1 día",
sh_t:"Compartir resumen",sh_d:"Se genera en tu PC. Nada se sube a internet.",sh_period:"Periodo",sh_hide_g:"Ocultar nombres de juegos",sh_hide_a:"Ocultar nombres de artistas",sh_streak:"Mostrar racha",sh_copy:"Copiar imagen",sh_save:"Guardar PNG",
sh_title_today:"Mi día en FreePresence",sh_title_week:"Mi semana en FreePresence",sh_title_month:"Mi mes en FreePresence",sh_title_year:"Mi año en FreePresence",sh_title_total:"Mi tiempo en FreePresence",
sh_top_games:"TOP JUEGOS",sh_top_artists:"TOP ARTISTAS",sh_made:"Hecho con FreePresence",sh_game_n:"Juego {n}",sh_artist_n:"Artista {n}",sh_copied:"Imagen copiada. Pégala donde quieras.",sh_copy_fail:"No se pudo copiar. Usa «Guardar PNG».",sh_saved:"Imagen guardada.",sh_empty:"Aún no hay datos en este periodo.",
pr_t:"Privacidad",pr_d:"Qué se muestra y cuándo.",pr_dnd:"No molestar por horario",pr_dnd_d:"En este horario Discord no muestra nada (el historial sigue guardándose).",pr_from:"Desde",pr_to:"Hasta",
pr_games_t:"Privacidad por juego",pr_games_d:"Elige cómo sale cada juego de tu historial en Discord.",pr_g_normal:"Normal",pr_g_anon:"«Jugando» sin nombre",pr_g_hide:"No mostrar",pr_g_empty:"Cuando juegues algo, aparecerá aquí para elegir su privacidad.",pr_g_add:"Escribe el nombre de un juego y pulsa Enter",
pf_t:"Rendimiento",pf_d:"Cada cuánto se revisan tus apps (juego, música y Claude).",pf_fast:"Rápido · 2 s",pf_normal:"Normal · 5 s",pf_saver:"Ahorro · 15 s",pf_bat:"Ahorro automático con batería baja",pf_bat_d:"Pasa a «Ahorro» por debajo del 20 % si no está cargando.",
dt_t:"Datos y diagnóstico",dt_d:"Copia de seguridad y ayuda.",dt_export:"Exportar copia",dt_import:"Importar",dt_report:"Copiar informe",dt_folder:"Abrir carpeta de datos y registros",
dt_export_ok:"Copia guardada.",dt_export_nodata:"Aún no hay datos para guardar.",dt_export_fail:"No se pudo guardar la copia.",dt_import_q:"Se reemplazarán tu configuración y tus historiales por los de la copia. Antes se guarda lo actual en la carpeta «backups». ¿Importar?",dt_import_ok:"Copia importada.",dt_import_bad:"Ese archivo no es una copia de FreePresence.",dt_import_corrupt:"La copia está dañada.",dt_import_fail:"No se pudo importar.",dt_report_ok:"Informe copiado.",
mv_done:"Listo",mv_reset:"Restablecer orden",mv_hint:"Arrastra las tarjetas para ordenarlas. El ojo las oculta.",mv_hidden:"Ocultas",mv_show:"Mostrar",mv_hide:"Ocultar",mv_note:"{n} tarjetas ocultas · Editar",mv_card:"Tarjeta",mv_reset_ok:"Orden restablecido.",
};
const en={
live_dnd:"Do not disturb: Discord shows nothing now",hero_dnd:"Do not disturb is on",hero_dnd_d:"During this schedule your profile stays clean. Your game and music history keeps being saved.",
pv_dnd:"Do not disturb: Discord shows nothing during this schedule.",pv_ex_tag:"Example",pv_ex_hidden_note:"Hidden in Connections: Discord shows nothing right now. These are examples of what you could show.",pv_ex_note:"Examples with your games and your music (they change on their own). When you open something for real, it shows instead.",
now_ex:"Activity",now_ex_music:"Music",now_ex_plat:"Platform",now_ex_game:"Game",
fl_btn:"Your flame",fl_menu_d:"Unlocks with your streak days.",fl_best:"Your best streak: {n} days",fl_colors:"Flame colors",fl_effects:"Effects",fl_bgs:"Card backgrounds",fl_hitos:"Milestones",
fl_next:"Next unlock",fl_all:"You have everything unlocked!",fl_use:"Use",fl_inuse:"In use",fl_day:"day {n}",fl_free:"free",fl_prog:"{a}/{b} days",fl_left:"{n} days",fl_locked:"Unlocks with a {n}-day streak.",
fl_flame_of:"{n} flame",fl_bgall:"Apply to the whole app",fl_bgall_d:"The background covers every tab, with a smooth transition.",
fl_c_classic:"Classic",fl_c_amber:"Amber",fl_c_blue:"Blue",fl_c_green:"Green",fl_c_purple:"Purple",fl_c_pink:"Pink",fl_c_gold:"Golden",fl_c_cosmic:"Cosmic",fl_c_galaxy:"Galaxy",
fl_c_classic_f:"Classic",fl_c_amber_f:"Amber",fl_c_blue_f:"Blue",fl_c_green_f:"Green",fl_c_purple_f:"Purple",fl_c_pink_f:"Pink",fl_c_gold_f:"Golden",fl_c_cosmic_f:"Cosmic",fl_c_galaxy_f:"Galaxy",
fl_e_sparks:"Sparks",fl_e_sparks_d:"Particles that rise",fl_e_halo:"Halo",fl_e_halo_d:"Pulsing glow",fl_e_aura:"Aura",fl_e_aura_d:"Rings of energy",fl_e_embers:"Ember rain",fl_e_embers_d:"Falls across the card",fl_e_glow:"Radiance",fl_e_glow_d:"Soft flash of light",
fl_b_normal:"Normal",fl_b_embers:"Embers",fl_b_night:"Night",fl_b_fireflies:"Fireflies",fl_b_galaxy:"Galaxy",fl_b_nebula:"Nebula",fl_b_petals:"Petals",fl_b_golddust:"Gold dust",fl_b_aurora:"Aurora",fl_bg_of:"{n} background",
fl_m7:"1 week",fl_m30:"1 month",fl_m100:"100 days",fl_m365:"1 year",fl_unlocked_t:"You unlocked something new!",
adv_stats_t:"Usage stats",adv_stats_d:"Everything is calculated on your PC. Nothing is sent to the internet.",adv_share:"Share summary",
us_presence:"Active presence",us_games:"Games played",us_songs:"Songs",us_streak:"Streak",us_vs_prev:"{p} vs. previous period",us_sessions_n:"{n} different games",us_plays_lead:"{a} leads",us_plays_n:"{n} plays",us_streak_d:"showing presence",
us_chart:"Hours with presence",us_chart_day:"per day",us_chart_month:"per month",us_top_games:"Most played games",us_top_artists:"Most listened artists",us_empty_g:"No games in this period yet.",us_empty_a:"No music in this period yet.",us_empty_chart:"No hours with presence in this period yet.",
us_days:"{n} days",us_day1:"1 day",
sh_t:"Share summary",sh_d:"It is made on your PC. Nothing is uploaded to the internet.",sh_period:"Period",sh_hide_g:"Hide game names",sh_hide_a:"Hide artist names",sh_streak:"Show streak",sh_copy:"Copy image",sh_save:"Save PNG",
sh_title_today:"My day on FreePresence",sh_title_week:"My week on FreePresence",sh_title_month:"My month on FreePresence",sh_title_year:"My year on FreePresence",sh_title_total:"My time on FreePresence",
sh_top_games:"TOP GAMES",sh_top_artists:"TOP ARTISTS",sh_made:"Made with FreePresence",sh_game_n:"Game {n}",sh_artist_n:"Artist {n}",sh_copied:"Image copied. Paste it anywhere.",sh_copy_fail:"Couldn't copy. Use «Save PNG».",sh_saved:"Image saved.",sh_empty:"No data in this period yet.",
pr_t:"Privacy",pr_d:"What is shown and when.",pr_dnd:"Do not disturb by schedule",pr_dnd_d:"During this schedule Discord shows nothing (history keeps being saved).",pr_from:"From",pr_to:"To",
pr_games_t:"Privacy per game",pr_games_d:"Choose how each game from your history shows on Discord.",pr_g_normal:"Normal",pr_g_anon:"«Playing» without a name",pr_g_hide:"Don't show",pr_g_empty:"When you play something, it will appear here so you can choose its privacy.",pr_g_add:"Type a game's name and press Enter",
pf_t:"Performance",pf_d:"How often your apps are checked (game, music and Claude).",pf_fast:"Fast · 2 s",pf_normal:"Normal · 5 s",pf_saver:"Saver · 15 s",pf_bat:"Automatic saver on low battery",pf_bat_d:"Switches to «Saver» below 20 % when not charging.",
dt_t:"Data and diagnostics",dt_d:"Backup and help.",dt_export:"Export backup",dt_import:"Import",dt_report:"Copy report",dt_folder:"Open data and logs folder",
dt_export_ok:"Backup saved.",dt_export_nodata:"There is no data to save yet.",dt_export_fail:"Couldn't save the backup.",dt_import_q:"Your settings and histories will be replaced with the ones in the backup. What you have now is saved first in the «backups» folder. Import?",dt_import_ok:"Backup imported.",dt_import_bad:"That file isn't a FreePresence backup.",dt_import_corrupt:"The backup is damaged.",dt_import_fail:"Couldn't import.",dt_report_ok:"Report copied.",
mv_done:"Done",mv_reset:"Reset order",mv_hint:"Drag cards to reorder them. The eye hides them.",mv_hidden:"Hidden",mv_show:"Show",mv_hide:"Hide",mv_note:"{n} hidden cards · Edit",mv_card:"Card",mv_reset_ok:"Order reset.",
};
Object.assign(I18N.es,es);Object.assign(I18N.en,en);
})();
/* Textos de la pestaña Letras. Se suman a I18N de i18n.js. */
(()=>{
const es={
tab_lyrics:"Letras",ly_now:"Sonando ahora",
ly_st_synced:"Sincronizada",ly_st_plain:"Sin tiempos",ly_st_none:"Sin letra",ly_st_loading:"Buscando…",ly_st_error:"Sin conexión",ly_st_plain_hidden:"Solo sin tiempos",
ly_body_none:"Esta canción no tiene letra en LRCLIB",ly_body_loading:"Buscando la letra…",ly_body_error:"No pude conectar con LRCLIB. Lo intento otra vez en un minuto.",ly_body_plain_hidden:"Solo hay letra sin tiempos (tienes activado «Solo letras sincronizadas»).",
ly_plain_note:"Esta letra no tiene tiempos: se muestra completa.",
ly_idle_t:"No suena nada",ly_idle_d:"Pon música en Spotify, Apple Music… y aquí verás la letra al ritmo de la canción.",
ly_game_t:"Estás jugando",ly_game_d:"Las letras salen solo cuando escuchas música sin un juego abierto ({game}).",
ly_off_t:"Letras apagadas",ly_off_d:"Actívalas en «Ajustes de letras».",
ly_set_t:"Ajustes de letras",ly_set_d:"Las letras salen de LRCLIB: gratis, sin cuenta y sincronizadas con la canción.",
ly_show:"Mostrar letras",ly_dc:"Letra en la presence de Discord",ly_dc_hint:"La línea que suena sale en tu actividad (solo con música, sin juego ni Claude). Se envía solo al cambiar de línea y como mucho cada 5 s, para respetar el límite de Discord.",
ly_synced:"Solo letras sincronizadas",ly_big:"Letra grande (modo cine)",
ly_src_t:"Origen de las letras",ly_src_d:"Se guardan en tu PC para no descargarlas otra vez.",ly_src:"Fuente",ly_saved:"Letras guardadas",ly_cur:"Canción actual",
ly_clear:"Borrar letras guardadas",ly_clear_q:"¿Borrar las letras guardadas? Se volverán a descargar cuando suenen.",
ly_dc_t:"Vista en Discord",ly_dc_on:"Así ven tus amigos tu presence con la letra.",ly_dc_off:"«Letra en la presence de Discord» está apagado: así se vería al activarlo.",ly_dc_none:"Cuando suene música verás aquí cómo queda en Discord.",
rk_pos_t:"Tu puesto · semana",rk_new:"Nuevo",rk_first:"¡Vas primero!",rk_gap:"A {n} del puesto {p}",rk_pos_none:"Suma minutos para entrar al ranking",gh_short:"min globales",rk_t:"Top Minutos",rk_desc:"Compite por minutos con otros usuarios. Como anónimo solo se ven tus minutos y tu racha; tu nombre y tu foto salen si inicias sesión.",rk_login:"Iniciar sesión con Discord",rk_anon:"Entrar como anónimo",rk_view:"Ver ranking",rk_open:"Ver ranking",rk_in_named:"Estás en el ranking como {n}.",rk_in_anon:"Estás en el ranking como anónimo.",rk_wait:"Termina el inicio de sesión en tu navegador y vuelve aquí.",rk_code_t:"Tu código de verificación",rk_code_d:"Escríbelo en la página de Discord cuando te lo pida. Esta ventana no se cierra sola.",rk_joined:"Ya estás en el Top Minutos",rk_err:"No se pudo completar. Inténtalo de nuevo.",rk_dev:"Solo funciona en la app instalada.",rk_sub:"Minutos mostrando presence en Discord · {p} personas en el ranking",rk_off:"No se pudo cargar el ranking. Revisa tu conexión.",rk_none:"Todavía no hay nadie en el ranking.",rk_free:"Puesto libre",rk_anon_name:"Anónimo",rk_you:"Tú",rk_as:"Conectado con Discord como {n}",rk_as_anon:"Apareces como anónimo",rk_as_anon_n:"Vas #{r} como anónimo",rk_show:"Mostrar mi nombre",rk_stay:"Seguir anónimo",rk_paused:"No apareces porque tienes apagado el contador de minutos.",rk_tell_t:"Ya estás en el Top Minutos",rk_tell_d:"Entraste como «Anónimo»: los demás solo ven tus minutos y tu racha. Inicia sesión con Discord si quieres salir con tu nombre y tu foto.",rk_tell_off:"Para no aparecer, apaga el contador en Avanzado → Privacidad.",pv_s_top_d:"Entras como «Anónimo»: los demás solo ven tus minutos y tu racha. Para no aparecer, apaga el contador en Avanzado → Privacidad.",rk_hide:"Aparecer como anónimo",rk_leave:"Salir del ranking",rk_leave_q:"Dejarás de aparecer en el ranking. Tus minutos y tu racha se conservan por si vuelves. ¿Continuar?",rk_left:"Saliste del ranking",rk_not_in:"Únete para aparecer en el ranking.",gh_mine:"Tú aportaste: {n} min ({p} %)",sod_t:"Canción del día",sod_none:"Todavía no escuchaste nada hoy.",sod_play:"reproducción",sod_plays:"reproducciones",ev_ms:"Hito: {h} horas en {g}",ev_sess:"Jugaste {d} a {g}",ev_ms_set:"Avisar al llegar a 10, 50 y 100 horas de un juego",ev_sess_set:"Resumen al cerrar un juego",upd_checking:"Verificando si hay actualizaciones...",upd_cur_v:"Versión actual",pv_wt:"Tu privacidad",pv_wd:"Para mostrar tu actividad, FreePresence lee esto solo en tu PC:",pv_s_games:"Juegos abiertos",pv_s_games_d:"Nombre de los procesos con ventana, para saber a qué juegas.",pv_s_hours:"Juegos y horas de Steam y Epic",pv_s_hours_d:"De Steam, tus horas, leídas de sus archivos locales. De Epic, solo el nombre de tus juegos instalados. Sin cuenta ni contraseña.",pv_s_music:"Música de Windows",pv_s_music_d:"Canción, artista y portada que ya muestra Windows. Para letras y portadas, el título y el artista se buscan en LRCLIB, iTunes y Deezer.",pv_s_dc:"Discord",pv_s_dc_d:"Se conecta a Discord en tu PC solo para enviar tu estado.",pv_tag1:"Casi todo se queda en tu PC",pv_tag2:"Sale un contador anónimo y la búsqueda de letras y portadas",pv_policy:"Ver política completa",pv_ok:"Entendido",pv_t2:"Privacidad",pv_d2:"Lo que FreePresence lee. Todo se queda en tu PC.",pv_s_steam:"Horas de Steam (localconfig.vdf)",pv_s_epic:"Juegos instalados de Epic (solo nombres)",pv_on:"Activo",pv_off:"No conectado",pv_local:"Local",pv_cnt_d:"El contador solo envía un número de minutos, sin tu nombre, juegos ni canciones. Si lo apagas, dejas de aparecer en el Top Minutos.",pv_folder:"Abrir carpeta de datos",pv_wipe:"Borrar mis datos",pv_wipe_q:"Se borrarán tu historial de juegos, música y letras, tus ajustes y tus minutos guardados en el servidor. No se puede deshacer. ¿Continuar?",pv_wipe_ok:"Datos borrados",
wl_morning:"¡Buenos días",wl_afternoon:"¡Buenas tardes",wl_evening:"¡Buenas noches",wl_boot:"FreePresence se abrió con Windows.",wl_start:"Bienvenido a FreePresence.",wl_on:"Tu Presence ya se está mostrando en Discord.",wl_ready:"Está listo: cuando haya algo que mostrar, saldrá en Discord.",wl_discord:"Discord",wl_music:"Música",wl_game:"Juego",wl_claude:"Claude",wl_conn:"Conectado",wl_noconn:"Sin conexión",wl_claude_idle:"Sin abrir",wl_go:"Empezar",tips_set:"Consejos de vez en cuando",tip_t:"Consejo",tip_go:"Ver cómo",tip_own_app:"Puedes cambiar la foto y el nombre de tu Presence con tu propia app de Discord (Avanzado → ID de Discord).",tip_move:"Mantén presionado cualquier cuadro para ordenarlo u ocultarlo.",tip_bgall:"El fondo animado de tu Racha se puede aplicar a toda la app con el interruptor de su tarjeta.",tip_lyrics_dc:"La línea de la canción que suena puede salir en tu presence: actívalo en Letras.",tip_share:"Puedes compartir un resumen de tus horas, juegos y artistas como imagen (Avanzado → Estadísticas).",tip_eyes:"En «Conexiones» puedes ocultar el juego, la música o Claude con el ojo.",tip_steam:"Conecta las horas de Steam para ver el tiempo total de tus juegos (Juegos → Historial).",tip_own_text:"Cuando no hay juego ni música, tu perfil puede mostrar tu propio texto (Personalizar).",tip_theme:"En ⚙ puedes cambiar el tema, el tamaño de la app y el idioma.",
ly_dc_listen:"Escuchando {p}",ly_dc_song:"Tu canción",ly_dc_line:"la línea que suena",ly_dc_artist:"Artista",
};
const en={
tab_lyrics:"Lyrics",ly_now:"Now playing",
ly_st_synced:"Synced",ly_st_plain:"Unsynced",ly_st_none:"No lyrics",ly_st_loading:"Searching…",ly_st_error:"Offline",ly_st_plain_hidden:"Unsynced only",
ly_body_none:"LRCLIB has no lyrics for this song",ly_body_loading:"Looking for the lyrics…",ly_body_error:"Couldn't reach LRCLIB. I'll try again in a minute.",ly_body_plain_hidden:"Only unsynced lyrics exist («Synced lyrics only» is on).",
ly_plain_note:"These lyrics have no timing: showing them in full.",
ly_idle_t:"Nothing playing",ly_idle_d:"Play music on Spotify, Apple Music… and the lyrics will follow the song here.",
ly_game_t:"You're playing",ly_game_d:"Lyrics only show when you're listening to music with no game open ({game}).",
ly_off_t:"Lyrics are off",ly_off_d:"Turn them on in «Lyrics settings».",
ly_set_t:"Lyrics settings",ly_set_d:"Lyrics come from LRCLIB: free, no account, and synced to the song.",
ly_show:"Show lyrics",ly_dc:"Lyrics in the Discord presence",ly_dc_hint:"The current line shows in your activity (music only, no game or Claude). It's only sent when the line changes and at most every 5 s, to respect Discord's limit.",
ly_synced:"Synced lyrics only",ly_big:"Big lyrics (cinema mode)",
ly_src_t:"Lyrics source",ly_src_d:"Saved on your PC so they aren't downloaded again.",ly_src:"Source",ly_saved:"Saved lyrics",ly_cur:"Current song",
ly_clear:"Delete saved lyrics",ly_clear_q:"Delete the saved lyrics? They'll be downloaded again when they play.",
rk_pos_t:"Your rank · week",rk_new:"New",rk_first:"You're in the lead!",rk_gap:"{n} from #{p}",rk_pos_none:"Earn minutes to enter the ranking",gh_short:"global min",rk_t:"Top Minutes",rk_desc:"Compete by minutes with other users. While anonymous, only your minutes and streak are shown; your name and photo appear if you sign in.",rk_login:"Sign in with Discord",rk_anon:"Join anonymously",rk_view:"View ranking",rk_open:"View ranking",rk_in_named:"You are in the ranking as {n}.",rk_in_anon:"You are in the ranking anonymously.",rk_wait:"Finish signing in in your browser and come back here.",rk_code_t:"Your verification code",rk_code_d:"Type it on the Discord page when it asks. This window does not close by itself.",rk_joined:"You are in the Top Minutes",rk_err:"Couldn't complete it. Try again.",rk_dev:"Only works in the installed app.",rk_sub:"Minutes showing presence on Discord · {p} people in the ranking",rk_off:"Couldn't load the ranking. Check your connection.",rk_none:"Nobody is in the ranking yet.",rk_free:"Open spot",rk_anon_name:"Anonymous",rk_you:"You",rk_as:"Signed in with Discord as {n}",rk_as_anon:"You appear as anonymous",rk_as_anon_n:"You are #{r} as anonymous",rk_show:"Show my name",rk_stay:"Stay anonymous",rk_paused:"You don't appear because your minutes counter is off.",rk_tell_t:"You are now in the Top Minutes",rk_tell_d:"You joined as “Anonymous”: others only see your minutes and streak. Sign in with Discord if you want to show your name and photo.",rk_tell_off:"To stop appearing, turn off the counter in Advanced → Privacy.",pv_s_top_d:"You join as “Anonymous”: others only see your minutes and streak. To stop appearing, turn off the counter in Advanced → Privacy.",rk_hide:"Appear as anonymous",rk_leave:"Leave the ranking",rk_leave_q:"You will stop appearing in the ranking. Your minutes and streak are kept in case you come back. Continue?",rk_left:"You left the ranking",rk_not_in:"Join to appear in the ranking.",gh_mine:"You added: {n} min ({p} %)",sod_t:"Song of the day",sod_none:"You haven't listened to anything today yet.",sod_play:"play",sod_plays:"plays",ev_ms:"Milestone: {h} hours in {g}",ev_sess:"You played {g} for {d}",ev_ms_set:"Notify at 10, 50 and 100 hours of a game",ev_sess_set:"Summary when a game closes",upd_checking:"Checking for updates...",upd_cur_v:"Current version",ly_dc_t:"Discord view",ly_dc_on:"This is how your friends see your presence with lyrics.",ly_dc_off:"«Lyrics in the Discord presence» is off: this is how it would look.",ly_dc_none:"When music plays you'll see here how it looks on Discord.",
pv_wt:"Your privacy",pv_wd:"To show your activity, FreePresence reads this only on your PC:",pv_s_games:"Open games",pv_s_games_d:"Names of processes with a window, to know what you play.",pv_s_hours:"Steam and Epic games and hours",pv_s_hours_d:"From Steam, your hours, read from its local files. From Epic, only the names of your installed games. No account or password.",pv_s_music:"Windows music",pv_s_music_d:"Song, artist and cover that Windows already shows. For lyrics and covers, the title and artist are looked up on LRCLIB, iTunes and Deezer.",pv_s_dc:"Discord",pv_s_dc_d:"Connects to Discord on your PC only to send your status.",pv_tag1:"Almost everything stays on your PC",pv_tag2:"An anonymous counter and lyric/cover lookups leave",pv_policy:"View full policy",pv_ok:"Got it",pv_t2:"Privacy",pv_d2:"What FreePresence reads. Everything stays on your PC.",pv_s_steam:"Steam hours (localconfig.vdf)",pv_s_epic:"Epic Games installed games (names only)",pv_on:"Active",pv_off:"Not connected",pv_local:"Local",pv_cnt_d:"The counter only sends a number of minutes, without your name, games or songs. If you turn it off, you stop appearing in the Top Minutes.",pv_folder:"Open data folder",pv_wipe:"Delete my data",pv_wipe_q:"This deletes your game, music and lyrics history, your settings and your minutes stored on the server. It cannot be undone. Continue?",pv_wipe_ok:"Data deleted",
wl_morning:"Good morning",wl_afternoon:"Good afternoon",wl_evening:"Good evening",wl_boot:"FreePresence started with Windows.",wl_start:"Welcome to FreePresence.",wl_on:"Your Presence is already showing on Discord.",wl_ready:"It's ready: when there's something to show, it will appear on Discord.",wl_discord:"Discord",wl_music:"Music",wl_game:"Game",wl_claude:"Claude",wl_conn:"Connected",wl_noconn:"Not connected",wl_claude_idle:"Not open",wl_go:"Let's go",tips_set:"Tips from time to time",tip_t:"Tip",tip_go:"Show me",tip_own_app:"You can change your Presence's picture and name with your own Discord app (Advanced → Discord ID).",tip_move:"Press and hold any card to reorder or hide it.",tip_bgall:"Your Streak's animated background can cover the whole app with the switch on its card.",tip_lyrics_dc:"The current song line can show in your presence: turn it on in Lyrics.",tip_share:"You can share a summary of your hours, games and artists as an image (Advanced → Statistics).",tip_eyes:"In «Connections» you can hide the game, the music or Claude with the eye.",tip_steam:"Connect your Steam hours to see the total time of your games (Games → History).",tip_own_text:"When there's no game or music, your profile can show your own text (Customize).",tip_theme:"In ⚙ you can change the theme, the app size and the language.",
ly_dc_listen:"Listening to {p}",ly_dc_song:"Your song",ly_dc_line:"the current line",ly_dc_artist:"Artist",
};
Object.assign(es,{ntf_title:"Notificaciones",ntf_all:"Leer todo",ntf_empty:"Sin notificaciones por ahora.",ntf_now:"ahora",ntf_ago_m:"hace {n} min",ntf_ago_h:"hace {n} h",ntf_ago_d:"hace {n} d",
ntf_streak:"Tu racha subió a {n} días",ntf_streak1:"Empezaste una racha",ntf_streak_d:"Sigue así para desbloquear más llamas.",ntf_update:"Hay una actualización: v{v}",ntf_update_d:"Toca para ver las novedades.",ntf_updated:"FreePresence se actualizó a la v{v}",ntf_updated_d:"Toca para ver las novedades.",
ntf_rank:"{n} te pasó en el Top Minutos",ntf_rank_anon:"Alguien anónimo",ntf_rank_d:"Ahora estás en el puesto #{p} de la semana.",ntf_min:"Llegaste a {n} minutos",ntf_min_d:"Minutos con tu presence en Discord.",ntf_game:"Más de {n} h en {g}",ntf_game_d:"Con tu presence activo. ¡Toma un descanso!",
au_set:"Actualizar automáticamente",au_set_d:"Instala la versión nueva al abrir la app."});
Object.assign(en,{ntf_title:"Notifications",ntf_all:"Mark all read",ntf_empty:"No notifications yet.",ntf_now:"now",ntf_ago_m:"{n} min ago",ntf_ago_h:"{n} h ago",ntf_ago_d:"{n} d ago",
ntf_streak:"Your streak reached {n} days",ntf_streak1:"You started a streak",ntf_streak_d:"Keep it up to unlock more flames.",ntf_update:"Update available: v{v}",ntf_update_d:"Click to see what's new.",ntf_updated:"FreePresence updated to v{v}",ntf_updated_d:"Click to see what's new.",
ntf_rank:"{n} passed you in the Top Minutes",ntf_rank_anon:"Someone anonymous",ntf_rank_d:"You're now #{p} this week.",ntf_min:"You reached {n} minutes",ntf_min_d:"Minutes with your presence on Discord.",ntf_game:"Over {n} h in {g}",ntf_game_d:"With your presence on. Take a break!",
au_set:"Update automatically",au_set_d:"Installs new versions when the app starts."});
Object.assign(es,{ny_set:"Tema de Año Nuevo",ny_on:"🥂 Tema de Año Nuevo activo",ny_off:"Desactivar tema",ny_sub:"✨ Feliz {y}",ny_count:"🎆 CUENTA ATRÁS PARA",ny_happy:"🎆 ¡Feliz {y}!",ny_d:"días",ny_h:"horas",ny_m:"min",ny_s:"seg",ny_note:"A las 00:00 tu presence\ncelebrará el Año Nuevo 🥂"});
Object.assign(en,{ny_set:"New Year theme",ny_on:"🥂 New Year theme on",ny_off:"Turn off theme",ny_sub:"✨ Happy {y}",ny_count:"🎆 COUNTDOWN TO",ny_happy:"🎆 Happy {y}!",ny_d:"days",ny_h:"hours",ny_m:"min",ny_s:"sec",ny_note:"At 00:00 your presence\nwill celebrate the New Year 🥂"});
Object.assign(I18N.es,es);Object.assign(I18N.en,en);
})();
Object.assign(I18N.es,{news_t:"Novedades",news_d:"Todo lo que ha cambiado en FreePresence.",news_check:"Buscar actualizaciones",news_inst:"Instalada",nw_new:"Nuevo",nw_imp:"Mejora",nw_chg:"Cambio",nw_fix:"Arreglo",nw_sec:"Seguridad",nw_prv:"Privacidad",nw_warn:"Aviso",
rk_reset:"Reinicio en {t}",rk_reset_w:"Cada lunes a las 00:00 (hora de Perú)",rk_reset_m:"El lunes tras el último domingo del mes · el primero, 1 de febrero",
sz_t:"Temas por temporada",sz_all:"Cambiar de color en fechas especiales",sz_all_d:"Luego vuelve a la normalidad.",sz_newyear:"Año Nuevo",sz_newyear_d:"Del 28 de diciembre al 2 de enero",sz_valentine:"San Valentín",sz_valentine_d:"Del 10 al 14 de febrero",sz_halloween:"Halloween",sz_halloween_d:"Del 24 al 31 de octubre",sz_xmas:"Navidad",sz_xmas_d:"Del 15 al 25 de diciembre",
sz_on:"Tema de {n} activo",sz_left:"Faltan para {n}",sz_note:"Ese día tu presence dirá\n«{n}».",sz_hi_newyear:"Feliz Año",sz_hi_valentine:"Feliz San Valentín",sz_hi_halloween:"Feliz Halloween",sz_hi_xmas:"Feliz Navidad",
pp_t:"Perfil público",pp_d:"Crea una página con tu puesto y tu racha para ponerla en tu bio de Discord. Aparece el botón «Mi perfil» en tu presence.",pp_need:"Inicia sesión con Discord para crear tu perfil.",pp_copy:"Copiar enlace",pp_open:"Ver",pp_photo:"Foto de Discord",pp_rank:"Puesto y minutos",pp_streak:"Racha",pp_badges:"Insignias",pp_home:"Salir con mi nombre en la página principal",pp_note:"Nunca se ven tus juegos, tu música ni tu ID de Discord. Si lo apagas, el enlace deja de funcionar.",
pc_t:"Tus PCs",pc_login_d:"Entra con Discord en cada PC y tus datos se juntan en tu cuenta. Es opcional.",pc_sent_d:"Se envían tus minutos, tu racha y, si quieres, tus juegos con sus horas. La música no.",pc_this:"Esta PC",pc_active:"Activa ahora",pc_last:"Última vez: {t}",pc_off:"Desconectar",pc_off_q:"¿Cerrar la sesión en la PC {n}? Sus horas y minutos no se borran.",pc_all:"Todas",pc_games:"Enviar también mis juegos",pc_games_d:"Para ver las horas de tu otra PC",
gfn_t:"Detectar juegos de GeForce NOW",gfn_d:"Lee el nombre del juego en el título de la ventana (app o navegador).",gfn_line:"Mostrar «en GeForce NOW»",gfn_line_d:"Añade esa línea en tu presence.",
wk_set:"Resumen semanal",wk_set_d:"Un aviso cada lunes",wk_t:"Tu semana",wk_range:"Del {a} al {b}",wk_time:"Tiempo con tu presence",wk_more:"{t} más que la semana anterior",wk_less:"{t} menos que la semana anterior",wk_days:"L,M,X,J,V,S,D",wk_game:"Juego top",wk_gap:"A {n} del primero",wk_streak:"Racha",wk_streak_d:"días seguidos",wk_share:"Compartir",sh_ready:"Escudo listo",sh_ready_d:"Si un día no usas la PC, salva tu racha",sh_used:"Escudo usado el {d}",sh_used_d:"Tienes uno nuevo el lunes",sh_done:"¡Hoy ya cuenta! El escudo salvó tu racha.",sh_lost:"Fallaste 2 días y solo hay un escudo por semana.",sh_week:"Tu escudo está listo",ntf_shield:"Tu escudo salvó tu racha",ntf_shield_y:"Ayer no usaste la PC.",ntf_shield_d:"El {d} no usaste la PC.",ntf_shield_n:"Sigues con {n} días.",ntf_shield_1:"Sigues con 1 día.",ntf_week:"Tu resumen semanal está listo",ntf_week_r:"{t} y puesto #{p}. Toca para verlo",ntf_week_d:"{t} con tu presence. Toca para verlo"});
Object.assign(I18N.en,{news_t:"What's new",news_d:"Everything that changed in FreePresence.",news_check:"Check for updates",news_inst:"Installed",nw_new:"New",nw_imp:"Improved",nw_chg:"Change",nw_fix:"Fix",nw_sec:"Security",nw_prv:"Privacy",nw_warn:"Notice",
rk_reset:"Resets in {t}",rk_reset_w:"Every Monday at 00:00 (Peru time)",rk_reset_m:"The Monday after the month's last Sunday · first one, February 1",
sz_t:"Seasonal themes",sz_all:"Change colors on special dates",sz_all_d:"Then it goes back to normal.",sz_newyear:"New Year",sz_newyear_d:"December 28 to January 2",sz_valentine:"Valentine's Day",sz_valentine_d:"February 10 to 14",sz_halloween:"Halloween",sz_halloween_d:"October 24 to 31",sz_xmas:"Christmas",sz_xmas_d:"December 15 to 25",
sz_on:"{n} theme on",sz_left:"Countdown to {n}",sz_note:"That day your presence will say\n\"{n}\".",sz_hi_newyear:"Happy New Year",sz_hi_valentine:"Happy Valentine's Day",sz_hi_halloween:"Happy Halloween",sz_hi_xmas:"Merry Christmas",
pp_t:"Public profile",pp_d:"Creates a page with your rank and streak for your Discord bio. A \"My profile\" button shows on your presence.",pp_need:"Sign in with Discord to create your profile.",pp_copy:"Copy link",pp_open:"View",pp_photo:"Discord photo",pp_rank:"Rank and minutes",pp_streak:"Streak",pp_badges:"Badges",pp_home:"Show my name on the home page",pp_note:"Your games, music and Discord ID are never shown. Turn it off and the link stops working.",
pc_t:"Your PCs",pc_login_d:"Sign in with Discord on each PC and your data comes together in your account. Optional.",pc_sent_d:"Your minutes, streak and, if you want, your games with their hours are sent. Music isn't.",pc_this:"This PC",pc_active:"Active now",pc_last:"Last seen: {t}",pc_off:"Disconnect",pc_off_q:"Sign out of PC {n}? Its hours and minutes are not deleted.",pc_all:"All",pc_games:"Send my games too",pc_games_d:"To see the hours from your other PC",
gfn_t:"Detect GeForce NOW games",gfn_d:"Reads the game name from the window title (app or browser).",gfn_line:"Show \"on GeForce NOW\"",gfn_line_d:"Adds that line to your presence.",
wk_set:"Weekly summary",wk_set_d:"A notice every Monday",wk_t:"Your week",wk_range:"{a} to {b}",wk_time:"Time with your presence",wk_more:"{t} more than the week before",wk_less:"{t} less than the week before",wk_days:"M,T,W,T,F,S,S",wk_game:"Top game",wk_gap:"{n} behind first",wk_streak:"Streak",wk_streak_d:"days in a row",wk_share:"Share",sh_ready:"Shield ready",sh_ready_d:"If you skip a day on your PC, it saves your streak",sh_used:"Shield used on {d}",sh_used_d:"You get a new one on Monday",sh_done:"Today counts! The shield saved your streak.",sh_lost:"You missed 2 days and there is only one shield per week.",sh_week:"Your shield is ready",ntf_shield:"Your shield saved your streak",ntf_shield_y:"You didn't use your PC yesterday.",ntf_shield_d:"You didn't use your PC on {d}.",ntf_shield_n:"You're still at {n} days.",ntf_shield_1:"You're still at 1 day.",ntf_week:"Your weekly summary is ready",ntf_week_r:"{t} and rank #{p}. Click to view",ntf_week_d:"{t} with your presence. Click to view"});

Object.assign(I18N.es,{"bd_t": "Tus insignias", "bd_d": "Lo que ganas se queda para siempre. Marca hasta 6 para tu perfil.", "bd_count": "{n} de {m}", "bd_next": "{a} de {b} {u} para el siguiente", "bd_max": "Nivel máximo", "bd_all": "Ver las {n}", "bd_less": "Ver menos", "bd_full": "Puedes mostrar hasta 6", "bd_show": "Mostrar en mi perfil", "bd_u_streak": "días", "bd_u_minutes": "min", "bd_u_days": "días", "bd_u_podium": "semanas", "bd_u_champ": "semanas", "bd_u_gamer": "h", "bd_u_loyal": "h", "bd_u_explorer": "juegos", "bd_u_music": "canciones", "bd_u_artists": "artistas", "bd_d_first": "Activa tu presence por primera vez", "bd_d_founder": "Usas FreePresence desde 2026", "bd_d_ny2027": "Activo el 1 de enero de 2027", "bd_d_night": "Juega entre las 3 y las 5 a. m.", "bd_d_duo": "Juego y música a la vez", "bd_d_pcs": "Conecta 2 PCs a tu cuenta", "ntf_badge": "Nueva insignia: {n}", "ntf_badge_d": "Toca para ver tus insignias", "ach_snd": "Sonido de logros", "ach_off": "Sin sonido", "pp_app": "Insignias de juegos y música", "pp_app_d": "Envía solo números (horas, cuántos juegos y canciones). Nunca los nombres."});
Object.assign(I18N.en,{"bd_t": "Your badges", "bd_d": "What you earn stays forever. Pick up to 6 for your profile.", "bd_count": "{n} of {m}", "bd_next": "{a} of {b} {u} to the next one", "bd_max": "Top level", "bd_all": "See all {n}", "bd_less": "See less", "bd_full": "You can show up to 6", "bd_show": "Show on my profile", "bd_u_streak": "days", "bd_u_minutes": "min", "bd_u_days": "days", "bd_u_podium": "weeks", "bd_u_champ": "weeks", "bd_u_gamer": "h", "bd_u_loyal": "h", "bd_u_explorer": "games", "bd_u_music": "songs", "bd_u_artists": "artists", "bd_d_first": "Turn on your presence for the first time", "bd_d_founder": "Using FreePresence since 2026", "bd_d_ny2027": "Active on January 1, 2027", "bd_d_night": "Play between 3 and 5 a.m.", "bd_d_duo": "Game and music at once", "bd_d_pcs": "Connect 2 PCs to your account", "ntf_badge": "New badge: {n}", "ntf_badge_d": "Tap to see your badges", "ach_snd": "Achievement sound", "ach_off": "No sound", "pp_app": "Game and music badges", "pp_app_d": "Sends numbers only (hours, how many games and songs). Never names."});
Object.assign(I18N.es,{"bd_open": "Ver mis avances", "bd_left": "Faltan {n} {u}", "bd_won": "Ganada", "bd_pending": "Por ganar", "bd_forever": "Se quedan para siempre.", "bd_levels": "Con niveles", "bd_special": "Especiales, se ganan una vez", "bd_games": "Insignias de juegos", "bd_games_hint": "Para mostrarlas en tu perfil, activa «Insignias por juego» en Avanzado.", "bd_chosen": "Elegidas: {n} de 6", "bd_artists": "Insignias de artistas", "bd_artists_hint": "Para que otros las vean en tu perfil, activa «Insignias por artista» en Avanzado.", "pp_artists": "Insignias por artista", "pp_artists_d": "Muestra en tu perfil los nombres de los artistas que más escuchas y sus horas.", "pp_games": "Insignias por juego", "pp_games_d": "Muestra en tu perfil los nombres de tus juegos más jugados y sus horas."});
Object.assign(I18N.en,{"bd_open": "See my progress", "bd_left": "{n} {u} to go", "bd_won": "Earned", "bd_pending": "Not yet", "bd_forever": "They stay forever.", "bd_levels": "With levels", "bd_special": "Special, earned once", "bd_games": "Game badges", "bd_games_hint": "To show them on your profile, turn on \"Per-game badges\" in Advanced.", "bd_chosen": "Chosen: {n} of 6", "bd_artists": "Artist badges", "bd_artists_hint": "To let others see them on your profile, turn on \"Per-artist badges\" in Advanced.", "pp_artists": "Per-artist badges", "pp_artists_d": "Shows the names of the artists you listen to most and their hours on your profile.", "pp_games": "Per-game badges", "pp_games_d": "Shows the names of your most played games and their hours on your profile."});
Object.assign(I18N.es,{"fr_t": "Amigos jugando ahora", "fr_add": "+ Añadir", "fr_all": "Ver todos ({n})", "fr_active": "{n} activos", "fr_login_d": "Mira a qué juegan y qué escuchan tus amigos. Es opcional y está apagado.", "fr_empty": "Aún no tienes amigos aquí. Envía tu enlace por Discord y aparecerán cuando acepten.", "fr_copy": "Copiar mi enlace", "fr_have": "Tengo un código", "fr_none_on": "Nadie conectado ahora.", "fr_playing": "Jugando {g}", "fr_listening": "Escuchando {s}", "fr_idle": "Conectado", "fr_offline": "Desconectado", "fr_profile": "Ver perfil", "fr_noprofile": "Sin perfil", "fr_msg": "Mensaje", "fr_mute": "Silenciar", "fr_unmute": "Activar avisos", "fr_del": "Eliminar", "fr_block": "Bloquear", "fr_block_q": "¿Bloquear a {n}? No podrá volver a enviarte solicitudes.", "fr_del_q": "¿Eliminar a {n} de tus amigos?", "fr_dlg_t": "Añadir amigos", "fr_dlg_d": "Se verán cuando los dos acepten.", "fr_code": "Tu código", "fr_link": "Copiar enlace", "fr_newcode": "Cambiar código", "fr_their": "Código o enlace de tu amigo", "fr_send": "Enviar", "fr_req": "Solicitudes", "fr_wants": "Quiere ser tu amigo", "fr_waiting": "Aún no ha respondido", "fr_accept": "Aceptar", "fr_reject": "Rechazar", "fr_cancel": "Cancelar", "fr_mine": "Tus amigos", "fr_see_t": "Lo que ven tus amigos", "fr_see_d": "Viene apagado. Solo lo ven los amigos que aceptaste.", "fr_share": "Compartir con mis amigos", "fr_sg": "A qué juego", "fr_sm": "Qué escucho", "fr_st": "Cuánto tiempo llevo", "fr_note": "Lo que ocultes en «Conexiones» tampoco lo ven. Nunca se muestra tu ID de Discord. Solo se guarda lo que haces ahora, sin historial.", "fr_e_nocode": "Ese código no existe.", "fr_e_self": "Es tu propio código.", "fr_e_already": "Ya son amigos.", "fr_e_full": "Llegaste al máximo de amigos.", "fr_sent": "Solicitud enviada", "chat_note": "Chat temporal: se borra cuando uno de los dos cierra la app.", "chat_seen": "Visto", "chat_off": "Está desconectado.", "chat_slow": "Espera un momento.", "chat_new": "Mensaje de {n}", "chat_q0": "🎮 ¿Jugamos?", "chat_q1": "👋 ¡Hola!", "chat_q2": "🎵 ¡Temazo!", "chat_q3": "⏳ Dame 5 min", "chat_q4": "👍 ¡Dale!", "chat_q5": "😴 Otro día", "pf_now": "Ahora", "pf_top": "Top Minutos", "pf_week": "Semana", "pf_month": "Mes", "pf_total": "Total", "pf_badges": "Insignias", "pf_most": "Más jugados", "pf_rank": "Puesto {n} de la semana", "pf_streak": "Racha de presencia", "pf_days": "{n} días", "pf_gone": "Este perfil no está disponible.", "iv_t": "Invita a un amigo", "iv_d": "Si entra con tu enlace, los dos ganan «Embajador».", "iv_copy": "Copiar enlace", "iv_see": "Ver", "iv_none": "Aún no ha entrado nadie con tu enlace.", "iv_n": "{n} entraron con tu enlace", "iv_in_t": "Entraron con tu enlace", "iv_w_t": "¿Te invitó alguien?", "iv_w_d": "Escribe su código y los dos ganan la insignia «Embajador».", "iv_w_ph": "Código de invitación", "iv_w_note": "Quien te invitó verá tu nombre de Discord.", "iv_later": "Ahora no", "iv_ok": "¡Ganaste «Embajador»!", "iv_e_nocode": "Ese código no existe. Revísalo con tu amigo.", "iv_e_self": "Es tu propio código.", "iv_e_used": "Esta cuenta de Discord ya usó una invitación.", "iv_e_old": "Solo vale para cuentas nuevas en FreePresence.", "iv_e_empty": "Escribe el código de tu amigo."});
Object.assign(I18N.en,{"fr_t": "Friends playing now", "fr_add": "+ Add", "fr_all": "See all ({n})", "fr_active": "{n} active", "fr_login_d": "See what your friends are playing and listening to. It's optional and off.", "fr_empty": "No friends here yet. Send your link on Discord and they'll show up once they accept.", "fr_copy": "Copy my link", "fr_have": "I have a code", "fr_none_on": "Nobody online right now.", "fr_playing": "Playing {g}", "fr_listening": "Listening to {s}", "fr_idle": "Online", "fr_offline": "Offline", "fr_profile": "View profile", "fr_noprofile": "No profile", "fr_msg": "Message", "fr_mute": "Mute", "fr_unmute": "Unmute", "fr_del": "Remove", "fr_block": "Block", "fr_block_q": "Block {n}? They won't be able to send you requests again.", "fr_del_q": "Remove {n} from your friends?", "fr_dlg_t": "Add friends", "fr_dlg_d": "You'll see each other once you both accept.", "fr_code": "Your code", "fr_link": "Copy link", "fr_newcode": "Change code", "fr_their": "Your friend's code or link", "fr_send": "Send", "fr_req": "Requests", "fr_wants": "Wants to be your friend", "fr_waiting": "Hasn't answered yet", "fr_accept": "Accept", "fr_reject": "Decline", "fr_cancel": "Cancel", "fr_mine": "Your friends", "fr_see_t": "What your friends see", "fr_see_d": "Off by default. Only friends you accepted can see it.", "fr_share": "Share with my friends", "fr_sg": "What I play", "fr_sm": "What I listen to", "fr_st": "How long I've been at it", "fr_note": "What you hide in \"Connections\" is hidden from them too. Your Discord ID is never shown. Only what you're doing now is kept, no history.", "fr_e_nocode": "That code doesn't exist.", "fr_e_self": "That's your own code.", "fr_e_already": "You're already friends.", "fr_e_full": "You reached the friend limit.", "fr_sent": "Request sent", "chat_note": "Temporary chat: it's deleted when either of you closes the app.", "chat_seen": "Seen", "chat_off": "They're offline.", "chat_slow": "Wait a moment.", "chat_new": "Message from {n}", "chat_q0": "🎮 Wanna play?", "chat_q1": "👋 Hi!", "chat_q2": "🎵 What a song!", "chat_q3": "⏳ Give me 5 min", "chat_q4": "👍 Let's go!", "chat_q5": "😴 Another day", "pf_now": "Now", "pf_top": "Top Minutes", "pf_week": "Week", "pf_month": "Month", "pf_total": "Total", "pf_badges": "Badges", "pf_most": "Most played", "pf_rank": "#{n} this week", "pf_streak": "Presence streak", "pf_days": "{n} days", "pf_gone": "This profile is not available.", "iv_t": "Invite a friend", "iv_d": "If they join with your link, you both earn \"Ambassador\".", "iv_copy": "Copy link", "iv_see": "View", "iv_none": "Nobody has joined with your link yet.", "iv_n": "{n} joined with your link", "iv_in_t": "Joined with your link", "iv_w_t": "Did someone invite you?", "iv_w_d": "Type their code and you both earn the \"Ambassador\" badge.", "iv_w_ph": "Invite code", "iv_w_note": "Whoever invited you will see your Discord name.", "iv_later": "Not now", "iv_ok": "You earned \"Ambassador\"!", "iv_e_nocode": "That code doesn't exist. Check it with your friend.", "iv_e_self": "That's your own code.", "iv_e_used": "This Discord account already used an invite.", "iv_e_old": "Only for new FreePresence accounts.", "iv_e_empty": "Type your friend's code."});
/* 2.0.10 */
Object.assign(I18N.es,{"chat_play": "🎮 ¿{g}?", "soc_t": "Amigos y perfil", "soc_share_d": "Si lo apagas, te ven desconectado", "soc_notif": "Notificaciones de mensajes", "soc_notif_d": "Aviso cuando un amigo te escribe", "soc_login": "Inicia sesión con Discord para elegir qué compartes.", "fr_see_set": "Lo que ven tus amigos se elige en Ajustes → Amigos y perfil.", "fr_ask": "Tus amigos te ven desconectado. ¿Quieres compartir lo que juegas y escuchas?", "fr_ask_yes": "Compartir", "fr_ask_no": "Ahora no", "pf_mine": "Mi perfil", "pf_me": "Tú", "pf_listen": "Escuchando ahora", "pf_dayw": "días", "pf_mins": "minutos en total", "pf_edit": "Personalizar", "pf_won": "Ganada el {d}", "pf_see": "Así te ven los demás", "pf_theme": "Tema: fondo, llama y marco", "pf_frame": "Marco en la foto", "pf_frame_d": "Cambia solo, según el tema que elijas", "pf_pick": "Insignias que se muestran", "pf_save": "Guardar", "pf_cancel": "Cancelar", "pf_inuse": "En uso", "pf_use": "Usar", "pf_day": "Día {n}", "th_classic": "Clásico", "th_amber": "Ámbar", "th_blue": "Azul", "th_green": "Verde", "th_purple": "Morado", "th_pink": "Rosa", "th_gold": "Dorado", "th_cosmic": "Cósmico", "th_galaxy": "Galaxia", "pf_top1": "Más jugado", "ntf_chat": "{n} te escribió", "ntf_chat_d": "Abre FreePresence para contestar"});
Object.assign(I18N.en,{"chat_play": "🎮 {g}?", "soc_t": "Friends and profile", "soc_share_d": "If off, they see you offline", "soc_notif": "Message notifications", "soc_notif_d": "A notice when a friend writes to you", "soc_login": "Sign in with Discord to choose what you share.", "fr_see_set": "Choose what friends see in Settings → Friends and profile.", "fr_ask": "Your friends see you offline. Share what you play and listen to?", "fr_ask_yes": "Share", "fr_ask_no": "Not now", "pf_mine": "My profile", "pf_me": "You", "pf_listen": "Listening now", "pf_dayw": "days", "pf_mins": "minutes in total", "pf_edit": "Customize", "pf_won": "Earned on {d}", "pf_see": "This is how others see you", "pf_theme": "Theme: background, flame and frame", "pf_frame": "Photo frame", "pf_frame_d": "Changes with the theme you pick", "pf_pick": "Badges shown", "pf_save": "Save", "pf_cancel": "Cancel", "pf_inuse": "In use", "pf_use": "Use", "pf_day": "Day {n}", "th_classic": "Classic", "th_amber": "Amber", "th_blue": "Blue", "th_green": "Green", "th_purple": "Purple", "th_pink": "Pink", "th_gold": "Gold", "th_cosmic": "Cosmic", "th_galaxy": "Galaxy", "pf_top1": "Most played", "ntf_chat": "{n} wrote to you", "ntf_chat_d": "Open FreePresence to reply"});
/* Novedades: una entrada por versión (arriba la más nueva); imágenes en img/novedades/<versión>_{es,en,mini}.webp */
const NEWS=[{"version":"2.0.12","fecha":"2026-12-31","titulo":{"es":"Tus propias imágenes","en":"Your own images"},"cambios":{"es":[["nuevo","Sube hasta 3 imágenes propias para tu presence: se recortan en tu PC y se ven en tu Discord"],["nuevo","Chat libre con tus amigos: escribe lo que quieras (hasta 200 caracteres) y al llegar suena un aviso"],["nuevo","Racha con escudo: un día fallado por semana no rompe tu racha"],["nuevo","Todos entran al Top Minutos como anónimos; tu nombre solo se ve si tú lo muestras"],["cambio","El aviso de minutos sale cada 1000 en vez de cada 100"],["cambio","La imagen por defecto es el mando gris, igual en la app que en Discord"],["cambio","«Ocultar si no hay nada que mostrar» viene activado, y sin nada que mostrar tu texto propio se llama «Sin nombre»"],["cambio","Nuevo interruptor para ocultar el botón «Mi perfil» en Discord"],["privacidad","Si borras tus datos, no vuelves al Top Minutos hasta que tú lo actives"],["arreglo","La racha de «Mis avances» ya coincide con la de Inicio"],["arreglo","El interruptor del contador funciona igual en sus dos sitios"]],"en":[["nuevo","Upload up to 3 images of your own for your presence: they are cropped on your PC and show on your Discord"],["nuevo","Free chat with your friends: write anything you like (up to 200 characters) and a sound plays when one arrives"],["nuevo","Streak shield: one missed day a week no longer breaks your streak"],["nuevo","Everyone joins the Top Minutes as anonymous; your name shows only if you choose to show it"],["cambio","The minutes notice now comes every 1000 instead of every 100"],["cambio","The default image is the grey gamepad, the same in the app and on Discord"],["cambio","\"Hide when there is nothing to show\" is on by default, and with nothing to show your own text is called \"No name\""],["cambio","New switch to hide the \"My profile\" button on Discord"],["privacidad","If you delete your data, you do not return to the Top Minutes until you turn it on yourself"],["arreglo","The streak in \"My progress\" now matches the one on Home"],["arreglo","The counter switch works the same in both places"]]}},{"version":"2.0.11","fecha":"2026-12-30","titulo":{"es":"Tu perfil cobra vida","en":"Your profile comes alive"},"cambios":{"es":[["nuevo","Tu perfil cobra vida: entra en cascada, los números suben, la llama se mueve y las insignias brillan"],["nuevo","Insignias por juego y por artista en tu perfil: tú eliges cuáles se ven"],["nuevo","La canción que escuchas sale en tu perfil con su portada"],["cambio","Las ventanas se cierran con animación y las pestañas cambian deslizando, sin parpadeo"],["cambio","Ranking, amigos y perfil cargan con esqueleto y aparecen suavemente"],["cambio","Botones, interruptores, avisos y cuadros se mueven con más suavidad"],["arreglo","Personalizar tu perfil vuelve a responder: insignias, marco y fondo"],["arreglo","Los menús de las insignias ya no se quedan abiertos uno encima de otro"],["arreglo","Las fotos de juegos y artistas se ven en tu perfil web"]],"en":[["nuevo","Your profile comes alive: it cascades in, numbers count up, the flame moves and badges shine"],["nuevo","Game and artist badges on your profile: you pick which ones show"],["nuevo","The song you are playing shows on your profile with its cover"],["cambio","Windows close with an animation and tabs slide, with no flicker"],["cambio","Ranking, friends and profile load with a skeleton and fade in"],["cambio","Buttons, switches, notices and cards move more smoothly"],["arreglo","Customizing your profile works again: badges, frame and background"],["arreglo","Badge menus no longer stay open on top of each other"],["arreglo","Game and artist pictures show on your web profile"]]}},{"version":"2.0.10","fecha":"2026-12-29","titulo":{"es":"Tu perfil, tu tema","en":"Your profile, your theme"},"cambios":{"es":[["nuevo","Personaliza tu perfil: el tema cambia fondo, llama y marco de la foto, y eliges tus insignias"],["nuevo","Los perfiles se ven como la tarjeta, con tu tema de fondo; al pulsar una insignia sale qué es"],["nuevo","El chat usa el fondo de tu tema y «¿Jugamos?» dice el juego de tu amigo, como «¿Roblox?»"],["nuevo","Ajustes → Amigos y perfil: eliges qué ven tus amigos y los avisos de mensajes"],["cambio","«Mensaje» va fuera, junto a los «···», y los mensajes avisan con sonido y en la campana"],["cambio","En cuentas nuevas, compartir con amigos viene activado"],["cambio","Nuevo orden de los cuadros en Inicio y Avanzado (si ya los moviste, se quedan como los dejaste)"],["cambio","Se quita el calendario de actividad"],["arreglo","Los juegos de GeForce NOW ya muestran su imagen"],["arreglo","El perfil abierto desde el Top Minutos sale encima del ranking"],["arreglo","Tus amigos ya no aparecen desconectados solos"]],"en":[["nuevo","Customize your profile: the theme changes background, flame and photo frame, and you pick your badges"],["nuevo","Profiles look like the card, with your theme as background; tap a badge to see what it is"],["nuevo","The chat uses your theme background and \"Wanna play?\" names your friend's game, like \"Roblox?\""],["nuevo","Settings → Friends and profile: choose what friends see and message notices"],["cambio","\"Message\" is now next to \"···\", and messages notify with a sound and in the bell"],["cambio","New accounts share with friends by default"],["cambio","New card order on Home and Advanced (if you already moved them, yours stays)"],["cambio","The activity calendar is gone"],["arreglo","GeForce NOW games now show their picture"],["arreglo","A profile opened from Top Minutes now sits above the ranking"],["arreglo","Friends no longer show offline on their own"]]}},{"version":"2.0.9","fecha":"2026-12-29","titulo":{"es":"Amigos e invitaciones","en":"Friends and invites"},"cambios":{"es":[["nuevo","Amigos jugando ahora en Inicio, con su perfil y un chat temporal de mensajes ya hechos"],["nuevo","Perfil dentro de la app, también al pulsar en alguien del Top Minutos"],["nuevo","«Ver mis avances»: todas tus insignias, lo que falta y la fecha de cada nivel"],["nuevo","Insignias por juego en tu perfil (se activa en Avanzado)"],["nuevo","Invita a un amigo y los dos ganan la insignia «Embajador»"],["nuevo","Al pegar tu enlace en Discord sale una tarjeta con tu perfil"],["nuevo","En la web, al pulsar una insignia sale qué es"],["cambio","«Tu presence está activo» y «Qué se muestra ahora» pasan a Avanzado"],["cambio","Cuando no hay nada activo se ve un mando gris con «?»"],["arreglo","La foto del Top en la app ya no lleva tu ID de Discord"]],"en":[["nuevo","Friends playing now on Home, with their profile and a temporary chat with ready-made messages"],["nuevo","Profiles inside the app, also when you click someone in Top Minutes"],["nuevo","\"See my progress\": all your badges, what's left and the date of each level"],["nuevo","Per-game badges on your profile (turn it on in Advanced)"],["nuevo","Invite a friend and you both earn the \"Ambassador\" badge"],["nuevo","Pasting your link on Discord shows a card with your profile"],["nuevo","On the website, clicking a badge tells you what it is"],["cambio","\"Your presence is active\" and \"What's showing now\" moved to Advanced"],["cambio","When nothing is active you see a grey controller with \"?\""],["arreglo","The Top photo in the app no longer carries your Discord ID"]]}},{"version":"2.0.8","fecha":"2026-12-28","titulo":{"es":"Insignias","en":"Badges"},"cambios":{"es":[["nuevo","16 insignias con niveles: tu progreso en Inicio y las que elijas en tu perfil"],["nuevo","Aviso en la campana al ganar cada una, con un sonido de logro que puedes cambiar"],["nuevo","Perfil público con tu llama, su fondo y tus insignias"],["arreglo","Tu foto del perfil ya no muestra tu ID de Discord en la web"]],"en":[["nuevo","16 badges with levels: your progress on Home and the ones you pick on your profile"],["nuevo","A bell notice for each one, with an achievement sound you can change"],["nuevo","Public profile with your flame, its background and your badges"],["arreglo","Your profile photo no longer exposes your Discord ID on the web"]]}},{"version":"2.0.7","fecha":"2026-12-28","titulo":{"es":"Cerrar Novedades","en":"Close What's new"},"cambios":{"es":[["arreglo","Novedades ya tiene una ✕ para cerrarla"]],"en":[["arreglo","The What's new screen now has a ✕ to close it"]]}},{"version":"2.0.6","fecha":"2026-12-28","titulo":{"es":"Tu perfil y tus PCs","en":"Your profile and your PCs"},"cambios":{"es":[["nuevo","Novedades: cada versión con su imagen; se abre sola tras actualizar"],["nuevo","Tus PCs en una cuenta: inicia sesión con Discord en cada una, mira sus horas por separado o juntas y desconecta la que quieras"],["nuevo","Perfil público con tu puesto, racha e insignias, y botón «Mi perfil» en tu presence"],["nuevo","Top 3 de la semana en la página web"],["nuevo","Resumen semanal cada lunes, con tus horas, tu juego top y tu puesto"],["nuevo","Temas de San Valentín, Halloween y Navidad"],["nuevo","Detección de juegos de GeForce NOW (Beta, apagada por defecto)"],["mejora","Top Minutos muestra cuánto falta para el reinicio y ya no frena la app"],["cambio","El botón de tu presence ahora dice «Descargar FreePresence»"]],"en":[["nuevo","What's new: every version with its picture; it opens by itself after updating"],["nuevo","Your PCs in one account: sign in with Discord on each, see their hours apart or together and disconnect any of them"],["nuevo","Public profile with your rank, streak and badges, and a \"My profile\" button on your presence"],["nuevo","Top 3 of the week on the website"],["nuevo","Weekly summary every Monday, with your hours, top game and rank"],["nuevo","Valentine's Day, Halloween and Christmas themes"],["nuevo","GeForce NOW game detection (Beta, off by default)"],["mejora","Top Minutes shows how long until the reset and no longer slows the app"],["cambio","Your presence button now says \"Get FreePresence\""]]}},{"version":"2.0.5","fecha":"2026-12-28","titulo":{"es":"Notificaciones y Año Nuevo","en":"Notifications and New Year"},"cambios":{"es":[["nuevo","Campana de notificaciones con avisos cuando sube tu racha, hay una actualización, te pasan en el Top Minutos, sumas cada 100 minutos o llevas más de 5 h en un juego"],["nuevo","La app se actualiza sola al abrirla (se puede desactivar en Ajustes)"],["nuevo","Tema de Año Nuevo del 28 de diciembre al 2 de enero, con cuenta atrás y un presence especial el 1 de enero de 00:00 a 00:59 (se puede apagar)"],["cambio","«Top Global» ahora se llama «Top Minutos»"],["cambio","El interruptor «Presencia en Discord» está dentro de «Qué se muestra ahora»"],["arreglo","Los títulos largos ya no ensanchan los cuadros"]],"en":[["nuevo","A notifications bell that tells you when your streak grows, an update is out, someone passes you in Top Minutes, you add another 100 minutes or spend over 5 h in a game"],["nuevo","The app updates itself when it starts (you can turn this off in Settings)"],["nuevo","New Year theme from December 28 to January 2, with a countdown and a special presence on January 1 from 00:00 to 00:59 (you can turn it off)"],["cambio","\"Global Top\" is now \"Top Minutes\""],["cambio","The \"Discord presence\" switch is now inside \"What's showing now\""],["arreglo","Long titles no longer stretch the cards"]]}},{"version":"2.0.4","fecha":"2026-12-25","titulo":{"es":"Código de Discord a la vista","en":"Discord code in plain sight"},"cambios":{"es":[["mejora","El código de verificación de Discord sale en su propia ventana, grande, con botón Copiar, y no se cierra solo hasta que lo cierras o termina el inicio de sesión"]],"en":[["mejora","The Discord verification code now appears in its own large window with a Copy button, and it stays open until you close it or the sign-in finishes"]]}},{"version":"2.0.3","fecha":"2026-12-25","titulo":{"es":"Mejoras de seguridad","en":"Security improvements"},"cambios":{"es":[["seguridad","Al iniciar sesión con Discord, la app muestra un código de 6 cifras que se escribe en la web; así nadie puede vincular tu cuenta con un enlace ajeno"],["seguridad","El Top Global limita instalaciones y peticiones por IP, acepta solo minutos posibles y calcula la racha en el servidor"],["privacidad","El texto explica que canción y artista se buscan en LRCLIB, iTunes y Deezer, y «Borrar mis datos» borra también tus minutos de por vida"]],"en":[["seguridad","Signing in with Discord now shows a 6-digit code you type on the web, so nobody can link your account with someone else's link"],["seguridad","The Global Top limits installs and requests per IP, accepts only possible minutes and computes the streak on the server"],["privacidad","The text explains that song and artist are looked up on LRCLIB, iTunes and Deezer, and \"Delete my data\" also deletes your lifetime minutes"]]}},{"version":"2.0.2","fecha":"2026-12-25","titulo":{"es":"Top Global","en":"Global Top"},"cambios":{"es":[["nuevo","Top Global (opcional): entra con Discord o como anónimo y compite por minutos, con ranking de semana, mes y total. Ves tu puesto con una flecha si subiste o bajaste y cuántos minutos te faltan para el siguiente. Al salir se conservan tus minutos y tu racha"],["nuevo","El cuadro de Minutos Totales Globales ahora se despliega con tus minutos, tu porcentaje del total, el total de todos y las instalaciones. Tus minutos los guarda el servidor"],["nuevo","Calendario de actividad en Avanzado"],["nuevo","Resumen de la sesión al cerrar un juego"],["nuevo","Hitos de 10, 50 y 100 horas por juego"],["nuevo","Aviso automático cuando hay una versión nueva (revisa cada 30 minutos) y pantalla de «Buscando actualizaciones» al pulsar la versión"],["nuevo","Recorrido corto de lo nuevo la primera vez que abres la app tras actualizar"],["mejora","En la vista previa los textos largos pasan a una segunda línea y en «Qué se muestra ahora» se cortan con «…»"],["cambio","Se quita «Canción del día»"],["arreglo","Los iconos de los juegos se ven en Avanzado y la ventana vuelve a tener tamaño fijo"]],"en":[["nuevo","Global Top (optional): join with Discord or anonymously and compete by minutes, with week, month and total rankings. You see your rank with an arrow if you moved up or down and how many minutes you need to pass the next one. Leaving keeps your minutes and streak"],["nuevo","The Global Total Minutes box now unfolds with your minutes, your share of the total, everyone's total and the number of installs. Your minutes are saved on the server"],["nuevo","Activity calendar in Advanced"],["nuevo","Session summary when a game closes"],["nuevo","10, 50 and 100 hour milestones per game"],["nuevo","Automatic notice when a new version is out (checked every 30 minutes) and a \"Checking for updates\" screen when you click the version"],["nuevo","A short tour of what's new the first time you open the app after updating"],["mejora","Long texts in the preview wrap to a second line and are cut with \"…\" in \"What's showing now\""],["cambio","\"Song of the day\" is removed"],["arreglo","Game icons show in Advanced and the window is fixed-size again"]]}},{"version":"2.0.1","fecha":"2026-12-24","titulo":{"es":"Tu privacidad","en":"Your privacy"},"cambios":{"es":[["nuevo","Al abrir por primera vez, la bienvenida tiene un segundo paso «Tu privacidad» que explica qué lee la app"],["nuevo","Tarjeta «Privacidad» en Avanzado: estado de cada fuente, interruptor del contador anónimo, política completa, carpeta de datos y «Borrar mis datos»"]],"en":[["nuevo","On first launch, the welcome has a second step, \"Your privacy\", explaining what the app reads"],["nuevo","\"Privacy\" card in Advanced: each source's status, anonymous counter switch, full policy, data folder and \"Delete my data\""]]}},{"version":"2.0.0","fecha":"2026-12-24","titulo":{"es":"Ahora en Rust","en":"Now built in Rust"},"cambios":{"es":[["nuevo","FreePresence ahora está hecha en Rust: usa de 20 a 37 MB de memoria (antes 180 a 500 MB) y un instalador de 7 MB (antes 25 MB)."],["nuevo","Al actualizar y reabrir, un aviso de 10 segundos (una sola vez) muestra lo que mejoró."],["mejora","Menos CPU en reposo."],["arreglo","La vista previa del Inicio muestra ejemplos cuando no hay nada que mostrar."],["arreglo","El cuadro de Minutos Totales Globales vuelve a mostrar su texto."]],"en":[["nuevo","FreePresence is now built in Rust: it uses 20 to 37 MB of memory (was 180 to 500 MB) and a 7 MB installer (was 25 MB)."],["nuevo","After updating and reopening, a 10-second notice (shown once) explains what got better."],["mejora","Less idle CPU."],["arreglo","The Home preview shows examples when there is nothing to show."],["arreglo","The Global Total Minutes box shows its label again."]]}},{"version":"1.9.0","fecha":"2026-12-24","titulo":{"es":"Letras sincronizadas","en":"Synced lyrics"},"cambios":{"es":[["nuevo","Nueva pestaña «Letras»: la letra de la canción sincronizada (LRCLIB), con la línea actual resaltada, la portada y una barra de progreso."],["nuevo","El fondo de Letras toma los colores de la portada y cambia suave con cada canción."],["nuevo","Opción para mostrar la línea que suena en tu presence de Discord, además de «Solo letras sincronizadas» y «Letra grande (modo cine)»."],["nuevo","Al encender el PC, la app se abre con un saludo (puedes volver a iniciarla oculta en Ajustes)."],["mejora","Mucha menos CPU con la ventana abierta (~1 % en casi todas las pestañas), y las pestañas que no usas se duermen a los 15 s."],["mejora","El menú de pestañas cabe en una sola línea."],["arreglo","Ya no salen las comas «,,,,,,,» arriba a la izquierda."],["aviso","FreePresence se seguirá optimizando en las próximas actualizaciones."]],"en":[["nuevo","New «Lyrics» tab: synced song lyrics (LRCLIB) with the current line highlighted, the cover and a progress bar."],["nuevo","The Lyrics background takes the cover's colors and changes smoothly with each song."],["nuevo","Option to show the current line in your Discord presence, plus «Synced lyrics only» and «Big lyrics (cinema mode)»."],["nuevo","When your PC starts, the app opens with a greeting (you can make it start hidden again in Settings)."],["mejora","Much less CPU with the window open (~1% on most tabs), and tabs you're not using go to sleep after 15 s."],["mejora","The tab menu fits on a single line."],["arreglo","The «,,,,,,,» commas in the top-left corner are gone."],["aviso","FreePresence will keep being optimized in upcoming updates."]]}},{"version":"1.8.0","fecha":"2026-12-22","titulo":{"es":"Llamas nuevas y menos CPU","en":"New flames and less CPU"},"cambios":{"es":[["nuevo","«Tu llama» con parejas de color llama + fondo, 4 fondos nuevos (Nebulosa, Pétalos, Polvo de oro, Aurora) y llamas Dorada, Cósmica y Galaxia en versión especial."],["nuevo","Sonidos de aviso (4 estilos y volumen) en Ajustes → Sistema, también con la ventana cerrada."],["nuevo","Las canciones sin portada muestran un disco gris con «?»."],["nuevo","En juegos con su propio presence (Zenless Zone Zero, Genshin Impact, Honkai) nuestra tarjeta lleva solo la música, las horas y el botón; salen en Conexiones como «tarjeta propia del juego» y un ajuste en Juegos oculta la nuestra."],["mejora","Menos CPU: cada revisión de la bandeja pasa de ~41 ms a ~16 ms (≈60 % menos) y el modo Rendimiento automático hace ≈75 % menos revisiones si la app se pone pesada."],["mejora","Al abrir la app, el esqueleto de carga dura 1 s fijo y no parpadea."],["arreglo","Miniaturas de fondos sin estirar y aro de «mantener para mover» visible en la tarjeta de Racha."]],"en":[["nuevo","\"Your flame\" with matching flame + background colors, 4 new backgrounds (Nebula, Petals, Gold dust, Aurora) and special Gold, Cosmic and Galaxy flames."],["nuevo","Notification sounds (4 styles and volume) in Settings → System, even with the window closed."],["nuevo","Songs without cover art show a grey disc with \"?\"."],["nuevo","For games with their own presence (Zenless Zone Zero, Genshin Impact, Honkai) our card only carries the music, hours and button; they show in Connections as \"game's own card\" and a Games setting hides ours."],["mejora","Less CPU: each tray check drops from ~41 ms to ~16 ms (≈60 % less) and automatic Performance mode makes ≈75 % fewer checks when the app gets heavy."],["mejora","When the app opens, the loading skeleton lasts a fixed 1 s with no flicker."],["arreglo","Stretched background thumbnails and the hold-to-move ring now show correctly on the Streak card."]]}},{"version":"1.7.2","fecha":"2026-12-20","titulo":{"es":"Mueve tus cuadros","en":"Move your cards"},"cambios":{"es":[["nuevo","Mueve y oculta los cuadros de cada pestaña manteniendo presionado uno; el orden se guarda."],["nuevo","La app abre más rápido y muestra esqueletos de carga que se desvanecen suave al llegar el contenido."],["mejora","Las estadísticas de uso de Avanzado usan una gráfica en gris y blanco."],["mejora","La vista previa muestra ejemplos aunque algo esté oculto con el ojo en Conexiones."],["arreglo","Discord Phoenix se conecta correctamente."]],"en":[["nuevo","Move and hide the cards in each tab by pressing and holding one; the order is saved."],["nuevo","The app opens faster and shows loading skeletons that fade out smoothly when the content arrives."],["mejora","The usage stats in Advanced use a gray and white chart."],["mejora","The preview shows examples even when something is hidden with the eye in Connections."],["arreglo","Discord Phoenix now connects correctly."]]}},{"version":"1.7.1","fecha":"2026-12-18","titulo":{"es":"Gráfico lineal","en":"Line chart"},"cambios":{"es":[["cambio","Las estadísticas de uso de Avanzado ahora son un gráfico lineal, como el de «Compartir resumen»."],["cambio","Se quita la tarjeta de Privacidad de Avanzado."]],"en":[["cambio","Usage stats in Advanced now use a line chart, like \"Share summary\"."],["cambio","The Privacy card is removed from Advanced."]]}},{"version":"1.7.0","fecha":"2026-12-18","titulo":{"es":"Tu llama","en":"Your flame"},"cambios":{"es":[["nuevo","«Tu llama» en la tarjeta de Racha: 9 llamas, efectos, fondos de tarjeta e hitos."],["nuevo","Fondo personalizado en toda la app («Aplicar a toda la app»)."],["nuevo","La vista previa rota 6 ejemplos aleatorios con tus juegos y tu música, e incluye juegos de muestra."],["nuevo","En Avanzado: copia de seguridad, diagnóstico, carpeta de datos, ahorro con batería baja, estadísticas de uso y «Compartir resumen»."],["nuevo","Reconoce juegos de Epic Games por su nombre y logo."],["arreglo","Logo de Apple Music mejor ajustado en Discord."]],"en":[["nuevo","\"Your flame\" on the Streak card: 9 flames, effects, card backgrounds and milestones."],["nuevo","Custom background across the whole app (\"Apply to the whole app\")."],["nuevo","The preview rotates 6 random examples with your games and music, plus sample games."],["nuevo","In Advanced: backup, diagnostics, data folder, low-battery saver, usage stats and \"Share summary\"."],["nuevo","Epic Games titles are recognised by name and logo."],["arreglo","Apple Music logo fits better in Discord."]]}},{"version":"1.6.0","fecha":"2026-12-17","titulo":{"es":"Racha y Música nueva","en":"Streak and new Music tab"},"cambios":{"es":[["nuevo","Racha de días con presencia en Inicio, con llama animada, récord y la semana."],["nuevo","Pestaña Música rediseñada con artistas más escuchados (foto, reproducciones y horas) y últimas canciones."],["nuevo","Filtros del historial de juegos: Hoy, 3 días, Semana, Mes, Año y Total (se recuerda el elegido)."],["nuevo","Con «Mostrar horas totales» el historial y la presencia cuentan también las horas de Steam."],["nuevo","La vista previa alterna ejemplos reales (tus juegos y tu última canción) cuando no hay nada que mostrar."],["mejora","Logo de Apple Music más grande y centrado en Discord."],["mejora","Menos memoria y CPU: la ventana se cierra al ir a la bandeja, escaneo más espaciado en reposo y animaciones en pausa al minimizar."],["mejora","Ventana de tamaño fijo y scroll de la rueda más fluido."],["arreglo","Portadas de música incorrectas: ahora solo se usa la que coincide en título y artista."],["seguridad","El actualizador exige la suma SHA-256 y solo descarga desde GitHub; cabeceras de seguridad en la página y contador sin sal fija."]],"en":[["nuevo","Day streak with presence on Home, with an animated flame, your record and the week."],["nuevo","Redesigned Music tab with top artists (photo, plays and hours) and recent songs."],["nuevo","Game history filters: Today, 3 days, Week, Month, Year and Total (your choice is remembered)."],["nuevo","With \"Show total game hours\" on, history and presence also count your Steam hours."],["nuevo","The preview alternates real examples (your games and last song) when there is nothing to show."],["mejora","Bigger, centered Apple Music logo on Discord."],["mejora","Less memory and CPU: the window closes when sent to the tray, spaced-out scanning at rest and animations paused when minimized."],["mejora","Fixed window size and smoother mouse-wheel scrolling."],["arreglo","Wrong song covers: only a cover matching title and artist is used now."],["seguridad","The updater requires the SHA-256 checksum and only downloads from GitHub; security headers on the site and no fixed salt in the counter."]]}},{"version":"1.5.1","fecha":"2026-12-17","titulo":{"es":"Steam al día","en":"Steam kept up to date"},"cambios":{"es":[["cambio","Las horas de Steam se actualizan cada 5 min y al cerrar un juego (antes cada 6 h)."]],"en":[["cambio","Steam hours update every 5 min and when you close a game (was every 6 h)."]]}},{"version":"1.5.0","fecha":"2026-12-17","titulo":{"es":"Horas de Steam","en":"Steam hours"},"cambios":{"es":[["nuevo","Cada juego del historial muestra su logo (el mismo que ves en Discord), guardado en tu PC."],["nuevo","Botón «Conectar horas con Steam» para ver tus horas de Steam junto a las de FreePresence (se leen de tu PC, sin cuenta ni internet)."],["cambio","Se quitan «Juegos ignorados» y «Juegos personalizados» de la pestaña Juegos."]],"en":[["nuevo","Every game in the history shows its logo (the same one you see on Discord), saved on your PC."],["nuevo","«Connect hours with Steam» button to see your Steam hours next to FreePresence's (read from your PC, no account or internet)."],["cambio","«Ignored games» and «Custom games» are removed from the Games tab."]]}},{"version":"1.4.0","fecha":"2026-12-17","titulo":{"es":"Pestaña Juegos","en":"Games tab"},"cambios":{"es":[["nuevo","Nueva pestaña Juegos: el juego detectado ahora, juegos ignorados, añadir tu propio .exe, historial y horas jugadas."],["nuevo","Opción para mostrar en Discord las horas totales que llevas en el juego."],["nuevo","Texto propio mientras juegas, con variables como {game}, {time} o {song}."],["nuevo","Puedes elegir si mostrar la música mientras juegas y qué nombre lleva la actividad."],["nuevo","Nueva imagen por defecto (estrella violeta) y logo con esquinas redondeadas."],["cambio","Si Discord no muestra nada, la vista previa de Inicio queda vacía."],["cambio","El tutorial ahora enseña «Otros proyectos»."]],"en":[["nuevo","New Games tab: game detected now, ignored games, add your own .exe, history and hours played."],["nuevo","Option to show on Discord the total hours you've played the game."],["nuevo","Your own text while gaming, with variables like {game}, {time} or {song}."],["nuevo","Choose whether to show music while gaming and what the activity is called."],["nuevo","New default image (violet star) and rounded-corner logo."],["cambio","When Discord shows nothing, the Home preview stays empty."],["cambio","The tutorial now shows \"Other projects\"."]]}},{"version":"1.3.0","fecha":"2026-12-16","titulo":{"es":"Ahora es FreePresence","en":"Now it's FreePresence"},"cambios":{"es":[["nuevo","Nuevas pestañas: Inicio, Personalizar, Música, Juegos, Claude y Avanzado."],["cambio","Claude Presence ahora se llama FreePresence, con logo nuevo."],["cambio","El Modo Libre queda siempre activo: muestra tu juego, tu música, Claude o tu propio texto."],["cambio","Claude ahora es opcional: se enciende o se apaga en su pestaña."],["cambio","Si no hay nada que mostrar, sale tu texto propio."],["cambio","Tu configuración y el inicio con Windows se mantienen al actualizar."]],"en":[["nuevo","New tabs: Home, Customize, Music, Games, Claude and Advanced."],["cambio","Claude Presence is now FreePresence, with a new logo."],["cambio","Free Mode is always on: shows your game, your music, Claude or your own text."],["cambio","Claude is now optional: turn it on or off in its tab."],["cambio","When there's nothing to show, your own text appears."],["cambio","Your settings and Windows startup are kept when updating."]]}},{"version":"1.2.1","fecha":"2026-12-16","titulo":{"es":"Juegos solo con ventana","en":"Games with a window only"},"cambios":{"es":[["cambio","Nuevo logo oficial de Apple Music"],["cambio","En Música, Apple Music y Spotify vienen activados por defecto en instalaciones nuevas"],["arreglo","Un juego en segundo plano (como Roblox cerrado a la bandeja) ya no sigue saliendo en tu perfil; solo cuenta si tiene ventana abierta"]],"en":[["cambio","New official Apple Music logo"],["cambio","In Music, Apple Music and Spotify are on by default in new installs"],["arreglo","A game running in the background (like Roblox minimized to the tray) no longer stays on your profile; it only counts with an open window"]]}},{"version":"1.2.0","fecha":"2026-12-16","titulo":{"es":"Barra de progreso","en":"Progress bar"},"cambios":{"es":[["nuevo","Barra de progreso de la canción en Discord"],["nuevo","La app busca actualizaciones al abrirse y avisa con una luz naranja junto a la versión («Actualizar» o «Estás al día»)"],["nuevo","El Modo Libre viene activado en instalaciones nuevas"],["cambio","El contador de minutos muestra el número completo"],["arreglo","Vuelve el logo rojo de Apple Music"],["arreglo","Los anuncios de Spotify Free ya no salen como canción"],["arreglo","Después de actualizar, la ventana se abre delante"]],"en":[["nuevo","Song progress bar on Discord"],["nuevo","The app checks for updates when it opens and shows an orange light next to the version («Update» or «You're up to date»)"],["nuevo","Free Mode is on by default in new installs"],["cambio","The minutes counter shows the full number"],["arreglo","The red Apple Music logo is back"],["arreglo","Spotify Free ads no longer show as a song"],["arreglo","After updating, the window opens in front"]]}},{"version":"1.1.1","fecha":"2026-12-15","titulo":{"es":"Panel de Conexiones","en":"Connections panel"},"cambios":{"es":[["nuevo","El botón «Conexiones» abre tus fuentes (Claude, Juego y Música) con un ojo para mostrar u ocultar cada una, y «Restablecer»"],["nuevo","Cada conexión muestra el icono del juego o la portada de la canción que suena"],["arreglo","Al cerrar Claude ya no sigue saliendo en tu perfil"]],"en":[["nuevo","The «Connections» button opens your sources (Claude, Game and Music) with an eye to show or hide each one, plus «Reset»"],["nuevo","Each connection shows the game icon or the cover of the song playing"],["arreglo","Claude no longer stays on your profile after you close it"]]}},{"version":"1.1.0","fecha":"2026-12-15","titulo":{"es":"Modo Libre","en":"Free Mode"},"cambios":{"es":[["nuevo","Modo Libre, el nombre de tu actividad cambia solo (el juego abierto, Claude Code o Escuchando Apple Music)"],["nuevo","Icono del juego, portada de la canción y logo del reproductor"],["cambio","«Mostrar música» pone la canción en la línea 2"],["cambio","El botón dice «Descargar Presence» y lleva a la página"],["arreglo","Al desactivar la presencia se borra de verdad de Discord"],["arreglo","El historial de actualizaciones tiene ancho fijo y es más alto"]],"en":[["nuevo","Free Mode, your activity name changes by itself (the open game, Claude Code or Listening to Apple Music)"],["nuevo","Game icon, song cover art and music player logo"],["cambio","«Show music» puts the song on line 2"],["cambio","The button says «Get Presence» and opens the download page"],["arreglo","Turning presence off really clears it from Discord"],["arreglo","The update history has a fixed width and is taller"]]}},{"version":"1.0.3","fecha":"2026-12-14","titulo":{"es":"Arreglo con FollowLog","en":"FollowLog fix"},"cambios":{"es":[["arreglo","FollowLog ya no muestra la ventana de Claude Presence cuando las dos están abiertas"]],"en":[["arreglo","FollowLog no longer shows the Claude Presence window when both apps are open"]]}},{"version":"1.0.2","fecha":"2026-12-14","titulo":{"es":"Historial más pequeño","en":"Smaller history"},"cambios":{"es":[["arreglo","El historial de actualizaciones es más pequeño y solo se desliza el texto"],["arreglo","Tras actualizar ya se ve siempre el diseño nuevo"]],"en":[["arreglo","The update history is smaller and only the text scrolls"],["arreglo","After updating, the new design always shows"]]}},{"version":"1.0.1","fecha":"2026-12-14","titulo":{"es":"Historial a todo el ancho","en":"Full-width history"},"cambios":{"es":[["mejora","El historial de actualizaciones ocupa todo el ancho y solo se desliza el texto"]],"en":[["mejora","The update history uses the full width and only the text scrolls"]]}},{"version":"1.0.0","fecha":"2026-12-14","titulo":{"es":"Primera versión","en":"First release"},"cambios":{"es":[["nuevo","Busca actualizaciones al abrir y se actualiza sola (versión abajo a la izquierda con el historial)"],["nuevo","Contador «Minutos Totales Globales»"],["nuevo","Instalador y app en español e inglés"],["nuevo","Plataformas de música con su logo y botones para activarlas"],["nuevo","Botón editable en tu perfil («Descargar Claude Presence»)"],["nuevo","Sección Otros proyectos (FollowLog)"],["arreglo","La ventana ya no se congela al abrir"]],"en":[["nuevo","Checks for updates on launch and updates itself (version at the bottom left with the history)"],["nuevo","\"Global Total Minutes\" counter"],["nuevo","Installer and app in Spanish and English"],["nuevo","Music platforms with their logo and on/off switches"],["nuevo","Editable button on your profile (\"Get Claude Presence\")"],["nuevo","Other projects section (FollowLog)"],["arreglo","The window no longer freezes on open"]]}}];
/* COPIA de contador/src/badges.js (sin export). No editar aquí: lo comprueba tests/test_insignias.py */
// Insignias: definiciones, niveles, medallas y filtro de `extra`. Lo usan el worker, la página y (copiado) la app.
const METALS = [["#f0b080","#a85f32","#3a1d0c"],["#f2f5fa","#8d98a8","#252b34"],["#ffe58a","#d99a14","#402a02"],["#b5f3ff","#2f9fd8","#062c40"],["#ffb3e6","#7c3aed","#22093f"]];
const LEVELS = { es: ["Bronce","Plata","Oro","Diamante","Leyenda"], en: ["Bronze","Silver","Gold","Diamond","Legend"] };
const FLAME_IDS = ["classic","amber","blue","green","purple","pink","gold","cosmic","galaxy"];
const FX_IDS = ["sparks","halo","aura","embers","glow"];
// steps = umbrales por nivel; key = número del que sale; app = lo manda la aplicación
const BADGES = [
  { id: "streak", key: "best", steps: [1,3,7,14,30,60,100,200,365], es: "Racha", en: "Streak" },
  { id: "minutes", key: "minutes", steps: [1000,10000,50000,100000,250000], icon: "clock", es: "Minutos", en: "Minutes" },
  { id: "days", key: "days", steps: [7,30,100,200,365], icon: "cal", es: "Constancia", en: "Consistency" },
  { id: "podium", key: "podium", steps: [1,5,10,25,50], icon: "cup", es: "Podio", en: "Podium" },
  { id: "champ", key: "champ", steps: [1,3,10,25,50], icon: "crown", es: "Campeón", en: "Champion" },
  { id: "gamer", key: "hours", app: true, steps: [10,50,100,500,1000], icon: "pad", es: "Jugador", en: "Gamer" },
  { id: "loyal", key: "topGame", app: true, steps: [25,50,100,250,500], icon: "heart", es: "Fiel", en: "Loyal" },
  { id: "explorer", key: "games", app: true, steps: [3,10,25,50,100], icon: "map", es: "Explorador", en: "Explorer" },
  { id: "music", key: "songs", app: true, steps: [100,1000,5000,10000,25000], icon: "note", es: "Melómano", en: "Music lover" },
  { id: "artists", key: "artists", app: true, steps: [10,50,100,250,500], icon: "mic", es: "Descubridor", en: "Discoverer" },
  { id: "first", key: "first", steps: [1], icon: "one", color: ["#ffd0a8","#e08a5f","#3a1d0c"], es: "Primer paso", en: "First step" },
  { id: "founder", key: "founder", steps: [1], icon: "flag", color: ["#a5d4ff","#3b8bff","#0a1c44"], es: "Fundador", en: "Founder" },
  { id: "ny2027", key: "ny2027", steps: [1], icon: "spark", color: ["#ffe58a","#d99a14","#402a02"], es: "Año Nuevo 2027", en: "New Year 2027" },
  { id: "night", key: "night", app: true, steps: [1], icon: "moon", color: ["#cfc4ff","#5b4bd6","#150f3a"], es: "Nocturno", en: "Night owl" },
  { id: "duo", key: "duo", app: true, steps: [1], icon: "duo", color: ["#a9f5cf","#1fa866","#062b1a"], es: "Dúo", en: "Duo" },
  { id: "ambassador", key: "ambassador", steps: [1], icon: "amb", color: ["#ffb9ad","#e2382c","#3f0a08"], es: "Embajador", en: "Ambassador" },
  { id: "pcs", key: "pcs", steps: [1], icon: "pcs", color: ["#ffc2dc","#e0387f","#3d0820"], es: "Dos mundos", en: "Two worlds" },
];
/** Qué hay que hacer para ganarla. {n} = umbral del nivel. */
const NEED = {
  es: { streak: "{n} días seguidos", minutes: "{n} minutos en total", days: "{n} días usando FreePresence", podium: "{n} semanas en el top 3", champ: "{n} semanas en el puesto 1", gamer: "{n} horas jugadas en total", loyal: "{n} horas en un mismo juego", explorer: "{n} juegos distintos", music: "{n} canciones escuchadas", artists: "{n} artistas distintos",
    first: "Activar tu presence por primera vez", founder: "Usar FreePresence desde 2026", ny2027: "Estar activo el 1 de enero de 2027", night: "Jugar entre las 3 y las 5 a. m.", duo: "Juego y música a la vez", ambassador: "Invitar a un amigo, o entrar con su enlace", pcs: "Conectar 2 PCs a tu cuenta", game: "{n} horas en este juego", fan: "{n} horas escuchando a este artista" },
  en: { streak: "{n} days in a row", minutes: "{n} minutes in total", days: "{n} days using FreePresence", podium: "{n} weeks in the top 3", champ: "{n} weeks in first place", gamer: "{n} hours played in total", loyal: "{n} hours in one game", explorer: "{n} different games", music: "{n} songs listened to", artists: "{n} different artists",
    first: "Turn on your presence for the first time", founder: "Using FreePresence since 2026", ny2027: "Be active on January 1, 2027", night: "Play between 3 and 5 a.m.", duo: "Game and music at once", ambassador: "Invite a friend, or join with their link", pcs: "Connect 2 PCs to your account", game: "{n} hours in this game", fan: "{n} hours listening to this artist" },
};
const needText = (id, lang, n) => (NEED[lang] || NEED.es)[id].replace("{n}", Number(n || 0).toLocaleString(lang === "en" ? "en-US" : "es-PE"));

/** Insignias por juego: mismos niveles para cualquier juego, por horas. */
const GAME_STEPS = [10, 50, 100, 250, 500];
const gameLevel = (hours) => levelOf({ steps: GAME_STEPS }, hours);
/* Solo logos de aplicaciones de Discord (no de personas), de Steam o de la página: nada con ID de usuario. */
const ICON_RE = /^https:\/\/(cdn\.discordapp\.com\/app-icons\/\d+\/[a-z0-9_]+\.(png|jpg|webp)(\?size=\d+)?|[a-z0-9.-]*steamstatic\.com\/[\w\/.?=-]+|claude-presence\.willig\.workers\.dev\/img\/[\w.-]+)$/i;
const gameIcon = (u) => (ICON_RE.test(u || "") ? u : "");
/* Fotos de artistas: solo las de Deezer. */
const ART_RE = /^https:\/\/[a-z0-9-]*cdn-images\.dzcdn\.net\/images\/artist\/[a-f0-9]+\/[\w-]+\.jpg$/i;
const artistIcon = (u) => (ART_RE.test(u || "") ? u : "");
/** Insignias por artista: mismos niveles que las de juego. */
const fanName = (name, lang) => (lang === "en" ? `${name} fan` : `Fan de ${name}`);

const APP_IDS = BADGES.filter((b) => b.app).map((b) => b.id);
const levelOf = (b, n) => b.steps.filter((s) => Number(n || 0) >= s).length;   // 0 = sin ganar

const ICONS = {
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M8 3.5v3.5M16 3.5v3.5M4 10h16M9 14.7l2.2 2 3.8-3.7"/>',
  cup: '<path d="M7.5 4.5h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H5c0 2.5.8 4 2.8 4.3M16.5 6H19c0 2.5-.8 4-2.8 4.3M12 14v4M8.5 19h7"/>',
  crown: '<path d="M4.5 17.5 3.8 8l4.7 3.5L12 5.5l3.5 6L20.2 8l-.7 9.5z"/>',
  pad: '<path d="M7.5 7.5h9c2.5 0 4 2.5 4 6 0 2.2-1 3.5-2.3 3.5-1.7 0-2.2-2.5-3.7-2.5h-5C8 14.500 7.5 17 5.800 17c-1.3 0-2.3-1.3-2.3-3.500 0-3.500 1.5-6 4-6zM8 10v3M6.500 11.500h3M15.5 11h.1M17 12.500h.1"/>',
  heart: '<path d="M12 19s-7-4.3-7-9.300A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7 1.700c0 5-7 9.300-7 9.300z"/>',
  map: '<circle cx="12" cy="12" r="8"/><path d="m15 9-1.8 4.2L9 15l1.8-4.200z"/>',
  note: '<path d="M9 17V6l9-1.500v11"/><circle cx="7" cy="17" r="2"/><circle cx="16" cy="15.500" r="2"/>',
  mic: '<rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6.5 11.500a5.500 5.500 0 0 0 11 0M12 17v3"/>',
  one: '<path d="m12 4.500 2.3 4.700 5.200.800-3.700 3.600.9 5.200-4.700-2.500-4.700 2.500.9-5.200L4.500 10l5.200-.800z"/>',
  flag: '<path d="M7 20V4.500h11l-2.500 4 2.500 4H7"/>',
  spark: '<path d="M12 3.500v5M12 15.500v5M3.500 12h5M15.500 12h5M6 6l3.500 3.500M14.500 14.500 18 18M18 6l-3.500 3.500M9.500 14.500 6 18"/>',
  moon: '<path d="M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',
  duo: '<rect x="3.500" y="8" width="9" height="8" rx="1"/><path d="M16 16V6.500l4.500-1V14"/><circle cx="14.500" cy="16" r="1.500"/><circle cx="19" cy="14" r="1.500"/>',
  amb: '<circle cx="10" cy="8.500" r="3.500"/><path d="M4 19.500c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M18.500 8.500v5M16 11h5"/>',
  pcs: '<rect x="3.500" y="5" width="12" height="9" rx="1.500"/><path d="M7 18h4M9 14v4"/><rect x="15" y="11" width="6" height="9" rx="1.500"/>',
};

/** Medalla SVG (la estrella del logo, con más puntas en cada nivel). lvl 1..5; las especiales usan su color. */
function medal(b, lvl, size = 58, img = "", full = false) {
  const i = Math.max(0, lvl - 1), [a, z, d] = b.color || METALS[i], n = b.color ? 10 : [6,8,10,12,16][i], u = `md-${b.id}-${i}`, r0 = full ? 32.5 : 27;
  let p = "";
  for (let k = 0; k <= n * 12; k++) { const t = (k / (n * 12)) * 2 * Math.PI, r = 43 + 4.2 * Math.cos(n * t); p += (k ? "L" : "M") + (50 + r * Math.sin(t)).toFixed(2) + " " + (50 - r * Math.cos(t)).toFixed(2); }
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${u}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs><path d="${p}z" fill="url(#${u})"/><circle cx="50" cy="50" r="34" fill="${d}" stroke="${a}" stroke-opacity=".55" stroke-width="1.5"/>${img
    ? `<clipPath id="${u}-c"><circle cx="50" cy="50" r="${r0}"/></clipPath><image href="${img}" x="${50 - r0}" y="${50 - r0}" width="${r0 * 2}" height="${r0 * 2}" clip-path="url(#${u}-c)" preserveAspectRatio="xMidYMid slice"/>`
    : `<g transform="translate(26 26) scale(2)" fill="none" stroke="${a}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[b.icon] || ""}</g>`}</svg>`;
}

/** Medalla de un juego: el borde dice el nivel (gris si aún no llega a Bronce) y el centro lleva su logo. */
function gameMedal(hours, img, size = 58) {
  const l = gameLevel(hours);
  return medal({ id: "game", icon: "pad", ...(l ? {} : { color: ["#6b6b73", "#3a3a40", "#222226"] }) }, l, size, img);
}

/** Medalla de un artista: como la de un juego, con su foto llenando el centro. */
function fanMedal(hours, img, size = 58) {
  const l = gameLevel(hours);
  return medal({ id: "fan", icon: "mic", ...(l ? {} : { color: ["#6b6b73", "#3a3a40", "#222226"] }) }, l, size, img, true);
}

const LIMITS = { hours: 200000, topGame: 200000, games: 5000, songs: 10000000, artists: 100000 };
/** Lo que se acepta de la app: solo campos, ids y rangos conocidos. Nada de texto libre. `app: null` = borrar esos datos. */
function cleanExtra(x) {
  const out = { v: 1 };
  if (!x || typeof x !== "object") return out;
  const look = {};
  if (FLAME_IDS.includes(x.look?.flame)) look.flame = x.look.flame;
  if (FX_IDS.includes(x.look?.effect)) look.effect = x.look.effect;
  if (x.look?.frame === false) look.frame = false;
  if (Object.keys(look).length) out.look = look;
  if (x.app === null) out.app = null;
  else if (x.app && typeof x.app === "object") {
    out.app = {};
    for (const [k, max] of Object.entries(LIMITS)) out.app[k] = Math.max(0, Math.min(max, Math.floor(Number(x.app[k]) || 0)));
    for (const k of ["night", "duo"]) out.app[k] = x.app[k] === true;
  }
  if (x.top === null) out.top = null;
  else if (Array.isArray(x.top)) {
    out.top = x.top.slice(0, 8).map((g) => ({ n: String(g?.n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60), h: Math.max(0, Math.min(LIMITS.hours, Math.floor(Number(g?.h) || 0))), i: gameIcon(g?.i) })).filter((g) => g.n);
  }
  if (x.art === null) out.art = null;
  else if (Array.isArray(x.art)) {
    out.art = x.art.slice(0, 8).map((a) => ({ n: String(a?.n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60), h: Math.max(0, Math.min(LIMITS.hours, Math.floor(Number(a?.h) || 0))), i: artistIcon(a?.i) })).filter((a) => a.n);
  }
  if (Array.isArray(x.show)) out.show = [...new Set(x.show.map((id) => String(id).replace(/[\u0000-\u001f<>]/g, "").slice(0, 62)).filter((id) => /^[ga]:./.test(id) || BADGES.some((b) => b.id === id)))].slice(0, 6);
  return out;
}

/** Une lo guardado con lo nuevo. Con dos PCs no se suma: gana el número más alto. */
function mergeExtra(old, neu) {
  const out = { ...(old || {}), ...neu, v: 1 };
  if (neu.top === null) delete out.top;
  if (neu.art === null) delete out.art;
  if (neu.app === null) delete out.app;
  else if (neu.app) {
    out.app = { ...neu.app };
    for (const [k, v] of Object.entries(old?.app || {})) out.app[k] = typeof v === "boolean" ? v || !!out.app[k] : Math.max(v, out.app[k] || 0);
  }
  return out;
}
/* Marcos del avatar, uno por tema. Lienzo 120, foto de radio 40. */
const MARCO=(()=>{let uid=0;
const f1=n=>(+n).toFixed(1),P=(r,a)=>{const t=a*Math.PI/180;return[60+r*Math.sin(t),60-r*Math.cos(t)]};
const star4=(x,y,s,c)=>`<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.200 1.200-5 0-1.200-1.200z" fill="${c}"/>`;
const at=(r,a,rot,s,body)=>{const[x,y]=P(r,a);return`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a+rot}) scale(${s})">${body}</g>`};
function frame(id){const u="mk"+(++uid),c=FLAME.theme(id).c;
 const g=(a,b,d,k="")=>`<linearGradient id="${u}${k}" x1="0" y1="1" x2=".6" y2="0"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
 const ring=(r,w,o="")=>`<circle cx="60" cy="60" r="${r}" fill="none" stroke="url(#${u})" stroke-width="${w}" ${o}/>`;
 let defs=g(c[0],c[1],c[2]),b="";
 if(id==="classic")b=ring(44,4.500)+ring(50,1,'opacity=".45"')+`<circle cx="60" cy="105" r="10.500" fill="#1b1b1e" stroke="url(#${u})" stroke-width="2"/><svg x="53.500" y="96" width="13" height="17" viewBox="0 0 64 84">${FLAME.svg(id,u+"f").replace(/^<svg[^>]*>|<\/svg>$/g,"")}</svg>`;
 if(id==="amber"){for(let k=0;k<22;k++){const L=[13,8,11,7][k%4];b+=at(44,k*360/22,k%2?8:-6,1,`<path d="M-5.500 2C-5-${L*.5} 1-${L*.6} 1-${L} 5-${L*.55} 6-${L*.3} 5.500 2z" fill="url(#${u})" opacity="${k%4===1?.75:1}"/>`)}
  b+=ring(43.500,4)+[[56,40],[58,150],[57,215],[58,300]].map(([r,a])=>{const p=P(r,a);return`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.300" fill="#ffe48a"/>`}).join("")}
 if(id==="blue"){b=ring(44,4)+`<path d="${(()=>{const p=P(50,-70),q=P(50,-200);return`M${p.map(f1)}A50 50 0 0 0 ${q.map(f1)}`})()}" fill="none" stroke="#a5d4ff" stroke-width="1.200" opacity=".6"/>`;
  const m=P(47,42);b+=`<g transform="translate(${f1(m[0])} ${f1(m[1])}) rotate(-20)"><circle r="13" fill="#0c1538"/><path d="M4.500-9.500A10 10 0 1 0 9.500 4 8 8 0 0 1 4.500-9.500z" fill="#e8f5ff"/></g>`+[[50,85,1],[52,-28,1.500],[53,-55,.9],[48,205,1.600],[53,180,.8],[53,-110,1]].map(([r,a,s])=>star4(...P(r,a),s,"#cfe6ff")).join("")}
 if(id==="green"){b=ring(44,3);const leaf=`<path d="M0 0C-5-3-5-10 0-14 5-10 5-3 0 0z" fill="url(#${u})"/><path d="M0-1v-9" stroke="#0f3d24" stroke-width=".7"/>`;
  for(let k=0;k<20;k++)if(k!==0)b+=at(44,k*18,k%2?55:-55+110*0,[1,.8][k%2],leaf);
  b+=[[54,8],[56,100],[55,170],[56,245],[55,318]].map(([r,a])=>{const p=P(r,a);return`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4" fill="#c6ff5a" opacity=".25"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.700" fill="#e8ff7a"/>`}).join("")}
 if(id==="purple"){b=ring(43.500,3.500)+ring(49,1,'opacity=".6"');for(let k=0;k<12;k++){const s=k%3?.7:1.250;b+=at(48,k*30,0,s,`<path d="M0-9 4-1 0 6-4-1z" fill="url(#${u})"/><path d="M0-9V6L-4-1z" fill="#fff" opacity=".3"/>`)}}
 if(id==="pink"){b=ring(44,4);const fl=(r,a,s)=>at(r,a,a%7,s,[0,72,144,216,288].map(q=>`<path transform="rotate(${q})" d="M0 0C-5-3-4.500-9-1.200-10L0-8.600 1.200-10C4.500-9 5-3 0 0z" fill="#ffc6df" stroke="#ff7eb6" stroke-width=".5"/>`).join("")+`<circle r="2" fill="#d6125f"/>`);
  b+=fl(46,222,1.150)+fl(47,198,.8)+fl(47,246,.8)+fl(46,42,1)+fl(47,64,.7)+[[54,100,30],[55,130,80],[54,305,10],[55,345,60]].map(([r,a,q])=>at(r,a,q,1,`<ellipse rx="3" ry="1.700" fill="#ff9ec8"/>`)).join("")}
 if(id==="gold"){b=ring(44.500,6);for(let k=0;k<36;k++){const p=P(44.500,k*10);b+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1" fill="#8a5c00" opacity=".55"/>`}
  const leaf=`<path d="M0 0C-4-3-4-8 0-12 4-8 4-3 0 0z" fill="url(#${u})" stroke="#7a5200" stroke-width=".5"/>`;for(const s of[-1,1])for(let k=0;k<6;k++)b+=at(50,180+s*(14+k*14),s*-62,.95,leaf);
  b+=`<g transform="translate(60 11)"><path d="M-14 6-16-8-7.500-1 0-12 7.500-1 16-8 14 6z" fill="url(#${u})" stroke="#7a5200" stroke-width=".8" stroke-linejoin="round"/><circle cx="0" cy="1.500" r="2" fill="#ff5a6e"/><circle cx="-8" cy="2.500" r="1.400" fill="#7fc1ff"/><circle cx="8" cy="2.500" r="1.400" fill="#7fc1ff"/></g>`}
 if(id==="cosmic"){const orb=(rot,o)=>`<ellipse cx="60" cy="60" rx="57" ry="46" transform="rotate(${rot} 60 60)" fill="none" stroke="#a5b4fc" stroke-width="1.200" opacity="${o}"/>`;
  b=orb(-30,.85)+orb(35,.6)+orb(90,.4)+ring(43.500,4);const p=P(50,50),q=P(52,235);
  b+=`<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(-20)"><circle r="8" fill="#7c3aed"/><path d="M-7.600-2.500A8 8 0 0 1 7.600-2.500z" fill="#a78bfa"/><ellipse rx="13.500" ry="3.600" fill="none" stroke="#22d3ee" stroke-width="1.800"/><path d="M-7 1.500A8 8 0 0 0 7 1.500z" fill="#6d28d9" opacity="0"/></g><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.500" fill="#22d3ee"/><circle cx="${f1(q[0]-1.300)}" cy="${f1(q[1]-1.300)}" r="1.500" fill="#ecfeff"/>`+[[53,150],[54,-20],[53,-75]].map(([r,a])=>star4(...P(r,a),.8,"#e0f2fe")).join("")}
 if(id==="galaxy"){defs=`<linearGradient id="${u}" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#a855f7"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#5eead4"/></linearGradient>`;
  for(let k=0;k<48;k++){const L=[14,6,10,5,12,7][k%6],p=P(47,k*7.500),q=P(47+L,k*7.500);b+=`<path d="M${p.map(f1)}L${q.map(f1)}" stroke="${["#fff","#c084fc","#f472b6","#5eead4"][k%4]}" stroke-width="${k%2?1.200:2}" stroke-linecap="round"/>`}
  b+=ring(43.500,5)+star4(...P(44,45),1.800,"#fff")+star4(...P(44,225),1.300,"#fff")}
 return`<svg class="marco" viewBox="0 0 120 120"><defs>${defs}</defs>${b}</svg>`}
return id=>window.FLAME?frame(FLAME.theme(id).id):""})();
/* «Tu llama»: menú de la tarjeta de Racha (colores, efectos, fondos, hitos) y fondo en toda la app. Se desbloquea con la racha. */
(()=>{
const P=()=>window.FP,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* [base, medio, punta, interior 1, interior 2, brillo, acento del número] */
const COLORS=[
 {id:"classic",d:1,c:["#ff5a1f","#ff9a2e","#ffd23f","#ffb02e","#fff2a8","#ff7a1a","#ffae42"]},
 {id:"amber",d:3,c:["#e08a00","#ffb92e","#ffe48a","#ffd35c","#fff6cc","#ffb400","#ffc24d"]},
 {id:"blue",d:7,c:["#1d4ed8","#3b8bff","#a5d4ff","#7fc1ff","#e8f5ff","#3b82f6","#6aa9ff"]},
 {id:"green",d:14,c:["#15803d","#34d27b","#c2f5d3","#86efac","#f1fff6","#22c55e","#5fe08f"]},
 {id:"purple",d:30,c:["#6d28d9","#a45cff","#dcc0ff","#cfa8ff","#ffffff","#8b5cf6","#c39bff"]},
 {id:"pink",d:60,c:["#d6125f","#ff5fa2","#ffc6df","#ff9ec8","#fff2f8","#ff3d8b","#ff7eb6"]},
 {id:"gold",d:100,c:["#a8740a","#ffc933","#fff3a3","#ffe066","#fffbe3","#ffc800","#ffd54a"]},
 {id:"cosmic",d:200,c:["#1e3a8a","#7c3aed","#22d3ee","#a5b4fc","#ecfeff","#6366f1","#8fa2ff"]},
 {id:"galaxy",d:365,c:["#3b0a6b","#a855f7","#5eead4","#f0abfc","#ffffff","#c084fc","#f472b6"]}];
const EFFECTS=[{id:"sparks",d:0},{id:"halo",d:0},{id:"aura",d:21},{id:"embers",d:45},{id:"glow",d:100}];
/* Cada fondo sale el mismo día que la llama de su color (pareja llama + fondo). */
const BGS=[{id:"normal",d:0},{id:"embers",d:3},{id:"night",d:7},{id:"fireflies",d:14},{id:"nebula",d:30},{id:"petals",d:60},{id:"golddust",d:100},{id:"aurora",d:200},{id:"galaxy",d:365}];
const MILES=[7,30,100,365];
const OUT="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z",
      INN="M33 38c2 8 12 13 14 24 2 11-6 19-15 19s-16-8-13-18c2-6 7-8 8-14 3 3 4 6 4 9 3-5 2-12 2-20z";
let built=false,lastKey="";

function days(){const P_=P();if(!P_)return 0;if(!P_.api()&&location.hash.includes("flame")){const m=location.hash.match(/flame(\d+)/);return m?+m[1]:35}
  const s=P_.sk()||{};return Math.max(+s.current||0,+s.best||0)}
const find=(list,id)=>list.find(x=>x.id===id)||list[0];
function sel(){const c=P().S().config,d=days(),ok=(list,id,def)=>{const x=find(list,id);return x.d<=d?x.id:def};
  return{color:ok(COLORS,c.flameColor,"classic"),effect:ok(EFFECTS,c.flameEffect,"sparks"),bg:ok(BGS,c.cardBg,"normal"),all:!!c.bgAll}}

/* ---------- dibujos ---------- */
function flameSVG(col,uid,locked){const c=col.c,g=col.id==="galaxy";
  const fill=locked?"#3a3a42":g?`url(#a${uid})`:`url(#o${uid})`,inner=locked?"#4a4a54":`url(#i${uid})`;
  return`<svg viewBox="0 0 64 84" aria-hidden="true"><defs><linearGradient id="o${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
  <linearGradient id="i${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[4]}"/></linearGradient>
  <linearGradient id="a${uid}" class="gg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3b0a6b"/><stop offset=".4" stop-color="#a855f7"/><stop offset=".7" stop-color="#f472b6"/><stop offset="1" stop-color="#5eead4"/></linearGradient>
  <clipPath id="c${uid}"><path d="${OUT}"/></clipPath></defs>
  <path d="${OUT}" fill="${fill}"/>${g&&!locked?`<g clip-path="url(#c${uid})" class="gstars">${[[20,20],[40,30],[30,55],[46,64],[22,70],[36,12],[50,46],[16,46]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i%3?1:1.5}" fill="#fff" style="animation-delay:${i*.35}s"/>`).join("")}</g>`:""}
  <path d="${INN}" fill="${inner}"/></svg>`}
/* Fondos: muchas partículas (más en la app entera) y ritmo vivo. Posiciones repartidas con la proporción áurea. */
const gx=i=>(i*61.803+7)%97,gy=i=>(i*38.197+11)%95;
const stars=(n,cls)=>Array.from({length:n},(_,i)=>`<b class="st${cls||""}" style="left:${gx(i)}%;top:${gy(i)}%;animation-delay:${-(i*.37)%3}s;animation-duration:${1.8+i%4*.5}s;${i%5===0?"width:3px;height:3px":""}"></b>`).join("");
function bgLayer(kind,n){if(kind==="normal")return"";const big=n>20,N=k=>big?k*3:k;let h="";
  if(kind==="night")h=stars(N(16));
  /* Galaxia: salto a alta velocidad por el espacio. Estrellas que salen del centro y se estiran en rayos (morado, rosa, verde). */
  if(kind==="galaxy")h=stars(N(8))+'<u class="hs-glow"></u>'+Array.from({length:N(22)},(_,i)=>`<b class="wp" style="--a:${Math.round(i*137.5)%360}deg;animation-delay:${-(i*.11)%1.6}s;animation-duration:${.9+i%5*.22}s;--c:${["#fff","#c084fc","#f472b6","#5eead4"][i%4]}"></b>`).join("");
  if(kind==="fireflies")h=Array.from({length:N(10)},(_,i)=>`<b class="ff" style="left:${gx(i)}%;top:${gy(i)}%;animation-delay:${-i*.7}s;animation-duration:${4+i%5*.9}s"></b>`).join("");
  if(kind==="nebula")h=stars(N(12))+'<u class="neb"></u><u class="neb n2"></u>';
  if(kind==="petals")h=Array.from({length:N(10)},(_,i)=>`<b class="pt" style="left:${gx(i)}%;animation-delay:${-i*.45}s;animation-duration:${4.5+i%4*1}s"></b>`).join("");
  if(kind==="golddust")h='<u class="gd-glow"></u>'+Array.from({length:N(22)},(_,i)=>`<b class="gd${i%4?"":" big"}" style="left:${gx(i)}%;animation-delay:${-i*.17}s;animation-duration:${1.4+i%5*.35}s"></b>`).join("")+Array.from({length:N(6)},(_,i)=>`<b class="glint" style="left:${gx(i+40)}%;top:${gy(i+40)}%;animation-delay:${-i*.4}s"></b>`).join("");
  if(kind==="aurora")h='<u class="au"></u><u class="au a2"></u><u class="au a3"></u><u class="au a4"></u>'+Array.from({length:N(7)},(_,i)=>`<b class="cur" style="left:${gx(i)}%;animation-delay:${-i*.31}s;animation-duration:${1.2+i%3*.4}s"></b>`).join("")+stars(N(8));
  if(kind==="embers")h=Array.from({length:N(10)},(_,i)=>`<b class="eb" style="left:${gx(i)}%;animation-delay:${-i*.35}s;animation-duration:${2.8+i%4*.8}s"></b>`).join("");
  return`<div class="bgl bgl-${kind}">${h}</div>`}
/* Llama 365 (galaxia): rayos que salen disparados desde la llama, como el fondo de hiperespacio. */
function warpHTML(){return`<div class="gwarp">${Array.from({length:18},(_,i)=>`<b style="--a:${Math.round(i*137.5)%360}deg;animation-delay:${-(i*.09)%1.2}s;animation-duration:${.8+i%4*.18}s;--c:${["#fff","#c084fc","#f472b6","#5eead4"][i%4]}"></b>`).join("")}</div>`}
/* Llama 200 (cósmica): anillos de aurora que giran y chispas en órbita. Llama 100 (dorada): estallido de destellos de oro. */
function orbitHTML(){return`<div class="gorbit"><u></u><u class="o2"></u><u class="o3"></u>${Array.from({length:10},(_,i)=>`<b style="--a:${i*36}deg;animation-delay:${-i*.13}s;--c:${["#22d3ee","#818cf8","#2dd4bf","#e0f2fe"][i%4]}"></b>`).join("")}</div>`}
function burstHTML(){return`<div class="gburst">${Array.from({length:18},(_,i)=>`<b class="${i%3?"":"sx"}" style="--a:${-80+(i*47)%160}deg;animation-delay:${-(i*.083)%1.5}s;animation-duration:${.9+i%4*.2}s"></b>`).join("")}</div>`}
const SPECIAL={galaxy:warpHTML,cosmic:orbitHTML,gold:burstHTML};
function fxHTML(e){
  if(e==="sparks")return Array.from({length:9},(_,i)=>`<s style="left:${28+(i*17)%46}%;animation-delay:${-i*.37}s;animation-duration:${2.2+i%3*.6}s"></s>`).join("");
  if(e==="halo")return'<u class="halo"></u>';
  if(e==="aura")return'<u class="ring"></u><u class="ring r2"></u><u class="ring r3"></u>';
  if(e==="glow")return'<u class="glow"></u>';return""}
function embersHTML(){return Array.from({length:16},(_,i)=>`<b style="left:${(i*23+7)%96}%;animation-delay:${-i*.55}s;animation-duration:${4.5+i%5*1.1}s"></b>`).join("")}

/* ---------- aplicar al Inicio y a toda la app ---------- */
function setVars(el,col){const c=col.c;["--f0","--f1","--f2","--i0","--i1","--fg","--acc"].forEach((k,i)=>el.style.setProperty(k,c[i]))}
function ensureAppBg(){if(built)return;const box=$("#appBg");if(!box)return;built=true;box.innerHTML=BGS.filter(b=>b.id!=="normal").map(b=>bgLayer(b.id,40).replace("bgl ","bgl app ")).join("")}
function apply(){const P_=P();if(!P_||!$("#streakCard"))return;const s=sel(),col=find(COLORS,s.color),card=$("#streakCard"),k=JSON.stringify(s)+days();
  setVars(card,col);card.dataset.flame=col.id;
  const fl=$("#skFlame");Object.keys(SPECIAL).forEach(k=>fl.classList.toggle(k,col.id===k));if(fl.dataset.sp!==col.id){fl.querySelectorAll(".gwarp,.gorbit,.gburst").forEach(x=>x.remove());if(SPECIAL[col.id])fl.insertAdjacentHTML("afterbegin",SPECIAL[col.id]());fl.dataset.sp=col.id}
  if(k!==lastKey){lastKey=k;
    $("#skFx").innerHTML=fxHTML(s.effect==="embers"?"":s.effect);$("#skFx").dataset.fx=s.effect;
    $("#skFxCard").innerHTML=s.effect==="embers"?embersHTML():"";
    $("#skBg").innerHTML=bgLayer(s.bg,40);$("#skBg").dataset.bg=s.bg}
  ensureAppBg();const on=s.all&&s.bg!=="normal";document.documentElement.dataset.bgall=on?"1":"";
  $$("#appBg .bgl").forEach(l=>l.classList.toggle("on",on&&l.classList.contains("bgl-"+s.bg)));
  card.classList.toggle("noown",on);const sw=$("#skAll");if(sw){sw.checked=s.all;const w=sw.closest(".sk-all");if(w)w.title=P().t("fl_bgall")+" · "+P().t("fl_bgall_d")}}

/* ---------- menú ---------- */
const T=(k,o)=>{let x=P().t(k);if(o)for(const a in o)x=x.replace("{"+a+"}",o[a]);return x};
function nextUnlock(d){const ds=[...COLORS,...EFFECTS,...BGS].map(x=>x.d).filter(x=>x>d).sort((a,b)=>a-b);if(!ds.length)return null;const n=ds[0];
  const c=COLORS.find(x=>x.d===n),b=BGS.find(x=>x.d===n),e=EFFECTS.find(x=>x.d===n);
  const parts=[c&&T("fl_flame_of",{n:T("fl_c_"+c.id+"_f")}),b&&T("fl_bg_of",{n:T("fl_b_"+b.id)}),e&&T("fl_e_"+e.id)].filter(Boolean);
  return{n:parts.join(" + "),d:n,svg:c?()=>flameSVG(c,"nx",true):null}}
function menuHTML(){const s=sel(),d=days(),col=find(COLORS,s.color),best=(P().sk()||{}).best||d;
  const lock='<span class="lk">🔒</span>';
  const tiles=COLORS.map(c=>{const lk=c.d>d,on=c.id===s.color,pct=Math.min(100,Math.round(d/c.d*100));
    return`<button class="ft${on?" on":""}${lk?" lock":""}" data-kind="color" data-id="${c.id}">${lk?lock:""}<i class="fi">${flameSVG(c,"t"+c.id,lk)}</i><b>${T("fl_c_"+c.id)}</b><small>${T("fl_day",{n:c.d})}</small>
      ${lk?`<div class="pb"><i style="width:${pct}%;background:${c.c[1]}"></i></div><small>${T("fl_prog",{a:d,b:c.d})}</small>`:`<small class="us${on?" ok":""}">${on?T("fl_inuse"):T("fl_use")}</small>`}</button>`}).join("");
  const fx=EFFECTS.map(e=>{const lk=e.d>d,on=e.id===s.effect;
    return`<button class="fr${on?" on":""}${lk?" lock":""}" data-kind="effect" data-id="${e.id}"><span class="fe fe-${e.id}"></span><div><b>${T("fl_e_"+e.id)}</b><small>${T("fl_e_"+e.id+"_d")}</small></div>
      <em>${lk?`🔒 ${T("fl_day",{n:e.d})}`:on?T("fl_inuse"):T("fl_use")}</em></button>`}).join("");
  const bgs=BGS.map(b=>{const lk=b.d>d,on=b.id===s.bg;
    return`<button class="fb${on?" on":""}${lk?" lock":""}" data-kind="bg" data-id="${b.id}"><div class="th">${bgLayer(b.id,0)}${lk?lock:""}</div><b>${T("fl_b_"+b.id)}</b>
      <small>${b.d?T("fl_day",{n:b.d}):T("fl_free")}${on?" · "+T("fl_inuse"):""}</small></button>`}).join("");
  const nx=nextUnlock(d),next=nx?`<div class="fnext"><small>${T("fl_next")}</small><div class="nrow"><i class="nic">${nx.svg?nx.svg():"✦"}</i><div class="nm"><b>${P().esc(nx.n)}</b><div class="pb"><i style="width:${Math.min(100,Math.round(d/nx.d*100))}%"></i></div></div><span>${T("fl_left",{n:nx.d-d})}</span></div></div>`:`<div class="fnext"><small>${T("fl_next")}</small><b>${T("fl_all")}</b></div>`;
  const mil=MILES.map(m=>`<div class="mi${d>=m?" on":""}"><i>${d>=m?"🏅":"🔒"}</i><small>${T("fl_m"+m)}</small></div>`).join("");
  const prevCard=`<div class="fprev" data-bg="${s.bg}" style="${col.c.map((v,i)=>["--f0","--f1","--f2","--i0","--i1","--fg","--acc"][i]+":"+v).join(";")}">${bgLayer(s.bg,40)}<div class="fpl fl-${s.effect}${SPECIAL[col.id]?" "+col.id:""}">${SPECIAL[col.id]?SPECIAL[col.id]():""}<div class="fx">${s.effect==="embers"?"":fxHTML(s.effect)}</div>${flameSVG(col,"pv")}</div>${s.effect==="embers"?`<div class="fxcard">${embersHTML()}</div>`:""}
    <h4>${T("fl_flame_of",{n:T("fl_c_"+col.id+"_f")})}</h4><small>${T("fl_e_"+s.effect)} · ${T("fl_b_"+s.bg)}</small></div>`;
  return`<div class="fhead"><div><h3>${T("fl_btn")}</h3><p>${T("fl_menu_d")} ${T("fl_best",{n:best})}</p></div><button class="ibtn" data-close aria-label="x">✕</button></div>
  <div class="fgrid"><div class="fleft">${prevCard}${next}<h5>${T("fl_hitos")}</h5><div class="mils">${mil}</div></div>
   <div class="fright"><h5>${T("fl_colors")}</h5><div class="ftiles">${tiles}</div>
    <div class="fbot"><div><h5>${T("fl_effects")}</h5><div class="fxl">${fx}</div></div>
     <div><h5>${T("fl_bgs")}</h5><div class="fbgs">${bgs}</div>
      </div></div></div></div>`}
function render(){const b=$("#flBox");if(!b)return;const top=b.scrollTop;b.innerHTML=menuHTML();b.scrollTop=top;
  const x=b.querySelector("[data-close]");if(x)x.onclick=()=>$("#dFlame").classList.remove("on");
}
async function save(patch){const P_=P();Object.assign(P_.S().config,patch);apply();render();const r=await P_.call("set_config",patch);if(r)P_.S().config=r.config;apply();render()}
function pick(kind,id){const d=days(),list=kind==="color"?COLORS:kind==="effect"?EFFECTS:BGS,it=find(list,id);
  if(it.d>d){P().toast(T("fl_locked",{n:it.d}));return}
  save({[kind==="color"?"flameColor":kind==="effect"?"flameEffect":"cardBg"]:id})}
function open(){render();P().openD("#dFlame")}
function init(){const b=$("#skMenu");if(b)b.onclick=open;const sw=$("#skAll");if(sw)sw.onchange=e=>save({bgAll:e.target.checked});
  const box=$("#flBox");if(box)box.addEventListener("click",e=>{const t=e.target.closest("[data-kind]");if(t)pick(t.dataset.kind,t.dataset.id)});
  apply()}
/* Un tema = color de llama + su fondo de pareja (mismo orden que COLORS y BGS). */
const themes=()=>COLORS.map((c,i)=>({id:c.id,d:c.d,bg:BGS[i].id,c:c.c}));
const theme=id=>themes().find(x=>x.id===id)||themes()[0];
window.FLAME={init,apply,open,themes,theme,bg:(id,n=40)=>bgLayer(theme(id).bg,n),svg:(id,uid)=>flameSVG(find(COLORS,id),uid),render:()=>{apply();if($("#dFlame").classList.contains("on"))render()},days};
})();
/* Avanzado (v1.7.0): estadísticas de uso, Compartir resumen, privacidad, rendimiento y datos. Todo local. */
(()=>{
const P=()=>window.FP,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=(k,o)=>{let x=P().t(k);if(o)for(const a in o)x=x.replace("{"+a+"}",o[a]);return x};
const RANGES=["today","week","month","year","total"];
let U=null,PRIV=null,rangeBusy=0;
const loc=()=>P().lang()==="en"?"en-US":"es-PE";
const dur=s=>P().fmtDur(s);
const short=s=>s<=0?"0":s<3600?Math.round(s/60)+"m":(Math.round(s/360)/10)+"h";
const dayOf=k=>new Date(k+"T12:00:00");
function label(p,rng,i,n){const d=p.key.length>7?dayOf(p.key):new Date(p.key+"-15T12:00:00");
  if(rng==="today"||rng==="week")return(P().t("sk_days_l")||[])[(d.getDay()+6)%7]||"";
  if(rng==="month")return(i%5===4||i===n-1)?String(d.getDate()):"";
  return d.toLocaleDateString(loc(),{month:"short"}).replace(".","").slice(0,rng==="year"?1:3).toUpperCase()}
function pointName(p,rng){const d=p.key.length>7?dayOf(p.key):new Date(p.key+"-15T12:00:00");
  if(p.key.length>7)return rng==="week"||rng==="today"?d.toLocaleDateString(loc(),{weekday:"short"}).replace(".",""):d.toLocaleDateString(loc(),{day:"numeric",month:"short"}).replace(".","");
  return d.toLocaleDateString(loc(),{month:"short",year:"numeric"}).replace(".","")}
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);

/* ---------- estadísticas ---------- */
function lineChart(u,rng,mx,n){const W=100,H=100,top=14,pts=u.series.map((p,i)=>[n>1?i/(n-1)*W:W/2,H-(p.seconds/mx)*(H-top)]);
  const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join(" ");
  const dots=pts.map((p,i)=>{const s=u.series[i],pk=i===u.peak;return (pk||n<=14)?`<i class="ld${pk?" pk":""}${s.today?" td":""}" style="left:${p[0]}%;top:${p[1]}%" title="${P().esc(cap(pointName(s,rng)))} · ${dur(s.seconds)}"></i>`:""}).join("");
  const pk=pts[u.peak],ps=u.series[u.peak];
  const tip=ps&&ps.seconds?`<span class="ltip" style="left:${pk[0]}%;top:${pk[1]}%">${P().esc(cap(pointName(ps,rng)))} · ${dur(ps.seconds)}</span>`:"";
  const labs=u.series.map((p,i)=>`<small style="left:${pts[i][0]}%">${label(p,rng,i,n)}</small>`).join("");
  return `<div class="lplot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#lg)"/><path d="${d}" fill="none" stroke="#f4f4f5" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>${dots}${tip}</div><div class="llabs">${labs}</div>`}
function renderStats(){if(!$("#uRange"))return;const u=U,rng=(u&&u.range)||P().S().config.usageRange||"week";
  $$("#uRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng));
  if(!u){return}
  ["#uTiles","#uChart","#uGames","#uArtists"].forEach(x=>window.FPSK&&FPSK.skDone(x));
  const pct=u.prevSeconds>0?Math.round((u.presenceSeconds-u.prevSeconds)/u.prevSeconds*100):null;
  const lead=u.artists[0];
  $("#uTiles").innerHTML=`<div class="ut"><small>${T("us_presence")}</small><b class="g">${u.presenceSeconds?dur(u.presenceSeconds):"0 min"}</b>${pct===null?"":`<em>${T("us_vs_prev",{p:(pct>0?"+":"")+pct+"%"})}</em>`}</div>
   <div class="ut"><small>${T("us_games")}</small><b>${u.gamesCount}</b><em>${u.gamesCount?dur(u.gamesTotal):""}</em></div>
   <div class="ut"><small>${T("us_songs")}</small><b class="p">${u.plays}</b><em>${lead?T("us_plays_lead",{a:P().esc(lead.name)}):""}</em></div>
   <div class="ut"><small>${T("us_streak")}</small><b class="y">${u.streak.current===1?T("us_day1"):T("us_days",{n:u.streak.current})}</b><em>${T("us_streak_d")}</em></div>`;
  $("#uChartT").textContent=T("us_chart")+" "+T(rng==="year"||rng==="total"?"us_chart_month":"us_chart_day");
  const mx=Math.max(1,...u.series.map(p=>p.seconds)),n=u.series.length;
  $("#uChart").className="uchart line";
  $("#uChart").innerHTML=u.presenceSeconds?lineChart(u,rng,mx,n):`<p class="gempty">${T("us_empty_chart")}</p>`;
  const gi=(url,name)=>/^(https:\/\/|data:image\/|img\/demo\/)/.test(url||"")?`<img src="${P().esc(url)}" alt="" onerror="this.remove()">`:P().esc((name||"?").trim().charAt(0).toUpperCase());
  $("#uGames").innerHTML=u.games.length?u.games.slice(0,5).map(g=>`<div class="glist big"><div class="gi">${gi(g.icon,g.name)}</div><div class="gt"><b>${P().esc(g.name)}</b><small>${g.sessions} ${T(g.sessions===1?"g_session":"g_sessions")}</small></div><div class="gr"><span class="gh2">${dur(g.seconds)}</span></div></div>`).join(""):`<p class="gempty">${T("us_empty_g")}</p>`;
  $("#uArtists").innerHTML=u.artists.length?u.artists.slice(0,5).map(a=>`<div class="glist big"><div class="gi round">${a.img&&/^data:image\//.test(a.img)?`<img src="${P().esc(a.img)}" alt="">`:P().esc((a.name||"?").charAt(0).toUpperCase())}</div><div class="gt"><b>${P().esc(a.name)}</b><small>${a.plays===1?P().t("mus_play"):T("us_plays_n",{n:a.plays})}</small></div><div class="gr"><span class="gh2 pk">${dur(a.seconds)}</span></div></div>`).join(""):`<p class="gempty">${T("us_empty_a")}</p>`;
  $$("#shRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng))}
async function load(rng){const k=++rangeBusy,api=P().api(),r=api?await P().call("get_usage",rng):mockUsage(rng||P().S().config.usageRange||"week");
  if(k!==rangeBusy||!r)return;U=r;P().S().config.usageRange=r.range;renderStats();if($("#dShare").classList.contains("on"))drawShare()}
function mockUsage(rng){const n=rng==="month"?30:rng==="year"?12:rng==="total"?14:7,now=new Date(),s=[];
  for(let i=n-1;i>=0;i--){const d=new Date(now);if(n===12||n===14)d.setMonth(d.getMonth()-i,15);else d.setDate(d.getDate()-i);
    const k=(n===12||n===14)?d.toISOString().slice(0,7):d.toISOString().slice(0,10);s.push({key:k,seconds:Math.round(3600*(1.5+((i*37)%7)*1.1)),today:i===0})}
  const pk=s.reduce((a,p,i)=>p.seconds>s[a].seconds?i:a,0),tot=s.reduce((a,p)=>a+p.seconds,0);
  const art=(n,h)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="hsl(${h},65%,52%)"/><text x="32" y="43" text-anchor="middle" font-family="Segoe UI" font-weight="700" font-size="30" fill="#fff">${n}</text></svg>`);
  return{range:rng,start:s[0].key,end:s[n-1].key,presenceSeconds:tot,prevSeconds:Math.round(tot*.89),series:s,peak:pk,
   games:[["Counter-Strike 2",11,50700,30],["Hollow Knight: Silksong",5,24000,350],["ROBLOX",2,7800,210]].map(g=>({name:g[0],sessions:g[1],seconds:g[2],icon:art(g[0][0],g[3])})),gamesTotal:82500,gamesCount:6,
   artists:[["IVE",171,39720,200],["aespa",149,35280,270],["NewJeans",40,9060,160]].map(a=>({name:a[0],plays:a[1],seconds:a[2],img:art(a[0][0],a[3])})),musicTotal:84000,plays:412,streak:{current:9,best:12}}}
/* ---------- Compartir resumen (imagen dibujada en el PC con canvas) ---------- */
const loadImg=u=>new Promise(res=>{if(!u||!/^(https:\/\/|data:image\/|img\/)/.test(u))return res(null);const i=new Image();let done=false;const f=v=>{if(!done){done=true;res(v)}};
  i.crossOrigin="anonymous";i.onload=()=>f(i);i.onerror=()=>f(null);setTimeout(()=>f(null),2500);i.src=u});
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const hue=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return h};
function niceMax(sec){const u=sec<3600*1.5?60:3600,v=sec/u,steps=[1,2,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100,150,200,300,500],m=steps.find(x=>x>=v)||Math.ceil(v);return{unit:u,max:m*u}}
let drawTok=0;
async function drawShare(){const u=U;if(!u)return;const tok=++drawTok,cfg=P().S().config,hideG=!!cfg.shareHideGames,hideA=!!cfg.shareHideArtists,showSk=cfg.shareStreak!==false;
  const games=u.games.slice(0,3),arts=u.artists.slice(0,3);
  const [gi,ai,logo]=await Promise.all([Promise.all(games.map(g=>hideG?null:loadImg(g.icon))),Promise.all(arts.map(a=>hideA?null:loadImg(a.img))),loadImg("img/logo.png")]);
  if(tok!==drawTok)return;
  const W=750,M=24,pad=40,row=84,empty=!u.presenceSeconds&&!games.length&&!arts.length;
  const H=pad+84+26+96+34+200+(games.length?58+games.length*row:0)+(arts.length?58+arts.length*row:0)+70;
  const cv=$("#shCanvas"),S=2;cv.width=(W+M*2)*S;cv.height=(H+M*2)*S;const c=cv.getContext("2d");c.scale(S,S);
  const F=(w,sz)=>`${w} ${sz}px "Segoe UI",system-ui,sans-serif`;
  c.fillStyle="#0f0f11";c.fillRect(0,0,W+M*2,H+M*2);rr(c,M,M,W,H,36);c.fillStyle="#1b1b1e";c.fill();c.lineWidth=1.5;c.strokeStyle="#2d2d32";c.stroke();
  c.save();c.translate(M,M);let y=pad;
  /* cabecera */
  if(logo){c.save();rr(c,pad,y,56,56,13);c.clip();c.drawImage(logo,pad,y,56,56);c.restore()}
  const rng=u.range,d1=dayOf(u.start),d2=dayOf(u.end),L=loc();
  const opt={day:"numeric",month:"short"};let sub;
  if(rng==="today")sub=d2.toLocaleDateString(L,{...opt,year:"numeric"});
  else if(rng==="total")sub=cap(d1.toLocaleDateString(L,{month:"short",year:"numeric"}))+" – "+cap(d2.toLocaleDateString(L,{month:"short",year:"numeric"}));
  else sub=d1.toLocaleDateString(L,d1.getFullYear()===d2.getFullYear()&&d1.getMonth()===d2.getMonth()?{day:"numeric"}:opt)+" – "+d2.toLocaleDateString(L,{...opt,year:"numeric"});
  c.fillStyle="#ececef";c.font=F("700",26);c.textBaseline="alphabetic";c.fillText(T("sh_title_"+rng),pad+72,y+25);c.fillStyle="#8c8c95";c.font=F("400",17);c.fillText(sub.replace(/\./g,""),pad+72,y+52);
  y+=84+26;
  /* cifras */
  c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("us_presence"),pad,y);c.fillStyle="#6fcf97";c.font=F("800",50);c.fillText(u.presenceSeconds?dur(u.presenceSeconds):"0 min",pad,y+54);
  if(showSk){c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("us_streak"),W*.62,y);c.fillStyle="#e8b35a";c.font=F("800",50);c.fillText(u.streak.current===1?T("us_day1"):T("us_days",{n:u.streak.current}),W*.62,y+54)}
  y+=96+34;
  /* gráfica lineal con etiqueta fija en el pico y escala de horas */
  const gx=pad+38,gw=W-pad*2-38-10,gy=y+34,gh=118,pts=u.series,n=pts.length,{unit,max}=niceMax(Math.max(...pts.map(p=>p.seconds),1));
  c.font=F("400",14);c.textAlign="left";
  [0,.5,1].forEach(f=>{const yy=gy+gh-f*gh;c.setLineDash([4,5]);c.strokeStyle="#2d2d32";c.lineWidth=1;c.beginPath();c.moveTo(gx,yy);c.lineTo(gx+gw,yy);c.stroke();c.setLineDash([]);
    const v=max*f/unit;c.fillStyle="#8c8c95";c.fillText((Number.isInteger(v)?v:Math.round(v*10)/10)+(unit===60?"m":"h"),pad,yy+5)});
  if(n>0){const px=i=>gx+(n===1?gw/2:i*gw/(n-1)),py=s=>gy+gh-s/max*gh;
    const g=c.createLinearGradient(0,gy,0,gy+gh);g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(1,"rgba(255,255,255,0)");
    c.beginPath();c.moveTo(px(0),gy+gh);pts.forEach((p,i)=>c.lineTo(px(i),py(p.seconds)));c.lineTo(px(n-1),gy+gh);c.closePath();c.fillStyle=g;c.fill();
    c.beginPath();pts.forEach((p,i)=>i?c.lineTo(px(i),py(p.seconds)):c.moveTo(px(i),py(p.seconds)));c.strokeStyle="#f4f4f5";c.lineWidth=3;c.lineJoin="round";c.stroke();
    if(n<=14)pts.forEach((p,i)=>{if(i===u.peak)return;c.beginPath();c.arc(px(i),py(p.seconds),5,0,7);c.fillStyle="#1b1b1e";c.fill();c.lineWidth=2.5;c.strokeStyle="#f4f4f5";c.stroke()});
    c.textAlign="center";c.fillStyle="#8c8c95";c.font=F("400",14);pts.forEach((p,i)=>{const t=label(p,rng,i,n);if(t)c.fillText(t,px(i),gy+gh+26)});
    if(u.peak>=0){const p=pts[u.peak],x=px(u.peak),yy=py(p.seconds);c.strokeStyle="#9a9aa3";c.lineWidth=1.5;c.beginPath();c.moveTo(x,yy);c.lineTo(x,gy+gh);c.stroke();
      c.beginPath();c.arc(x,yy,8,0,7);c.fillStyle="#e4e4e7";c.fill();
      const tx=cap(pointName(p,rng))+" · "+dur(p.seconds);c.font=F("600",16);const tw=c.measureText(tx).width+26;let bx=Math.max(gx-4,Math.min(gx+gw-tw+4,x-tw/2));
      rr(c,bx,yy-50,tw,32,16);c.fillStyle="#f4f4f5";c.fill();c.fillStyle="#18181b";c.textAlign="left";c.fillText(tx,bx+13,yy-28)}}
  c.textAlign="left";y+=200;
  const list=(title,items,imgs,hide,kind)=>{if(!items.length)return;c.fillStyle="#8c8c95";c.font=F("500",15);c.save();c.letterSpacing="2px";c.fillText(title,pad,y);c.restore();y+=22;
    items.forEach((it,i)=>{const cy=y+i*row,nm=hide?T(kind==="g"?"sh_game_n":"sh_artist_n",{n:i+1}):it.name,img=imgs[i],ax=pad,s=60;
      c.save();kind==="g"?rr(c,ax,cy,s,s,14):(c.beginPath(),c.arc(ax+s/2,cy+s/2,s/2,0,7));c.clip();
      if(img)c.drawImage(img,ax,cy,s,s);else{const gr=c.createLinearGradient(ax,cy,ax+s,cy+s),h=hue(nm);gr.addColorStop(0,`hsl(${h},68%,58%)`);gr.addColorStop(1,`hsl(${(h+50)%360},62%,36%)`);c.fillStyle=gr;c.fillRect(ax,cy,s,s);
        c.fillStyle="rgba(255,255,255,.92)";c.font=F("700",28);c.textAlign="center";c.fillText((hide?String(i+1):nm.trim().charAt(0).toUpperCase()),ax+s/2,cy+s/2+10)}c.restore();c.textAlign="left";
      c.fillStyle="#ececef";c.font=F("700",22);c.fillText(nm,pad+76,cy+26);c.fillStyle="#8c8c95";c.font=F("400",17);
      c.fillText(kind==="g"?`${it.sessions} ${P().t(it.sessions===1?"g_session":"g_sessions")}`:(it.plays===1?P().t("mus_play"):T("us_plays_n",{n:it.plays})),pad+76,cy+52);
      c.textAlign="right";c.fillStyle=kind==="g"?"#8fb4ff":"#ff7b93";c.font=F("700",22);c.fillText(dur(it.seconds),W-pad,cy+38);c.textAlign="left"});
    y+=items.length*row+36};
  list(T("sh_top_games"),games,gi,hideG,"g");list(T("sh_top_artists"),arts,ai,hideA,"a");
  if(empty){c.fillStyle="#8c8c95";c.font=F("400",18);c.textAlign="center";c.fillText(T("sh_empty"),W/2,y-10);c.textAlign="left"}
  c.textAlign="center";c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("sh_made"),W/2,H-30);c.restore()}
function openShare(){P().openD("#dShare");drawShare()}
const dataUrl=()=>$("#shCanvas").toDataURL("image/png");
function fileName(){const u=U||{};return`FreePresence-${u.range||"resumen"}-${(u.end||"").replace(/-/g,"")}.png`}
async function shCopy(){const api=P().api();if(!api){try{const b=await new Promise(r=>$("#shCanvas").toBlob(r));await navigator.clipboard.write([new ClipboardItem({"image/png":b})]);P().toast(T("sh_copied"))}catch(e){P().toast(T("sh_copy_fail"))}return}
  const r=await P().call("copy_png",dataUrl());P().toast(r&&r.ok?T("sh_copied"):T("sh_copy_fail"))}
async function shSave(){if(!P().api()){const a=document.createElement("a");a.href=dataUrl();a.download=fileName();a.click();return}
  const r=await P().call("save_png",dataUrl(),fileName());if(r&&r.ok)P().toast(T("sh_saved"));else if(r&&!r.cancelled)P().toast(T("sh_copy_fail"))}

/* ---------- privacidad por juego ---------- */
async function loadPriv(){const api=P().api(),r=api?await P().call("get_game_names"):[{name:"Counter-Strike 2",icon:""},{name:"Hollow Knight: Silksong",icon:""},{name:"ROBLOX",icon:""}];if(r){PRIV=r;renderPriv()}}
function renderPriv(){const box=$("#prGames");if(!box)return;const map=P().S().config.gamePrivacy||{},seen=new Set(),names=[];
  (PRIV||[]).forEach(g=>{const k=g.name.toLowerCase();if(!seen.has(k)){seen.add(k);names.push(g)}});
  Object.keys(map).forEach(k=>{if(!seen.has(k)){seen.add(k);names.push({name:k,icon:""})}});
  names.sort((a,b)=>(map[b.name.toLowerCase()]?1:0)-(map[a.name.toLowerCase()]?1:0));
  box.innerHTML=names.length?names.map(g=>{const v=map[g.name.toLowerCase()]||"",ic=/^(https:\/\/|data:image\/)/.test(g.icon||"")?`<img src="${P().esc(g.icon)}" alt="" onerror="this.remove()">`:P().esc(g.name.trim().charAt(0).toUpperCase());
    return`<div class="prow"><div class="gi">${ic}</div><b>${P().esc(g.name)}</b><select data-pg="${P().esc(g.name)}"><option value=""${v?"":" selected"}>${T("pr_g_normal")}</option><option value="anon"${v==="anon"?" selected":""}>${T("pr_g_anon")}</option><option value="hide"${v==="hide"?" selected":""}>${T("pr_g_hide")}</option></select></div>`}).join(""):`<p class="gempty">${T("pr_g_empty")}</p>`}
async function setPriv(name,v){const cfg=P().S().config,map={...(cfg.gamePrivacy||{})},k=name.toLowerCase();if(v)map[k]=v;else delete map[k];cfg.gamePrivacy=map;renderPriv();
  const r=await P().call("set_config",{gamePrivacy:map});if(r)P().S().config=r.config;P().schedulePreview()}


/* ---------- tarjeta Privacidad: estado de las fuentes y acciones ---------- */
function renderPv(){const box=$("#pvList");if(!box)return;const S=P().S(),c=S.config||{},rt=S.runtime||{};
  const rows=[["pv_s_games",T("pv_on"),1],["pv_s_steam",c.steamConnected?T("wl_conn"):T("pv_off"),c.steamConnected],["pv_s_epic",T("pv_local"),1],["pv_s_music",T("pv_on"),1],["pv_s_dc",rt.discord?T("wl_conn"):T("wl_noconn"),rt.discord]];
  box.innerHTML=rows.map(r=>`<div class="pv-row"><span>${T(r[0])}</span><span class="chip${r[2]?" on":""}">${r[1]}</span></div>`).join("")}
function privAction(k){if(k==="policy")P().call("open_url",(P().S().repoUrl||"https://github.com/xaowikuku-dev/FreePresence")+"/blob/main/PRIVACIDAD.md");
  if(k==="folder")P().call("open_data_folder");
  if(k==="wipe")P().confirmBox(T("pv_wipe_q"),async()=>{{const c=P().S().config;if(c.rankJoined||c.onlineCounter)await P().call("rank_set","delete")};await P().call("clear_game_stats");await P().call("clear_music_stats");await P().call("clear_lyrics");
    const r=await P().call("reset_config");if(r){P().S().config=r.config;P().applyAll()}P().toast(T("pv_wipe_ok"));load()})}
/* ---------- rendimiento y datos ---------- */
function renderPerf(){const sec=+P().S().config.updateSeconds||5;$$("#pfOpts [data-sec]").forEach(b=>b.classList.toggle("on",+b.dataset.sec===sec))}
async function dataAction(kind){const api=P().api();if(!api){P().toast(T("dt_export_ok"));return}
  if(kind==="export"){const r=await P().call("export_backup");if(!r||r.cancelled)return;P().toast(r.ok?T("dt_export_ok"):r.error==="nodata"?T("dt_export_nodata"):T("dt_export_fail"))}
  if(kind==="import")P().confirmBox(T("dt_import_q"),async()=>{const r=await P().call("import_backup");if(!r||r.cancelled)return;
    if(r.ok){P().S().config=r.config;P().applyAll();P().toast(T("dt_import_ok"));load();loadPriv()}
    else P().toast(r.error==="corrupt"?T("dt_import_corrupt"):r.error==="notbackup"||r.error==="notzip"?T("dt_import_bad"):T("dt_import_fail"))});
  if(kind==="report"){const t=await P().call("diagnostics");try{await navigator.clipboard.writeText(t||"");P().toast(T("dt_report_ok"))}catch(e){P().toast(T("sh_copy_fail"))}}
  if(kind==="folder")P().call("open_logs_folder")}

function wire(){
  $("#uRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#shRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#btnShare").onclick=openShare;$("#shCopy").onclick=shCopy;$("#shSave").onclick=shSave;
  ["shareHideGames","shareHideArtists","shareStreak"].forEach(k=>$(`[data-k="${k}"]`).addEventListener("change",()=>setTimeout(drawShare,420)));
  $("#prGames")&&$("#prGames").addEventListener("change",e=>{const s=e.target.closest("[data-pg]");if(s)setPriv(s.dataset.pg,s.value)});
  $("#prAdd")&&$("#prAdd").addEventListener("keydown",e=>{if(e.key==="Enter"){const v=e.target.value.trim();if(v){e.target.value="";setPriv(v,"anon")}}});
  $("#pfOpts").onclick=async e=>{const b=e.target.closest("[data-sec]");if(!b)return;P().S().config.updateSeconds=+b.dataset.sec;renderPerf();const r=await P().call("set_config",{updateSeconds:+b.dataset.sec});if(r)P().S().config=r.config;renderPerf()};
  $$("[data-pv]").forEach(b=>b.onclick=()=>privAction(b.dataset.pv));
  $$("[data-act]").forEach(b=>b.onclick=()=>dataAction(b.dataset.act))}
let wired=false;
function show(){if(!wired){wired=true;wire()}renderPerf();renderPv();load(P().S().config.usageRange);loadPriv()}
window.ADV={show,render:()=>{renderStats();renderPriv();renderPv();renderPerf();if($("#dShare")&&$("#dShare").classList.contains("on"))drawShare()}};
})();
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S={config:{ui:{}},runtime:{}},lang="es",api=null,pvTimer=null,saveTimer=null,booted=false;
const t=k=>(I18N[lang]||I18N.es)[k]??k;
/* skeletons: se pintan al abrir y se funden (200 ms) cuando llega el primer dato real */
const SKR=n=>Array(n).fill('<div class="skr"><i class="sk-b c"></i><div><i class="sk-b l"></i><i class="sk-b s"></i></div><i class="sk-b r"></i></div>').join("");
function skFill(sel,h){const e=$(sel);if(e&&!e.children.length){e.dataset.sk="1";e.innerHTML=h}}
const SK_T0=performance.now();/* al abrir la app el esqueleto dura 1 s fijo; luego se funde apenas llegan los datos */
function skWait(fn){const r=1000-(performance.now()-SK_T0);if(r>0){setTimeout(fn,r);return true}return false}
function skDone(sel){if(skWait(()=>skDone(sel)))return;const e=typeof sel==="string"?$(sel):sel;if(!e)return;e.classList.remove("skt");if(!e.dataset.sk)return;delete e.dataset.sk;e.classList.remove("rv");void e.offsetWidth;e.classList.add("rv")}
function skInit(){skFill("#kv",'<div class="sk-kv">'+Array(8).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#mArtists",SKR(5));skFill("#mRecent",SKR(5));skFill("#gHist",SKR(5));
  skFill("#uTiles",'<div class="sk-tiles">'+Array(4).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#uChart",'<i class="sk-b sk-chart"></i>');skFill("#uGames",SKR(3));skFill("#uArtists",SKR(3));
  const dc=$("#card .dc");if(dc&&!dc.querySelector(".skpv"))dc.insertAdjacentHTML("beforeend",'<div class="skpv"><i class="sk-b a"></i><div><i class="sk-b l"></i><i class="sk-b m"></i><i class="sk-b s"></i></div></div>')}
function pvDone(){if(skWait(pvDone))return;const c=$("#card");if(!c||!c.classList.contains("skl"))return;c.classList.remove("skl");const p=c.querySelector(".skpv");if(p)p.remove();const dc=c.querySelector(".dc");if(dc){dc.classList.remove("rv");void dc.offsetWidth;dc.classList.add("rv")}}
window.FPSK={skDone,skInit};
const MOOD_IMG={hello:"clawd_feliz",subagents:"clawd_estrellas",working:"clawd_programacion",idle:"clawd_durmiendo",open:"clawd_vebien",web:"clawd_conlentes"};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LOC=()=>lang==="en"?"en-US":"es-PE";
const call=async(n,...a)=>{try{return api?await api[n](...a):null}catch(e){return null}};
function toast(m,ms){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),ms||1800)}
const httpsUrl=u=>/^(https:\/\/|data:image\/)/.test(u||"");
const gIcon=(url,name)=>httpsUrl(url)||/^data:image\//.test(url||"")?`<img src="${esc(url)}" alt="" onerror="this.remove()">`:esc((name||"?").trim().charAt(0).toUpperCase());
/* solo copia de desarrollo (capturas): imágenes de ejemplo dibujadas en SVG */
const mockArt=(ch,h)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,58%)"/><stop offset="1" stop-color="hsl(${(h+50)%360},65%,34%)"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><text x="32" y="43" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="700" font-size="32" fill="#fff" fill-opacity=".92">${ch}</text></svg>`);
function fmtDur(sec){sec=Math.floor(sec||0);if(sec<60)return t("g_less_min");const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?`${h} ${t("g_h")}${m?" "+m+" "+t("g_m"):""}`:`${m} ${t("g_m")}`}
function fmtAgo(ts){const d=Date.now()/1000-ts;if(d<90)return t("g_just_now");if(d<3600)return t("g_ago_min").replace("{n}",Math.round(d/60));if(d<86400)return t("g_ago_h").replace("{n}",Math.round(d/3600));return t("g_ago_d").replace("{n}",Math.round(d/86400))}
function applyI18n(){document.documentElement.lang=lang;renderBadges();
  $$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$("[data-ph]").forEach(e=>e.placeholder=t(e.dataset.ph));
  $("#vars").innerHTML=(VARS_L[lang]||VARS_L.es).map(v=>`<tr><td>${v[0]}</td><td>${v[1]}</td></tr>`).join("");
  $("#gVars").innerHTML=(VARS_G[lang]||VARS_G.es).map(v=>`<tr data-var="${v[0]}" title="${esc(t("g_var_add"))}"><td>${v[0]}</td><td>${esc(v[1])}</td></tr>`).join("");
  $("#btnSettings").title=t("settings");$("#btnSupport").title=t("support");$("#btnBell").title=t("ntf_title");ntfRender();$("#btnHelp").title=t("help");$("#ghours").title=t("gh_tip");setVersionLabel();if($("#plats")&&S.config)renderPlats();renderGameStats();renderMusicStats();renderStreak();fitHeader();movePill(false);renderState();renderHours();if(window.ADV)ADV.render();if(window.FLAME)FLAME.render();if(window.UIMG)UIMG.render()}
function applyUi(){const u=S.config.ui||{};lang=u.lang||"es";
  document.documentElement.dataset.theme=u.theme||"gray";document.documentElement.dataset.motion=u.motion||"full";
  document.documentElement.style.setProperty("--z",u.scale||"1");fitHeader();
  const mark=(id,v)=>$$(id+" [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==String(v)));
  mark("#oLang",lang);mark("#oScale",u.scale||"1");mark("#oTheme",u.theme||"gray");mark("#oMotion",u.motion||"full")}
function bindFields(){$$("[data-k]").forEach(el=>{const k=el.dataset.k,v=S.config[k];if(document.activeElement===el)return;
  if(el.type==="checkbox")el.checked=!!v;else el.value=v??""});if(window.UIMG)UIMG.render()}
function formValues(){const o={};$$("[data-k]").forEach(el=>{const k=el.dataset.k;
  o[k]=el.type==="checkbox"?el.checked:(el.dataset.num?Number(el.value):el.value)});return o}
/* Los ajustes de sonido no cambian lo que muestra Discord: no rehacen la vista previa (que elige ejemplos al azar). */
function onEdit(e){const k0=e&&e.target&&e.target.dataset.k,hk=k0==="onlineCounter",gt=k0==="showGameTotal",pv=!/^sound/.test(k0||"");
  /* el mismo ajuste puede estar en dos sitios (contador): se mueven juntos, o ganaría el último */
  if(k0)$$(`[data-k="${k0}"]`).forEach(x=>{if(x!==e.target){if(x.type==="checkbox")x.checked=e.target.checked;else x.value=e.target.value}});
  clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{const r=await call("set_config",formValues());if(r)S.config=r.config;if(pv)schedulePreview();if(hk){loadHours();rkCard()};if(gt)loadGameStats(true)},350);if(pv)schedulePreview()}
function schedulePreview(){clearTimeout(pvTimer);pvTimer=setTimeout(renderPreview,120)}
function assetUrl(){return null}
/* Vista previa viva: con nada que mostrar, alterna (con desvanecido) ejemplos reales: tus juegos con logo y horas, tu última canción */
let EXS=[],EXI=0,exTimer=null,EXMETA=null;
function paintAct(a,r,empty){
  $("#card").querySelector(".dc").style.display=empty?"none":"";
  $("#dcT").textContent=empty?"":a.activity_type==2?t("at2"):t("playing");$("#dcN").textContent=empty?"":a.name||"FreePresence";$("#dcD").textContent=a.details||"";$("#dcS").textContent=a.state||"";const bt=$("#dcB"),b0=(a.buttons||[])[0];bt.hidden=!b0||empty;bt.textContent=b0?b0.label:"";
  const el=$("#dcE");el.textContent=a.start&&!a.end?"00:"+String(Math.max(0,Math.floor((Date.now()/1000-a.start)%3600/60))).padStart(2,"0")+" min":"";
  /* la imagen por defecto de la app se dibuja con la copia local (se ve aunque no haya internet) */
  const web=u=>u==="https://claude-presence.willig.workers.dev/img/freepresence.png"?"img/logo.png":u==="https://claude-presence.willig.workers.dev/img/sin_portada.png"?"img/sin_portada.png":u==="https://claude-presence.willig.workers.dev/img/sin_actividad.png"?"img/sin_actividad.png":/\/img\/anionuevo(_logo)?\.png(\?v=\d+)?$/.test(u||"")?"img/"+u.split("/").pop().split("?")[0]:/^img\/demo\/[\w.]+$/.test(u||"")?u:/^(https:\/\/|data:image\/)/.test(u||"")?u.replace(/[()"'\\]/g,encodeURIComponent):"";
  const big=$("#dcBig"),bu=web(a.large_image);big.style.cssText=empty?"display:none":bu?`background:#1f1a17 url("${bu}") center/cover no-repeat`:a.large_image==="claude"?"background:#1f1a17 url(img/claude_logo.png) center/62% no-repeat;image-rendering:pixelated":"background:#1f1a17 url(img/logo.png) center/cover no-repeat";big.title=a.large_text||"";
  const sm=$("#dcSm"),su=web(a.small_image);sm.style.cssText=su?`background:#1f1a17 url("${su}") center/cover no-repeat`:a.small_image?`background:#1f1a17 url(img/${MOOD_IMG[r.mood]||"clawd_vebien"}.png) center/80% no-repeat`:"display:none"}
function stopExamples(){clearInterval(exTimer);exTimer=null;EXS=[];if(EXMETA){EXMETA=null;renderKv()}$("#card").querySelector(".dc").classList.remove("fade")}
function startExamples(list){const same=EXS.length===list.length&&exTimer;EXS=list;if(!same)EXI=0;const cur=EXS[EXI%EXS.length];paintAct(cur.activity,cur,false);EXMETA=cur.meta||null;renderKv();
  if(EXS.length>1&&!exTimer)exTimer=setInterval(()=>{if(document.hidden||!EXS.length)return;const dc=$("#card").querySelector(".dc");dc.classList.add("fade");
    setTimeout(()=>{if(!EXS.length)return;EXI=(EXI+1)%EXS.length;const c=EXS[EXI];paintAct(c.activity,c,false);EXMETA=c.meta||null;renderKv();dc.classList.remove("fade")},380)},4500)}
async function renderPreview(){try{await renderPreview0()}finally{pvDone()}}
async function renderPreview0(){const r=await call("preview",formValues())||mockPreview();
  const where=$("#card").parentNode.id,custom=where==="pvCustom",games=where==="pvGames",gp=r.gamePreview||{};
  /* Inicio: si Discord no muestra nada se alternan ejemplos reales (o, sin historial, la tarjeta queda vacía con el aviso). Personalizar: se ve cómo quedaría tu texto propio.
     Juegos: el juego abierto (o uno de ejemplo) con tus ajustes de juego. */
  const ex=!games&&!custom&&!r.activity&&r.examples&&r.examples.length?r.examples:null;
  if(ex){startExamples(ex);$("#dcNote").textContent=t(r.empty==="hidden"?"pv_ex_hidden_note":"pv_ex_note");return}
  stopExamples();
  const empty=games?!gp.activity:!r.activity&&!(custom&&r.ownPreview);
  const a=games?(gp.activity||{}):(r.activity||(custom&&r.ownPreview)||{});
  paintAct(a,r,empty);
  const why=r.empty||(r.hidden?"hidden":"");
  if(games){$("#dcNote").textContent=r.empty==="paused"?t("pv_paused"):$('[data-k="freeGames"]').checked===false?t("g_pv_off"):gp.hidden?t("g_pv_hidden"):gp.sample?t("g_pv_sample"):t("g_pv_real");return}
  $("#dcNote").textContent=why==="paused"?t("pv_paused"):why==="dnd"?t("pv_dnd"):why==="hidden"?t("conn_pv_hidden"):why==="nothing"?t(custom?"own_off":"pv_none"):r.ownOff?t("own_off"):r.own?t("own_note"):""}
let DEMO=false;
function mockPreview(){const f=formValues(),a={activity_type:f.activityType||0,name:f.ownName||(lang==="en"?"No name":"Sin nombre"),details:f.ownDetails||"",state:f.ownState||"",large_text:f.largeText||"",large_image:f.largeImage||""};
  if(f.showElapsed)a.start=Date.now()/1000-60;const gp={activity:mockGame(f),sample:!S.runtime.gameNow};
  if(DEMO)return{activity:mockGame({...f,showGameTotal:true,gameDetails:"",gameState:""}),mood:"game",gamePreview:gp};
  return f.enabled===false?{activity:null,empty:"paused",ownPreview:a,gamePreview:gp}:f.hideWhenNothing?{activity:null,empty:"nothing",ownPreview:a,gamePreview:gp}:{activity:a,mood:"own",own:true,gamePreview:gp}}
/* solo copia de desarrollo: imita build_free_activity (core/presence.py) para la vista previa de Juegos */
function mockGame(f){const g=S.runtime.gameNow,np=f.showMusic!==false&&f.musicWhileGaming!==false?S.runtime.music:null,name=g?g.name:"Minecraft",pl=(lang==="en"?"Playing ":"Jugando ")+name;
  const song=np?np.title+(np.artist?" - "+np.artist:""):"",app=f.gameActivityName==="app",TOT=lang==="en"?"120 h total":"120 h en total";
  const a={activity_type:0,name:app?"FreePresence":name,start:Date.now()/1000-1500,large_image:(g&&g.icon)||f.largeImage,large_text:name};
  const d=(f.gameDetails||"").trim(),s=(f.gameState||"").trim();
  if(d||s){const v={game:name,time:"25 min",song,title:np?np.title:"",artist:np?np.artist||"":"",album:np?np.album||"":"",platform:np?platName(np.platform):"",total:TOT};
    const ex=x=>x.replace(/\{(\w+)\}/g,(m,k)=>v[k]||"").replace(/\s{2,}/g," ").replace(/\s·(\s·)+/g," ·").trim().replace(/^[\s·\-|]+|[\s·\-|]+$/g,"");
    a.details=ex(d);a.state=ex(s);if(app&&!a.details&&!a.state)a.details=pl}
  else if(app){a.details=pl;if(np)a.state="♪ "+song}
  else if(np){a.details="♪ "+song;if(np.album)a.state=np.album}
  if(!d&&!s&&f.showGameTotal)a.state=a.state?a.state+" · "+TOT:TOT;
  return a}
/* plataformas de música con su logo (dibujado en SVG) */
const PLATS=[["apple","Apple Music",'<img src="img/apple-music.png" alt="" style="width:100%;height:100%">'],
 ["spotify","Spotify",'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#1ed760"/><path d="M8.5 12.2c5-1.5 10.6-1 15 1.6M9.3 16.3c4.1-1.2 8.6-.8 12.2 1.3M10 20.1c3.3-.9 6.8-.6 9.6 1" stroke="#000" stroke-width="2.1" stroke-linecap="round" fill="none"/></svg>'],
 ["youtube","YouTube Music",'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#ff0033"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M13.6 12.3v7.4l6.3-3.7z" fill="#fff"/></svg>'],
 ["deezer","Deezer",'<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#a238ff"/><g fill="#fff"><rect x="6" y="20" width="4" height="3" rx="1"/><rect x="11" y="17" width="4" height="6" rx="1"/><rect x="16" y="13" width="4" height="10" rx="1"/><rect x="21" y="9" width="4" height="14" rx="1"/></g></svg>'],
 ["tidal","TIDAL",'<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#000"/><g fill="#fff"><path d="M8 12l3.2-3.2 3.2 3.2-3.2 3.2zM14.4 12l3.2-3.2 3.2 3.2-3.2 3.2zM20.8 12l3.2-3.2 3.2 3.2-3.2 3.2zM14.4 18.4l3.2-3.2 3.2 3.2-3.2 3.2z" transform="translate(-1.6 1)"/></g></svg>'],
 ["amazon","Amazon Music",'<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f1a2c"/><path d="M8 18.5c4.8 3 11.2 3 16 0" stroke="#25d1da" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M21.5 17.3l2.6 1.1-.9 2.7" stroke="#25d1da" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="16" y="15" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="700" font-size="9" fill="#fff">music</text></svg>'],
 ["browser","",'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#3a3a40"/><g fill="none" stroke="#d4d4d8" stroke-width="1.5"><circle cx="16" cy="16" r="9"/><ellipse cx="16" cy="16" rx="4" ry="9"/><path d="M7 16h18M8.5 11.5h15M8.5 20.5h15"/></g></svg>'],
 ["other","",'<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#3a3a40"/><path d="M19.5 8v11a3 3 0 1 1-1.8-2.7V11l-6 1.5" stroke="#d4d4d8" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>']];
const platName=k=>{const p=PLATS.find(x=>x[0]===k);if(!p)return k;return p[1]||(k==="browser"?(lang==="en"?"Browser (YouTube, SoundCloud…)":"Navegador (YouTube, SoundCloud…)"):(lang==="en"?"Other apps":"Otras apps"))};
const platLogo=k=>(PLATS.find(x=>x[0]===k)||PLATS[PLATS.length-1])[2];
function renderPlats(){const apps=S.config.musicApps||{};
  $("#plats").innerHTML=PLATS.map(([k])=>`<div class="plat${apps[k]===false?" off":""}"><span class="plogo">${platLogo(k)}</span><label>${esc(platName(k))}</label><label class="switch"><input type="checkbox" data-mk="${k}"${apps[k]===false?"":" checked"}><i></i></label></div>`).join("");
  $$("#plats [data-mk]").forEach(e=>e.addEventListener("change",async()=>{const patch={[e.dataset.mk]:e.checked};S.config.musicApps={...(S.config.musicApps||{}),...patch};
    e.closest(".plat").classList.toggle("off",!e.checked);const r=await call("set_config",{musicApps:patch});if(r)S.config=r.config;schedulePreview()}))}
/* Minutos Totales Globales (contador online en Cloudflare) */
let GH=null;
function ghShortUnused(m){m=Math.round(m);if(m>=1e6)return(m/1e6).toFixed(1).replace(/\.0$/,"")+"M";if(m>=1000)return(m/1000).toFixed(1).replace(/\.0$/,"")+"k";return String(m)}
function renderHours(){const box=$("#ghours"),n=$("#ghN");if(!box)return;
  if(!GH||!GH.enabled){box.classList.add("off");n.textContent=GH&&GH.enabled===false?t("gh_off"):"—";return}
  if(!GH.online){box.classList.add("off");n.textContent=t("gh_wait");return}
  box.classList.remove("off");const m=Number(GH.minutes||0),txt=String(Math.round(m));
  if(n.textContent!==txt){n.textContent=txt;n.classList.remove("bump");void n.offsetWidth;n.classList.add("bump");fitHeader()}
  {const mine=Number((S.config||{}).myMinutes||0),f=x=>Number(x).toLocaleString(LOC()),p=m>0?Math.min(100,mine/m*100):0;
   $("#ghPopYou").textContent=f(mine)+" min";$("#ghPopPct").textContent=(p<10?p.toFixed(1):String(Math.round(p)))+" %";$("#ghPopTot").textContent=f(m)+" min";$("#ghPopPpl").textContent=GH.people?f(GH.people):"—"}}
async function loadHours(){if(document.hidden)return;const r=await call("get_global_hours");if(r){GH=r;if(r.myMinutes!==undefined&&S.config)S.config.myMinutes=r.myMinutes;renderHours();fitHeader()}}
/* actualizaciones (como FollowLog): aviso con novedades, descarga con progreso e instalación silenciosa */
let UPD=null,UPD_CHECKED=false;
/* una nota que empieza con «⚠» es un aviso: sale en rojo y arriba */
const noteLi=n=>/^\s*⚠/.test(n)?`<li class="warn">${esc(n)}</li>`:`<li>${esc(n)}</li>`;
const notesOf=v=>{const l=lang==="en"&&v.notesEn&&v.notesEn.length?v.notesEn:v.notes;return l&&l.length?l:[t("upd_generic")]};
function updBox(html,cls){const b=$("#updBox");b.className="box"+(cls?" "+cls:"");b.innerHTML=html;openD("#dUpd");return b}
function setVersionLabel(){const b=$("#vbtn");if(!b)return;$("#vbtnT").textContent=t("ver_lbl")+" "+(S.version||"—");$("#vbtnDot").hidden=!UPD;
  b.title=UPD?t("ver_tip_new")+" · v"+UPD.latest:t("ver_tip");requestAnimationFrame(()=>document.documentElement.style.setProperty("--helpx",(b.offsetLeft+b.offsetWidth+10)+"px"))}
async function versionClick(){if(!api){showUpToDate();return}
  /* siempre sale primero la carga «Verificando…» (mínimo ~1 s para que se vea) y al terminar, la ventana con lo nuevo */
  updBox(`<div class="upd-spin"></div><h3>${t("upd_checking")}</h3><p>${t("upd_cur_v")} ${esc(S.version||"")}</p>`,"upd-load");
  const t0=Date.now(),r=await call("check_update");await new Promise(f=>setTimeout(f,Math.max(0,1000-(Date.now()-t0))));
  if(!r||!r.ok){$("#dUpd").classList.remove("on");toast(t("upd_fail"));return}
  UPD_CHECKED=true;if(r.newer){UPD=r;setVersionLabel();showUpdate(r)}else{UPD=null;setVersionLabel();showUpToDate()}}
function showUpdate(info){UPD=info;setVersionLabel();
  const b=updBox(`<h3>${t("upd_title")} · v${esc(info.latest)}</h3><p>${t("version")} ${esc(S.version||"")} → ${esc(info.latest)}${info.sizeMB?" · "+info.sizeMB+" MB":""}</p>
    <ul class="notes">${notesOf(info).map(noteLi).join("")}</ul>
    <div class="btns"><button class="btn" id="uGo">${t("upd_now")}</button><button class="btn ghost" id="uLater">${t("upd_later")}</button></div>`);
  b.querySelector("#uLater").onclick=()=>{clearInterval(b._cd);$("#dUpd").classList.remove("on")};
  /* «Actualizar ahora» espera 5 s (cuenta atrás) para que dé tiempo a leer las novedades */
  {const go=b.querySelector("#uGo");let n=5;go.disabled=true;go.textContent=t("upd_now")+" ("+n+")";clearInterval(b._cd);
   b._cd=setInterval(()=>{n--;if(n>0)go.textContent=t("upd_now")+" ("+n+")";else{clearInterval(b._cd);go.disabled=false;go.textContent=t("upd_now")}},1000)}
  b.querySelector("#uGo").onclick=async()=>{
    if(info.canInstall===false){call("open_url",info.url);toast(t("upd_dev"));return}
    const d=updBox(`<h3>v${esc(info.latest)}</h3><p>${t("upd_dl")}</p><div class="bar"><i></i></div><div class="mb">0 ${t("upd_of")} ${info.sizeMB||"?"} MB</div>`);
    const bar=d.querySelector(".bar i"),mb=d.querySelector(".mb"),f=x=>(x/1e6).toFixed(1);
    window.onUpdateEvent=(k,p)=>{
      if(k==="progress"&&p.total){bar.style.width=(p.got/p.total*100).toFixed(1)+"%";mb.textContent=`${f(p.got)} ${t("upd_of")} ${f(p.total)} MB`}
      if(k==="installing")updBox(`<h3>${t("upd_inst")}</h3><p>${t("upd_inst_d")}</p>`);
      if(k==="error"){$("#dUpd").classList.remove("on");toast(p.error)}};
    const r=await call("start_update");if(!r||!r.ok){$("#dUpd").classList.remove("on");toast((r&&r.error)||t("upd_fail"))}}}
window.onAutoUpdate=()=>updBox(`<h3>${t("upd_inst")}</h3><p>${t("upd_inst_d")}</p>`);
/* al día: se cierra la ventana y se abren las Novedades */
function showUpToDate(){$("#dUpd").classList.remove("on");toast(t("upd_ok"));openNews()}
/* Anuncio de la 2.0 (Rust): una sola vez, 10 s, sin poder saltarlo (ni Esc ni clic fuera) */
function showIntro(done){
  const en=(S.config.ui&&S.config.ui.lang)==="en",box=$("#dIntro");if(!box){done&&done();return}
  const R=en?[["Memory in use",500,37,"MB","−93%","180–500","20–37"],["Installer size",25.2,6.9,"MB","−73%"],["Idle CPU",2,0.85,"%","−58%"]]
            :[["Memoria en uso",500,37,"MB","−93%","180–500","20–37"],["Tamaño del instalador",25.2,6.9,"MB","−73%"],["CPU en reposo",2,0.85,"%","−58%"]];
  $("#inTitle").textContent=en?"FreePresence 2.0 · Now in Rust":"FreePresence 2.0 · Ahora en Rust";
  $("#inSub").textContent=en?"Same app, rebuilt: lighter and faster.":"La misma app, reconstruida: más ligera y más rápida.";
  $("#inCmp").innerHTML=R.map(r=>`<div class="crow"><b>${r[0]}<em>${r[4]}</em></b><div class="bar2 py"><i data-w="100"></i></div><small>Python · ${r[5]||r[1]} ${r[3]}</small><div class="bar2 rs"><i data-w="${(r[2]/r[1]*100).toFixed(1)}"></i></div><small>Rust · ${r[6]||r[2]} ${r[3]}</small></div>`).join("");
  box.classList.add("on");
  setTimeout(()=>{$$("#dIntro .bar2 i").forEach(i=>i.style.width=i.dataset.w+"%");$("#inBar").style.transform="scaleX(0)"},60);
  let n=10;const tx=$("#inTxt"),tick=()=>{tx.textContent=en?`Closing in ${n} s`:`Se cierra en ${n} s`};tick();
  const iv=setInterval(()=>{n--;if(n<=0){clearInterval(iv);box.classList.remove("on");call("intro_seen");done&&done()}else tick()},1000)}
const MOODS=[["smallHello","mood_hello","clawd_feliz"],["smallSubagents","mood_subagents","clawd_estrellas"],["smallWorking","mood_working","clawd_programacion"],["smallIdle","mood_idle","clawd_durmiendo"],["smallOpen","mood_open","clawd_vebien"],["smallWeb","mood_web","clawd_conlentes"]];
function renderSprites(){$("#sprites").innerHTML=MOODS.map(([k,lab,img])=>`<div class="sprite"><img src="img/${img}.png" alt=""><small>${t(lab)}</small><input data-k="${k}" value="${(S.config[k]||"").replace(/"/g,"&quot;")}"></div>`).join("");
  $$("#sprites [data-k]").forEach(e=>e.addEventListener("input",onEdit))}
const VARS_L={es:[["{app}","Claude Code"],["{model}","Opus 5.5"],["{project}","MiProyecto"],["{status}","Trabajando"],["{subagents}","+2 subagentes"],["{sessions}","1"],["{music}","♪ Canción - Artista"],["{title}","Canción"],["{artist}","Artista"],["{album}","Álbum"],["{platform}","Apple Music"],["{total}","120 h en total"]],
  en:[["{app}","Claude Code"],["{model}","Opus 5.5"],["{project}","MyProject"],["{status}","Working"],["{subagents}","+2 subagents"],["{sessions}","1"],["{music}","♪ Song - Artist"],["{title}","Song"],["{artist}","Artist"],["{album}","Album"],["{platform}","Apple Music"],["{total}","120 h total"]]};
const VARS_G={es:[["{game}","Counter-Strike 2"],["{time}","1 h 20 min"],["{song}","Canción - Artista"],["{title}","Canción"],["{artist}","Artista"],["{platform}","Apple Music"]],
  en:[["{game}","Counter-Strike 2"],["{time}","1 h 20 min"],["{song}","Song - Artist"],["{title}","Song"],["{artist}","Artist"],["{platform}","Apple Music"]]};
function renderState(){const rt=S.runtime||{},code=rt.code||"starting";
  const live=$("#live"),lt={active:"live_on",paused:"live_paused",nothing:"live_none",discord_off:"live_dc",starting:"live_start",dnd:"live_dnd"}[code]||"live_start";
  live.className="live "+(code==="active"?"ok":code==="paused"||code==="starting"||code==="dnd"?"":"warn");$("#liveT").textContent=t("conn_n");
  const shownL=code==="active"?(rt.layersShown||[]):[];$("#liveN").textContent=shownL.length;fitHeader();live.title=t(lt);$("#connSt").textContent=t(lt);renderConn();
  const hk={active:"on",paused:"paused",nothing:"none",discord_off:"dc",starting:"none",dnd:"dnd"}[code]||"none";
  $("#heroT").textContent=t("hero_"+hk);$("#heroD").textContent=t("hero_"+hk+"_d");
  $("#heroImg").src="img/"+({active:MOOD_IMG[rt.mood]||"clawd_vebien",paused:"clawd_haro",nothing:"clawd_quinandoojo",discord_off:"clawd_miradaabajo",dnd:"clawd_durmiendo"}[code]||"clawd_vebien")+".png";
  renderGameNow();renderKv();renderNow()}
function renderKv(){const rt=S.runtime||{},d=rt.detected,ly=rt.layers||{},cOn=S.config.claudeEnabled!==false;
  if(EXMETA&&$("#card").parentNode.id==="pvStatus"){const m=EXMETA,rows=[[t("now_ex"),esc(m.name||"—")+` <span class="chip">${t("pv_ex_tag")}</span>`]];
    if(m.game)rows.push([t("now_ex_game"),esc(m.game)]);if(m.music)rows.push([t("now_ex_music"),esc(m.music)]);if(m.platform)rows.push([t("now_ex_plat"),esc(platName(m.platform))]);
    $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");$$("#kv span:nth-child(even)").forEach(e=>e.title=e.textContent);skDone("#kv");return}
  const rows=[[t("discord"),`<span class="dot ${rt.discord?"ok":"bad"}"></span>${rt.discord?t("yes")+(rt.discordUser?" · "+rt.discordUser:""):t("no")}`],
    [t("conn_game"),esc(ly.game||"—")],[t("conn_music"),esc(ly.music||"—")],[t("conn_claude"),cOn?esc(ly.claude||"—"):t("claude_off")]];
  if(cOn&&d)rows.push([t("model"),esc(d.model||"—")],[t("project"),esc(d.project||"—")],[t("status"),esc(d.status)],[t("subs"),d.subagents||0]);
  $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");$$("#kv span:nth-child(even)").forEach(e=>e.title=e.textContent);skDone("#kv")}
/* Top Minutos: ranking por minutos con presence. Se entra como anónimo; el nombre y la foto salen al iniciar sesión con Discord. */
let rkRange="week",rkPoll=null;
const RK_FLAME='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5-1 5-2.5 7C8 11 7 12.5 7 15a5 5 0 0 0 10 0c0-2-1-3.5-2-4.5.2 1.5-.3 2.3-1 3 .5-3-.5-6-2-11.5z"/></svg>';
/* «Reinicio en»: semana = lunes 00:00 de Perú; mes = lunes tras el último domingo (el primero, 01-02-2027), igual que el servidor */
function rkReset(){const el=$("#rkReset");if(!el)return;
  /* en «Total» no hay reinicio: se guarda su hueco para que el cuadro no salte */
  el.hidden=false;el.style.visibility=rkRange==="total"?"hidden":"";if(rkRange==="total"){el.innerHTML="<b>&nbsp;</b><small>&nbsp;</small>";return}
  const lima=new Date(Date.now()-5*3600e3),day=Date.UTC(lima.getUTCFullYear(),lima.getUTCMonth(),lima.getUTCDate());let to;
  if(rkRange==="week")to=day+(7-(lima.getUTCDay()+6)%7)*864e5;
  else{const reset=(y,m)=>{const l=new Date(Date.UTC(y,m+1,0));return l.getTime()+(1-l.getUTCDay())*864e5},first=Date.UTC(2027,1,1);let m=lima.getUTCMonth()-1;
    do{to=reset(lima.getUTCFullYear(),m++)}while(to<=day);to=Math.max(to,first)}
  const h=Math.max(1,Math.ceil((to-lima.getTime())/36e5));
  el.innerHTML=`<b>⏳ ${t("rk_reset").replace("{t}",h>=24?Math.floor(h/24)+" d "+h%24+" h":h+" h")}</b><small>${t(rkRange==="week"?"rk_reset_w":"rk_reset_m")}</small>`}
function rkCard(){const d=$("#rkDesc"),b=$("#rkBtns");if(!d)return;const c=S.config||{};loadAccount();
  if(c.rankJoined){d.textContent=t(c.onlineCounter===false?"rk_paused":c.rankName&&!c.rankAnon?"rk_in_named":"rk_in_anon").replace("{n}",c.rankName||"");b.innerHTML=`<button class="btn" id="rkOpen">${t("rk_open")}</button>`+(c.rankName?"":`<button class="btn rk-dc" id="rkLogin">${t("rk_show")}</button>`)}
  else{d.textContent=t("rk_desc");b.innerHTML=`<button class="btn rk-dc" id="rkLogin">${t("rk_login")}</button><button class="btn ghost" id="rkAnon">${t("rk_anon")}</button><button class="btn ghost sm" id="rkOpen">${t("rk_view")}</button>`}
  const o=$("#rkOpen"),l=$("#rkLogin"),a=$("#rkAnon");if(o)o.onclick=()=>openRank();if(l)l.onclick=rkLogin;if(a)a.onclick=rkJoinAnon;rkPos()}
const RK_UP='<svg viewBox="0 0 10 8" fill="currentColor"><path d="M5 0l5 8H0z"/></svg>',RK_DN='<svg viewBox="0 0 10 8" fill="currentColor"><path d="M5 8L0 0h10z"/></svg>';
async function rkPos(){const el=$("#rkPos");if(!el)return;const c=S.config||{};if(!c.rankJoined||(!api&&!DEMO)){el.hidden=true;return}
  const r=api?await call("rank_get","week"):{me:{rank:2,prevRank:4,gap:340,minutes:1860,pct:21.4}},m=r&&r.me;if(!m){el.hidden=true;return}
  let d="";if(m.rank){if(m.prevRank==null)d=`<span class="rk-d nw">${t("rk_new")}</span>`;else{const x=m.prevRank-m.rank;d=x>0?`<span class="rk-d up">${RK_UP}${x}</span>`:x<0?`<span class="rk-d dn">${RK_DN}${-x}</span>`:`<span class="rk-d eq">=</span>`}}
  const g=m.rank===1?t("rk_first"):(m.gap?t("rk_gap").replace("{n}",rkMin(m.gap)).replace("{p}",m.rank-1):"");
  el.className="rk-pos"+(m.rank===1?" r1":"");
  el.innerHTML=`<small class="rk-t">${t("rk_pos_t")}</small><div class="rk-big">${m.rank?"#"+m.rank:"—"}${d}</div><small>${rkMin(m.minutes)} · ${m.pct} %</small>${g?`<div class="rk-gap">${g}</div>`:m.rank?"":`<div class="rk-gap">${t("rk_pos_none")}</div>`}`;el.hidden=false}
async function rkLogin(){if(!api){toast(t("rk_dev"));return}const r=await call("rank_login");if(!r||!r.nonce){toast(t("rk_err"));return}
  if(r.code){$("#codeNum").textContent=r.code;openD("#dCode")}else toast(t("rk_wait"),5000);let n=0;clearInterval(rkPoll);
  rkPoll=setInterval(async()=>{n++;if(n>150){clearInterval(rkPoll);return}const s=await call("rank_status",r.nonce);if(!s||!s.done)return;clearInterval(rkPoll);$("#dCode").classList.remove("on");
    if(s.ok){S.config.rankJoined=true;S.config.rankAnon=false;S.config.rankName=s.name;S.config.rankAvatar=s.avatar;S.config.onlineCounter=true;bindFields();rkCard();toast(t("rk_joined"));openRank()}
    else toast(t("rk_err"))},2000)}
async function rkJoinAnon(){if(!api){toast(t("rk_dev"));return}const r=await call("rank_join_anon");
  if(!r||!r.ok){toast(t("rk_err"));return}S.config.rankJoined=true;S.config.rankAnon=true;S.config.rankName="";S.config.onlineCounter=true;bindFields();rkCard();toast(t("rk_joined"));openRank()}
function rkAv(u,sz){const s=`width:${sz}px;height:${sz}px;font-size:${Math.round(sz/2.6)}px`;
  return`<div class="rk-av" style="${s}">${u.name?(httpsUrl(u.avatar)?`<img src="${esc(u.avatar)}" alt="" onerror="this.remove()">`:esc(u.name.charAt(0).toUpperCase())):"?"}</div>`}
const rkMin=n=>Number(n||0).toLocaleString(LOC())+" min",rkFl=n=>n>0?`<span class="rk-fl">${RK_FLAME}${n}</span>`:"";
const RK_SK=`<div class="rk-pod rk-sk">${[2,1,3].map(k=>`<div class="rk-p"><i class="sk c" style="width:${k===1?64:52}px;height:${k===1?64:52}px"></i><i class="sk l" style="width:70px"></i><i class="sk l" style="width:46px;height:9px"></i><div class="rk-step sk" style="height:${k===1?96:k===2?70:54}px"></div></div>`).join("")}</div><div class="rk-row rk-sk"><i class="sk l" style="width:100%;height:30px"></i></div>`;
let rkTm=0,rkSeq=0;
/* Cargando: el cuadro conserva su tamaño y el esqueleto va centrado. Al llegar los datos, la altura se anima y el contenido
   se funde por encima del esqueleto. */
function rkSet(html,loading){const bd=$("#rkBody"),h0=bd.offsetHeight,sk=bd.querySelector(".rk-load");clearTimeout(rkTm);bd.style.height=h0?h0+"px":"";
  bd.innerHTML=`<div class="${loading?"rk-load":"rk-in"}"><div>${html}</div></div>`;
  if(!loading&&sk){sk.classList.add("rk-out");bd.append(sk)}
  if(!h0)return;const h1=bd.firstElementChild.firstElementChild.offsetHeight+8;
  void bd.offsetHeight;bd.style.height=(loading?Math.max(h0,h1):h1)+"px";
  if(!loading)rkTm=setTimeout(()=>{bd.style.height="";const out=bd.querySelector(".rk-out");if(out)out.remove()},700)}
async function openRank(range){if(range)rkRange=range;const dlg=$("#dRank");if(!dlg.classList.contains("on")){$("#rkBody").innerHTML="";$("#rkBody").style.height="";openD("#dRank")}$$("#rkRange .opt").forEach(b=>b.classList.toggle("on",b.dataset.v===rkRange));
  rkReset();rkSet(RK_SK,true);
  const seq=++rkSeq,wait=new Promise(ok=>setTimeout(ok,700));
  const r=api?await call("rank_get",rkRange):{people:5,top:[{rank:1,name:"kaito",minutes:2200,streak:96},{rank:2,name:"mochi",minutes:1860,streak:12,me:DEMO},{rank:3,name:null,minutes:1420,streak:23},{rank:4,name:"nyxie",minutes:980,streak:41},{rank:5,name:"dante",minutes:610,streak:7}],me:DEMO?{rank:2,name:"mochi",avatar:"",anon:false,streak:12,minutes:1860,pct:21.4}:null};
  await wait;if(seq!==rkSeq)return;
  if(!r||!r.top){rkSet(`<p class="rk-empty">${t("rk_off")}</p>`);return}
  $("#rkSub").textContent=t("rk_sub").replace("{p}",Number(r.people||0).toLocaleString(LOC()));
  const nm=u=>u.name||t("rk_anon_name"),pod=[2,1,3].map(k=>{const u=r.top[k-1],h=k===1?96:k===2?70:54;
    if(!u)return`<div class="rk-p free r${k}">${rkAv({name:""},k===1?64:52)}<b>${t("rk_free")}</b><small>&nbsp;</small><div class="rk-step" style="height:${h}px">${k}</div></div>`;
    return`<div class="rk-p r${k}${u.slug?" rk-go":""}"${u.slug?` data-pf="${esc(u.slug)}"`:""}>${rkAv(u,k===1?64:52)}<b>${esc(nm(u))}</b><small>${rkMin(u.minutes)} ${rkFl(u.streak)}</small><div class="rk-step" style="height:${h}px">${k}</div></div>`}).join("");
  const rows=r.top.slice(3).map(u=>`<div class="rk-row${u.me?" rk-me":""}${u.slug?" rk-go":""}"${u.slug?` data-pf="${esc(u.slug)}"`:""}><span class="n">${u.rank}</span>${rkAv(u,28)}<span class="nm">${esc(nm(u))} ${rkFl(u.streak)}</span><span class="mn">${rkMin(u.minutes)}</span></div>`).join("");
  const me=r.me?`<div class="rk-row rk-me"><span class="n">${r.me.rank?"#"+r.me.rank:"—"}</span>${rkAv(r.me.anon?{name:""}:{name:r.me.name,avatar:r.me.avatar},28)}<span class="nm">${esc(r.me.anon?t("rk_anon_name"):(r.me.name||t("rk_anon_name")))} <i class="chip">${t("rk_you")}</i> ${rkFl(r.me.streak)}</span><span class="mn">${rkMin(r.me.minutes)} · ${r.me.pct} %</span></div>`:"";
  rkSet((r.top.length?`<div class="rk-pod">${pod}</div><div class="rk-list">${rows}</div>`:`<p class="rk-empty">${t("rk_none")}</p>`)+me);
  const c=S.config||{};$("#rkFoot").innerHTML=c.rankJoined
    ?`<span>${c.onlineCounter===false?t("rk_paused"):c.rankName&&!c.rankAnon?t("rk_as").replace("{n}",esc(c.rankName)):r.me&&r.me.rank?t("rk_as_anon_n").replace("{r}",r.me.rank):t("rk_as_anon")}</span><div class="r">${c.rankName?`<span>${t("rk_hide")}</span><label class="switch"><input type="checkbox" id="rkAnonSw"${c.rankAnon?" checked":""}><i></i></label>`:`<button class="btn rk-dc sm" id="rkShow">${t("rk_show")}</button>`}</div>`
    :`<span>${t("rk_not_in")}</span>`;
  const sw=$("#rkAnonSw");if(sw)sw.onchange=async()=>{const x=await call("rank_set",sw.checked?"anon":"named");if(x&&x.ok){S.config=x.config;rkCard();openRank()}else{sw.checked=!sw.checked;toast(t("rk_err"))}};
  const sh=$("#rkShow");if(sh)sh.onclick=rkLogin}
/* Aviso único para quien ya usaba la app cuando empezó a entrarse solo. Espera a que no haya otra ventana abierta.
   A quien estrena la app se lo dice «Tu privacidad» en la bienvenida. */
function rkTell(){let n=0;const tm=setInterval(async()=>{if(++n>60){clearInterval(tm);return}
  if(document.hidden||document.querySelector(".dialog.on,#VN:not([hidden])"))return;
  const s=api?await call("get_state"):null,c=s?s.config:S.config;if(!c||!c.privacyAck)return;
  if(c.rankTold||(c.rankAuto&&!c.rankJoined)||(c.rankJoined&&!c.rankAuto)||c.rankName){clearInterval(tm);return}
  if(!c.rankJoined)return;
  clearInterval(tm);S.config=c;rkCard();openD("#dTopIn");await call("set_config",{rankTold:true})},5000)}
function wireRank(){$("#rkBody").addEventListener("click",e=>{const p=e.target.closest("[data-pf]");if(p)openProfile(p.dataset.pf)});setInterval(()=>{if(!document.hidden)rkPos()},600000);$("#rkClose").onclick=()=>$("#dRank").classList.remove("on");$("#rkRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b)openRank(b.dataset.v)};$("#topShow").onclick=()=>{$("#dTopIn").classList.remove("on");rkLogin()};if(api)rkTell();rkCard()}
function renderNow(){const rt=S.runtime||{};
  const np=rt.music;$("#npT").textContent=np?np.title:t("mus_none");$("#npA").textContent=np?[np.artist,np.album].filter(Boolean).join(" · "):"";
  const pk=np&&np.platform;$("#npLogo").innerHTML=pk?platLogo(pk):"";$("#npP").textContent=pk?t("mus_on")+" "+platName(pk):"";skDone("#npT");skDone("#npA")}
function renderGameNow(){const g=(S.runtime||{}).gameNow,off=S.config.freeGames===false;if(!$("#gNow"))return;
  $("#gNowIc").className="ic"+(g&&httpsUrl(g.icon)?" pic":"");$("#gNowIc").innerHTML=g&&httpsUrl(g.icon)?`<img src="${esc(g.icon)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC.game">`:LAYER_IC.game;
  $("#gNow").classList.toggle("shown",!!g&&!off);$("#gNow").classList.toggle("off",!g);
  $("#gNowN").textContent=g?g.name:t("g_none");$("#gNowS").textContent=off?t("g_now_off"):g?t("g_now_on")+(g.exe?" · "+g.exe:""):"";
  skDone("#gNowN");const gk=g?g.name+"|"+g.icon:"";if(gk!==renderGameNow.k){renderGameNow.k=gk;if($("#card").parentNode.id==="pvGames")schedulePreview()}}
/* pestaña Juegos: detectado ahora e historial (con Steam) */
let GST=null,gstAt=0;
const MOCK_STATS={top:[{name:"Counter-Strike 2",icon:mockArt("C",30),totalSeconds:41520,lastPlayed:Date.now()/1000-600,sessions:23,steamMinutes:0},{name:"ROBLOX",icon:mockArt("R",350),totalSeconds:9300,lastPlayed:Date.now()/1000-86400*2,sessions:7},{name:"Hollow Knight: Silksong",icon:mockArt("H",200),totalSeconds:240,lastPlayed:Date.now()/1000-86400*5,sessions:2,steamMinutes:1260}],total:51060,count:3,steam:false};
MOCK_STATS.recent=[...MOCK_STATS.top].sort((a,b)=>b.lastPlayed-a.lastPlayed);
let GTAB="top";
const RNG=()=>(GST&&GST.range)||S.config.gameRange||"total";
function renderGameStats(){if(!$("#gHist")||!GST)return;const other=pcView(GST),g=other||GST||{top:[],recent:[]},rng=other?"total":RNG(),list=(GTAB==="recent"&&!other?g.recent:g.top).slice(0,6),tot=rng==="total",comb=!other&&!!g.withSteam&&tot;
  const sh=m=>{const h=m/60;return h>=10?Math.round(h):Math.round(h*10)/10},per=x=>x.periodSeconds??x.totalSeconds,
  row=(x,sub)=>`<div class="glist big"><div class="gi">${gIcon(x.icon,x.name)}</div><div class="gt"><b>${esc(x.name)}</b><small>${sub}</small></div><div class="gr">${tot&&x.steamMinutes?`<span class="gst">${t("g_steam_h").replace("{n}",sh(x.steamMinutes))}</span>`:""}<span class="gh2">${t(comb?"g_with_steam":"g_with_fp").replace("{t}",fmtDur(per(x)))}</span></div></div>`;
  const n=x=>`${x.sessions} ${t(x.sessions===1?"g_session":"g_sessions")}`;
  skDone("#gHist");$("#gHist").innerHTML=list.length?list.map(x=>row(x,GTAB==="recent"?fmtAgo(x.lastPlayed):n(x))).join(""):`<p class="gempty">${t(tot?"g_hist_empty":"g_range_empty")}</p>`;
  $$("#gTabs [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===GTAB));$("#gTabs").hidden=!g.top.length;
  $$("#gRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng));
  $("#gTotal").hidden=!g.total;$("#gTotal").textContent=t("g_total_r").replace("{r}",t("r_"+rng)).replace("{t}",fmtDur(g.total));
  $("#gClear").hidden=!g.top.length&&tot;
  if(other){$("#gTabs").hidden=true;$("#gClear").hidden=true}$("#gRange").hidden=!!other;
  const on=!!(GST&&GST.steam);$("#gSteamT").textContent=t(on?"g_steam_on":"g_steam");$("#gSteam").classList.toggle("on",on);$("#gSteamOff").hidden=!on}
const RNG_F={today:.02,"3d":.06,week:.15,month:.4,year:.9,total:1};
function mockRange(r){const f=RNG_F[r]||1,o={...MOCK_STATS,range:r,top:MOCK_STATS.top.map(x=>({...x,periodSeconds:Math.round(x.totalSeconds*f)})).filter(x=>x.periodSeconds>0)};o.recent=[...o.top].sort((a,b)=>b.lastPlayed-a.lastPlayed);o.total=o.top.reduce((a,x)=>a+x.periodSeconds,0);return o}
async function loadGameStats(force,rng){if(!force&&Date.now()-gstAt<8000)return;gstAt=Date.now();const r=api?await call("get_game_stats",rng):mockRange(rng||(GST&&GST.range)||"total");GST=r||GST||{top:[],recent:[]};renderGameStats()}
/* con la app real se llama a Api; en la copia de desarrollo (sin Api) se simula en memoria */
async function gcall(n,...a){if(api)return call(n,...a);
  if(n==="connect_steam"){MOCK_STATS.steam=a[0]!==false;MOCK_STATS.top.forEach(x=>{if(MOCK_STATS.steam&&/counter/i.test(x.name))x.steamMinutes=34200});return{ok:true,error:"",matched:2,stats:MOCK_STATS}}
  if(n==="clear_game_stats"){MOCK_STATS.top=[];MOCK_STATS.recent=[];return MOCK_STATS}return null}
function wireGames(){
  const steamDo=async on=>{const r=await gcall("connect_steam",on);if(!r)return;if(r.config)S.config=r.config;if(r.stats)GST=r.stats;renderGameStats();
    toast(!on?t("g_steam_off_ok"):r.error==="nosteam"?t("g_steam_nosteam"):r.error==="nodata"?t("g_steam_nodata"):r.skipped?t("g_steam_uptodate"):r.matched?t("g_steam_ok").replace("{n}",r.matched):t("g_steam_none"))};
  $("#gSteam").onclick=()=>steamDo(true);$("#gSteamOff").onclick=()=>steamDo(false);
  $("#gTabs").onclick=e=>{const b=e.target.closest("[data-v]");if(b){GTAB=b.dataset.v;renderGameStats()}};
  $("#gRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){S.config.gameRange=b.dataset.v;if(GST)GST.range=b.dataset.v;renderGameStats();loadGameStats(true,b.dataset.v)}};
  /* tocar una variable la escribe en la última línea usada (o en la línea 1) */
  let lastG=null;$$('[data-k="gameDetails"],[data-k="gameState"]').forEach(i=>i.addEventListener("focus",()=>lastG=i));
  $("#gVars").addEventListener("mousedown",e=>e.preventDefault());
  $("#gVars").onclick=e=>{const tr=e.target.closest("[data-var]");if(!tr)return;const el=lastG||$('[data-k="gameDetails"]'),v=tr.dataset.var;
    const p=el.selectionStart??el.value.length,q=el.selectionEnd??p;el.setRangeText(v,p,q,"end");el.focus();el.dispatchEvent(new Event("input"))};
  $("#gClear").onclick=()=>confirmBox(t("g_hist_clear_q"),async()=>{const r=await gcall("clear_game_stats");GST=r||{top:[],recent:[]};renderGameStats();toast(t("done"))})}
/* pestaña Música: artistas más escuchados y últimas canciones (se guardan solo en tu PC) */
let MST=null,mstAt=0;
const MOCK_MUSIC={range:"week",artists:[["IVE",34,6120,320],["Bad Bunny",28,5400,45],["Taylor Swift",21,4300,200],["The Weeknd",14,2900,0],["Karol G",9,1800,280]].map(a=>({name:a[0],plays:a[1],seconds:a[2],img:mockArt(a[0][0],a[3])})),
  recent:[["LOVE DIVE","IVE",120,320],["Monaco","Bad Bunny",900,45],["Cruel Summer","Taylor Swift",4000,200],["Blinding Lights","The Weeknd",9000,0],["TQG","Karol G",20000,280]].map(a=>({title:a[0],artist:a[1],cover:mockArt(a[0][0],a[3]),t:Date.now()/1000-a[2]}))};
function renderMusicStats(){if(!$("#mArtists")||!MST)return;const m=MST||{artists:[],recent:[]},rng=m.range||S.config.musicRange||"week";
  $$("#mRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng));
  const plays=n=>n===1?t("mus_play"):t("mus_plays").replace("{n}",n);
  skDone("#mArtists");skDone("#mRecent");$("#mArtists").innerHTML=m.artists.length?m.artists.slice(0,6).map((a,i)=>`<div class="glist big mart"><span class="rk">${i+1}</span><div class="gi round">${a.img&&/^data:image\//.test(a.img)?`<img src="${esc(a.img)}" alt="">`:esc((a.name||"?").trim().charAt(0).toUpperCase())}</div><div class="gt"><b>${esc(a.name)}</b><small>${plays(a.plays)}</small></div><div class="gr"><span class="gh2">${fmtDur(a.seconds)}</span></div></div>`).join(""):`<p class="gempty">${t("mus_empty_a")}</p>`;
  $("#mRecent").innerHTML=m.recent.length?m.recent.slice(0,6).map(x=>`<div class="glist big"><div class="gi cov">${httpsUrl(x.cover)?`<img src="${esc(x.cover)}" alt="" onerror="this.remove()">`:LAYER_IC.music}</div><div class="gt"><b>${esc(x.title)}</b><small>${esc(x.artist||"")}</small></div><div class="gr"><span class="gh2">${fmtAgo(x.t)}</span></div></div>`).join(""):`<p class="gempty">${t("mus_empty_r")}</p>`;
  $("#mClear").hidden=!(m.artists.length||m.recent.length)}
async function loadMusicStats(force,rng){if(!force&&Date.now()-mstAt<8000)return;mstAt=Date.now();const r=api?await call("get_music_stats",rng):MOCK_MUSIC;MST=r||MST||{artists:[],recent:[]};renderMusicStats()}
function wireMusic(){
  $("#mRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){S.config.musicRange=b.dataset.v;if(MST)MST.range=b.dataset.v;renderMusicStats();loadMusicStats(true,b.dataset.v)}};
  $("#mClear").onclick=()=>confirmBox(t("mus_clear_q"),async()=>{const r=api?await call("clear_music_stats"):{artists:[],recent:[]};MST=r||{artists:[],recent:[]};renderMusicStats();toast(t("done"))})}
/* Pestaña Letras: pide la letra al backend (get_lyrics, LRCLIB) y la sigue con la posición de la canción.
   Solo trabaja con la pestaña abierta y la ventana visible: fuera de ella no queda ningún temporizador. */
const LY={d:null,key:"",lines:[],plain:"",t0:0,pos:null,idx:-2,timer:null,tick:null,bg:"",layer:0,busy:false,body:"",wired:false};
const LY_PURPLE=["#7c5cff","#3b2a7a"];
const lyFmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const lyOn=()=>{const v=$("#v-lyrics");return !!v&&v.classList.contains("on")&&!document.hidden};
function lyStart(){lyWire();lyStop();lyCine();lyLoad();LY.timer=setInterval(()=>{if(lyOn())lyLoad()},1500);LY.tick=setInterval(()=>{if(lyOn())lyStep()},250)}
/* dormida (15 s fuera de Letras o minimizada): se suelta la letra, la portada y el fondo; al volver se piden otra vez */
function lyUnload(){lyStop();LY.d=null;LY.key="";LY.lines=[];LY.plain="";LY.idx=-2;LY.body="";LY.bg="";
  $("#lyLines").innerHTML="";$("#lyArt").src="img/sin_portada.png";$("#lyDcArt").src="img/sin_portada.png";["#lyBgA","#lyBgB"].forEach(s=>{const e=$(s);e.style.background="";e.classList.remove("on")});call("release_lyrics")}
function lyStop(){clearInterval(LY.timer);clearInterval(LY.tick);LY.timer=LY.tick=null}
function lyCine(){const c=$('[data-k="lyricsBig"]');$("#v-lyrics").classList.toggle("cine",c?c.checked:!!S.config.lyricsBig)}
function lyWire(){if(LY.wired)return;LY.wired=true;
  $('[data-k="lyricsBig"]').addEventListener("change",lyCine);
  ["lyricsShow","lyricsSyncedOnly","lyricsDiscord"].forEach(k=>$(`[data-k="${k}"]`).addEventListener("change",()=>setTimeout(()=>{LY.key="";lyLoad()},600)));
  $("#lySrcLink").onclick=e=>{e.preventDefault();call("open_url","https://lrclib.net")};
  $("#lyClear").onclick=()=>confirmBox(t("ly_clear_q"),async()=>{await call("clear_lyrics");LY.key="";await lyLoad();toast(t("done"))});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)lyStop();else if($("#v-lyrics").classList.contains("on"))lyStart()})}
async function lyLoad(){if(LY.busy)return;LY.busy=true;const d=api?await call("get_lyrics",LY.key):lyMock();LY.busy=false;if(!d)return;
  if(d.lines!==undefined){LY.lines=d.lines||[];LY.plain=d.plain||"";LY.key=d.key||"";LY.idx=-2;LY.body=""}
  if(d.state!=="ok")LY.key="";
  LY.d=d;LY.pos=d.position;LY.t0=performance.now();lyRender()}
const lyPosNow=()=>LY.pos==null?null:Math.min((LY.d&&LY.d.duration)||1e9,LY.pos+(performance.now()-LY.t0)/1000);
function lyIdx(pos){const L=LY.lines;if(pos==null||!L.length||pos<L[0][0])return -1;let i=0;while(i+1<L.length&&L[i+1][0]<=pos)i++;return i}
/* fondo: dos capas que se funden (transición suave al cambiar de canción) */
function lyBg(pal){const p=pal||LY_PURPLE,css=`radial-gradient(120% 85% at 12% 0%,${p[0]} 0%,transparent 62%),linear-gradient(165deg,${p[0]} 0%,${p[1]} 75%,#0d0b14 130%)`;
  if(css===LY.bg)return;LY.bg=css;LY.layer^=1;const a=$(LY.layer?"#lyBgB":"#lyBgA"),b=$(LY.layer?"#lyBgA":"#lyBgB");a.style.background=css;a.classList.add("on");b.classList.remove("on")}
function lyRender(){const d=LY.d||{},ok=d.state==="ok";
  $("#lyIn").hidden=!ok;$("#lyEmpty").hidden=ok;lySet("#lySaved",String(d.saved??0));
  if(!ok){const k=["game","off","idle"].includes(d.state)?d.state:"idle";lyBg(null);
    $("#lyEmImg").src="img/"+({game:"clawd_programacion",off:"clawd_haro",idle:"clawd_durmiendo"}[k])+".png";
    $("#lyEmT").textContent=t("ly_"+k+"_t");$("#lyEmD").textContent=t("ly_"+k+"_d").replace("{game}",d.game||"");$("#lyCur").textContent="—";lyDc();return}
  if(d.palette)lyBg(d.palette);
  const art=$("#lyArt"),src=d.cover||"img/sin_portada.png";if(art.getAttribute("src")!==src)art.src=src;
  lySet("#lyT",d.title||"");lySet("#lyA",[d.artist,d.album].filter(Boolean).join(" · "));
  {const lg=$("#lyLogo"),h=platLogo(d.platform);if(lg._h!==h){lg._h=h;lg.innerHTML=h}}lySet("#lyP",t("mus_on")+" "+platName(d.platform));
  const ch=$("#lyChip");lySet("#lyChip",t("ly_st_"+d.status));ch.className="chip ly-chip"+(d.status==="synced"?" ok":"");
  lySet("#lyCur",t("ly_st_"+d.status));
  if(d.status!=="synced"){const body=d.status+"|"+LY.key;if(LY.body!==body){LY.body=body;
      $("#lyLines").innerHTML=d.status==="plain"?`<div class="ly-note">${esc(t("ly_plain_note"))}</div><div class="ly-plain">${esc(LY.plain)}</div>`
        :`<div class="ly-l cur">${esc(t("ly_body_"+d.status))}</div>`}}
  lyStep()}
function lyStep(){const d=LY.d;if(!d||d.state!=="ok")return;const pos=lyPosNow(),dur=d.duration||0;
  lySet("#lyPos",lyFmt(pos));lySet("#lyDur",lyFmt(dur));lyBarSet("#lyBar",dur&&pos!=null?pos/dur:0);
  if(d.status==="synced"){const i=lyIdx(pos);if(i!==LY.idx){LY.idx=i;const L=LY.lines,out=[];
      for(let j=i-2;j<=i+3;j++){if(j<-1||j>=L.length)continue;const txt=j<0?"♪":(L[j][1]||"♪"),c=j===i?"cur":Math.abs(j-i)===1?"near":"";
        out.push(`<div class="ly-l ${c}${txt==="♪"?" gap":""}">${esc(txt)}</div>`)}
      $("#lyLines").innerHTML=out.join("")}}
  lyDc(pos)}
/* «Vista en Discord»: lo que verían tus amigos (con la letra en la línea 2 si está activada) */
function lyDc(pos){const d=LY.d||{},ok=d.state==="ok",on=$('[data-k="lyricsDiscord"]').checked;
  lySet("#lyDcNote",!ok?t("ly_dc_none"):on?t("ly_dc_on"):t("ly_dc_off"));
  const plat=ok?(["other","browser"].includes(d.platform)?t("tab_music"):platName(d.platform)):"Spotify";
  lySet("#lyDcH",t("ly_dc_listen").replace("{p}",plat));
  const src=ok&&d.cover?d.cover:"img/sin_portada.png",im=$("#lyDcArt");if(im.getAttribute("src")!==src)im.src=src;
  {const sm=$("#lyDcSm"),h=ok?platLogo(d.platform):"";if(sm._h!==h){sm._h=h;sm.innerHTML=h}}
  lySet("#lyDcT",ok?d.title:t("ly_dc_song"));
  let line="";if(ok&&d.status==="synced"&&LY.idx>=0)line=LY.lines[LY.idx][1];
  lySet("#lyDcL",ok?(on&&line?"♪ "+line:(d.artist||"")):(on?"♪ "+t("ly_dc_line"):t("ly_dc_artist")));
  const dur=ok?d.duration||0:200,p=ok?(pos??lyPosNow()??0):74;lySet("#lyDcP",lyFmt(p));lySet("#lyDcD",lyFmt(dur));lyBarSet("#lyDcB",dur?p/dur:0)}
/* solo se toca el DOM si cambia algo; la barra va con transform (sin repintar la tarjeta) */
function lySet(s,v){const e=$(s);if(e.textContent!==v)e.textContent=v}
function lyBarSet(s,f){const e=$(s),v="scaleX("+Math.max(0,Math.min(1,f)).toFixed(3)+")";if(e.style.transform!==v)e.style.transform=v}
/* solo copia de desarrollo (sin pywebview): una canción de ejemplo con letra inventada */
let LY_MOCK0=0;function lyMock(){if(!LY_MOCK0)LY_MOCK0=performance.now()-38000;const pos=(performance.now()-LY_MOCK0)/1000%214;
  const L=[[2,"(intro)"],[12,"Luces de neón sobre la ciudad"],[17,"y el ritmo que no quiere parar"],[22,"cantamos fuerte hasta el amanecer"],[27,""],[31,"Todo brilla cuando suena esta canción"],[36,"tu voz y la mía en el mismo color"],[41,"no hay nada más, solo este momento"],[46,"bailando juntos, siguiendo el viento"],[52,"Oh-oh, oh-oh"],[56,"luces de neón"],[61,"Oh-oh, oh-oh"],[65,"en el corazón"]];
  const r={state:"ok",title:"Luces de Neón",artist:"Artista de Ejemplo",album:"Demo",platform:"spotify",cover:mockArt("♪",280),position:pos,duration:214,status:"synced",key:"demo",palette:["#c2477a","#3e1d5c"],saved:12,source:"LRCLIB",discord:false};
  if(LY.key!=="demo"){r.lines=L;r.plain=""}return r}
/* racha estilo Duolingo (Inicio): un día cuenta tras un tiempo mínimo con presencia */
let SK=null,skAt=0;
const FLAME_MINI='<svg viewBox="0 0 64 84" aria-hidden="true"><path d="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z"/></svg>';
/* escudo de la racha: uno por semana, vuelve cada lunes */
const SHIELD=(on,id)=>`<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="sh${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${on?"#a9dcff":"#4a4a52"}"/><stop offset="1" stop-color="${on?"#2f7df0":"#33333a"}"/></linearGradient></defs><path d="M24 2l20 7v17c0 13-8 23-20 28C12 49 4 39 4 26V9z" fill="url(#sh${id})" stroke="${on?"#e3f3ff":"#5b5b64"}" stroke-width="2.5" stroke-linejoin="round"/><path transform="translate(12.5 13) scale(.36)" d="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z" fill="${on?"#fff":"#6e6e78"}"/></svg>`;
/* nombre del día: 0 = lunes */
const dayName=i=>new Date(Date.UTC(2027,0,4+i)).toLocaleDateString(LOC(),{weekday:"long",timeZone:"UTC"});
function renderStreak(){const c=$("#streakCard");if(!c)return;const s=SK||{current:0,best:0,week:[],minSeconds:900,todaySeconds:0,todayDone:false};
  const n=s.current,unit=(n===1?t("sk_day"):t("sk_days").replace("{n}",n)).replace(String(n),"").trim();
  $("#skN").textContent=n;$("#skD").textContent=unit;$("#skB").textContent=s.best>0?(s.best===1?t("sk_best1"):t("sk_best").replace("{n}",s.best)):"";
  $("#skFlame").className="flame "+(s.todayDone?"lit":n>0?"dim":"off");
  const L=t("sk_days_l");$("#skWeek").innerHTML=(s.week||[]).map(d=>`<div class="sk-d${d.on?" on":d.saved?" ice":d.lost?" lost":""}${d.today?" today":""}${d.future?" fut":""}"><i>${FLAME_MINI}</i><small>${L[d.day]||""}</small></div>`).join("");
  const left=Math.max(1,Math.ceil((s.minSeconds-s.todaySeconds)/60)),min=Math.round(s.minSeconds/60);
  const ice=(s.week||[]).find(d=>d.saved),lost=(s.week||[]).some(d=>d.lost),sh=$("#skSh");sh.className="sk-sh"+(ice?"":" on");
  sh.innerHTML=`${SHIELD(!ice,"Card")}<div><b>${esc(ice?t("sh_used").replace("{d}",dayName(ice.day)):t("sh_ready"))}</b><small>${t(ice?"sh_used_d":"sh_ready_d")}</small></div>`;
  $("#skNote").textContent=s.todayDone?t(ice&&lost?"sh_lost":ice&&n>0?"sh_done":"sk_done"):n>0?t("sk_left").replace("{m}",left):t("sk_start").replace("{m}",min);
  if(window.FLAME)FLAME.render()}
async function loadStreak(force){if(!force&&Date.now()-skAt<10000)return;skAt=Date.now();
  let r=api?await call("get_streak"):null;
  if(!api){const wd=(new Date().getDay()+6)%7;r={current:Math.max(wd+1,location.hash.includes("demo")?12:0),best:12,todayDone:true,todaySeconds:2400,minSeconds:900,week:[0,1,2,3,4,5,6].map(i=>({day:i,on:i<=wd,today:i===wd,future:i>wd}))};
    /* capturas: #ice = ayer salvado; #lost = salvado y luego perdido */
    const w=r.week,h=location.hash;if(wd>0&&h.includes("ice")){w[wd-1].on=false;w[wd-1].saved=true}if(wd>1&&h.includes("lost")){w[wd-2].on=w[wd-1].on=false;w[wd-2].saved=w[wd-1].lost=true;r.current=1}}
  if(r){SK=r;renderStreak()}}
/* imagen propia del presence: hasta 3 imágenes por cuenta. Se recortan cuadradas y se convierten aquí (512×512, WebP, sin metadatos); el servidor las vuelve a revisar */
Object.assign(I18N.es,{img_d2:"La imagen que verán en tu perfil de Discord. Sube la tuya, elige una de FreePresence o pega un enlace.",img_change:"Cambiar imagen",
img_m_t:"Imagen de tu presence",img_m_d:"Elige la que verán en tu perfil de Discord.",img_mine:"Tus imágenes",img_fp:"De FreePresence",
img_hide:"Tu imagen no se verá si no hay nada que mostrar.",img_hide_btn:"Mostrar siempre",img_upload:"Subir imagen",img_upload_sub:"PNG, JPG o WebP",img_link:"Pegar un enlace",img_link_ph:"https://… o clave de imagen",img_use:"Usar",img_done:"Listo",
img_c_t:"Ajusta tu imagen",img_c_d:"Mueve y acerca. Se guardará cuadrada, a 512 × 512.",img_zoom:"Zoom",img_cancel:"Cancelar",img_upload_go:"Subir",img_uploading:"Subiendo…",
img_yours:"Tu imagen",img_fpname:"Imagen de FreePresence",img_linkname:"Enlace o clave",img_count:"{n} de {m} imágenes subidas",img_del:"Borrar",img_del_ask:"¿Borrar esta imagen?",
img_full:"Ya tienes 3 imágenes. Borra una para subir otra.",img_ok:"Imagen subida.",
img_e_rejected:"No se subió: la imagen no cumple las normas. Prueba con otra.",img_e_busy:"No se pudo revisar la imagen ahora. Inténtalo más tarde.",img_e_offline:"Sin conexión. Revisa tu internet e inténtalo otra vez.",
img_e_full:"Ya tienes 3 imágenes. Borra una para subir otra.",img_e_cap:"Por ahora no se aceptan más imágenes. Inténtalo más adelante.",img_e_rate:"Subiste muchas imágenes hoy. Prueba mañana.",
img_e_big:"La imagen pesa demasiado.",img_e_bad:"Ese archivo no es una imagen válida (PNG, JPG o WebP).",img_e_login:"No se reconoció tu instalación. Activa el contador online en Avanzado y vuelve a intentarlo."});
Object.assign(I18N.en,{img_d2:"The image shown on your Discord profile. Upload your own, pick one from FreePresence or paste a link.",img_change:"Change image",
img_m_t:"Your presence image",img_m_d:"Choose the one shown on your Discord profile.",img_mine:"Your images",img_fp:"From FreePresence",
img_hide:"Your image won't show when there is nothing to show.",img_hide_btn:"Always show",img_upload:"Upload image",img_upload_sub:"PNG, JPG or WebP",img_link:"Paste a link",img_link_ph:"https://… or image key",img_use:"Use",img_done:"Done",
img_c_t:"Adjust your image",img_c_d:"Move and zoom. It is saved square, at 512 × 512.",img_zoom:"Zoom",img_cancel:"Cancel",img_upload_go:"Upload",img_uploading:"Uploading…",
img_yours:"Your image",img_fpname:"FreePresence image",img_linkname:"Link or key",img_count:"{n} of {m} images uploaded",img_del:"Delete",img_del_ask:"Delete this image?",
img_full:"You already have 3 images. Delete one to upload another.",img_ok:"Image uploaded.",
img_e_rejected:"Not uploaded: the image doesn't meet the rules. Try another one.",img_e_busy:"The image couldn't be checked right now. Try again later.",img_e_offline:"No connection. Check your internet and try again.",
img_e_full:"You already have 3 images. Delete one to upload another.",img_e_cap:"No more images are accepted for now. Try again later.",img_e_rate:"You uploaded many images today. Try tomorrow.",
img_e_big:"The image is too large.",img_e_bad:"That file isn't a valid image (PNG, JPG or WebP).",img_e_login:"Your installation wasn't recognized. Turn on the online counter in Advanced and try again."});
const IM={items:[],max:3,loaded:false,up:false,bmp:null,z:100,ox:0,oy:0,asking:null};
const IM_DEF="https://claude-presence.willig.workers.dev/img/sin_actividad.png";
const IM_LIB=["sin_actividad.png","freepresence.png","claude.png","icono.png"].map(n=>"https://claude-presence.willig.workers.dev/img/"+n);
const imCur=()=>($('[data-k="largeImage"]')||{}).value||"";
const imSet=v=>{const i=$('[data-k="largeImage"]');if(!i)return;i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));imRender()};
const imThumb=(u,cls)=>`<span class="im-a ${cls||""}">${/^https?:\/\//.test(u)?`<img src="${esc(u)}" alt="">`:"·"}</span>`;
function imNote(msg,bad){const n=$("#imNote");if(!n)return;n.hidden=!msg;n.textContent=msg||"";n.classList.toggle("bad",!!bad)}
function imRender(){const th=$("#imThumb");if(!th)return;const cur=imCur(),mine=IM.items.find(x=>x.url===cur);
  th.innerHTML=imThumb(cur).replace('class="im-a "','class="im-a" style="width:100%;height:100%"');
  $("#imName").textContent=mine?t("img_yours"):IM_LIB.includes(cur)||cur===IM_DEF?t("img_fpname"):t("img_linkname");
  $("#imSub").textContent=IM.loaded?t("img_count").replace("{n}",IM.items.length).replace("{m}",IM.max):"";
  const g=$("#imGrid");if(!g)return;
  $("#imCount").textContent=IM.items.length+" / "+IM.max;
  g.innerHTML=IM.items.map(x=>`<div class="im-sl${x.url===cur?" on":""}" data-u="${esc(x.url)}">${imThumb(x.url)}${x.url===cur?'<span class="im-ck">✓</span>':""}<button class="im-rm" data-d="${esc(x.token)}" title="${esc(t("img_del"))}">🗑</button></div>`).join("")
   +(IM.up?`<div class="im-sl ld"><span class="im-a"></span><div class="im-pr">${t("img_uploading")}</div></div>`:"")
   +(IM.items.length+(IM.up?1:0)<IM.max?`<div class="im-sl add" id="imAdd"><b>⬆</b><span>${t("img_upload")}</span><small>${t("img_upload_sub")}</small></div>`:"");
  $("#imLib").innerHTML=IM_LIB.map(u=>imThumb(u,u===cur?"on":"").replace("<span",`<span data-u="${u}"`)).join("");
  $("#imLinkBtn").textContent="🔗 "+t("img_link");imHideNote(cur)}
/* con «Ocultar si no hay nada que mostrar», una imagen propia no se ve cuando no hay juego, música ni Claude: se avisa (las de FreePresence no) */
function imHideNote(cur){const h=$("#imHide"),c=$('[data-k="hideWhenNothing"]');if(!h)return;const own=/^https?:\/\//.test(cur)&&!cur.startsWith("https://claude-presence.willig.workers.dev/img/");
  h.hidden=!(own&&c&&c.checked);$("#imHideT").textContent=t("img_hide");$("#imHideBtn").textContent=t("img_hide_btn")}
async function imLoad(){const r=await call("uimg_list");if(r&&r.ok){IM.items=r.items||[];IM.max=r.max||3;IM.loaded=true}else if(!IM.loaded)imNote(t("img_e_"+((r&&r.err)||"offline")),true);imRender()}
function imOpen(){imShow("main");imNote("");$("#dImgs").classList.add("on");imRender();imLoad()}
function imShow(w){$("#imMain").hidden=w!=="main";$("#imCrop").hidden=w!=="crop"}
/* recorte cuadrado con zoom */
function imDraw(c,k){const b=IM.bmp,s=320/Math.min(b.width,b.height)*IM.z/100,x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);x.imageSmoothingQuality="high";x.drawImage(b,IM.ox*k,IM.oy*k,b.width*s*k,b.height*s*k)}
function imClamp(){const b=IM.bmp,s=320/Math.min(b.width,b.height)*IM.z/100;IM.ox=Math.min(0,Math.max(320-b.width*s,IM.ox));IM.oy=Math.min(0,Math.max(320-b.height*s,IM.oy))}
async function imPick(file){imNote("");if(!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)){imNote(t("img_e_bad"),true);return}
  try{IM.bmp=await createImageBitmap(file)}catch(e){imNote(t("img_e_bad"),true);return}
  IM.z=100;$("#imZoom").value=100;const s=320/Math.min(IM.bmp.width,IM.bmp.height);IM.ox=(320-IM.bmp.width*s)/2;IM.oy=(320-IM.bmp.height*s)/2;imShow("crop");imDraw($("#imCv"),1)}
function imBlob(c,type,q){return new Promise(ok=>c.toBlob(ok,type,q))}
async function imExport(){const c=document.createElement("canvas");c.width=c.height=512;imDraw(c,512/320);
  for(const [type,qs] of [["image/webp",[.9,.8,.65,.5]],["image/jpeg",[.9,.75,.6]]])for(const q of qs){const b=await imBlob(c,type,q);if(b&&b.type===type&&b.size<=300*1024)return b}
  const p=await imBlob(c,"image/png");return p&&p.size<=300*1024?p:null}
const imB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.readAsDataURL(b)});
async function imUpload(){if(IM.up||!IM.bmp)return;IM.up=true;imShow("main");imNote("");imRender();
  let r=null;try{const b=await imExport();r=b?await call("uimg_upload",await imB64(b)):{ok:false,err:"big"}}catch(e){r=null}
  IM.up=false;IM.bmp=null;
  if(r&&r.ok){IM.items.push(r.item);imSet(r.item.url);imNote(t("img_ok"))}else imNote(t("img_e_"+((r&&r.err)||"offline")),true);
  imRender();imLoad()}
async function imDelete(token){const x=IM.items.find(i=>i.token===token);if(!x)return;
  const r=await call("uimg_delete",token);if(!r||!r.ok){imNote(t("img_e_"+((r&&r.err)||"offline")),true);return}
  IM.items=IM.items.filter(i=>i.token!==token);if(imCur()===x.url)imSet(IM_DEF);imNote("");imRender()}
(function(){const $x=s=>document.querySelector(s);if(!$x("#imChange"))return;
  $x("#imChange").onclick=imOpen;$x("#imX").onclick=$x("#imClose").onclick=()=>$x("#dImgs").classList.remove("on");
  $x("#imFile").onchange=e=>{const f=e.target.files[0];e.target.value="";imPick(f)};
  $x("#imGrid").addEventListener("click",e=>{const d=e.target.closest("[data-d]");
    if(d){if(IM.asking===d.dataset.d){IM.asking=null;imDelete(d.dataset.d)}else{IM.asking=d.dataset.d;imNote(t("img_del_ask")+" "+t("img_del")+" → 🗑")}return}
    if(e.target.closest("#imAdd")){if(!IM.up)$x("#imFile").click();return}
    const s=e.target.closest("[data-u]");if(s)imSet(s.dataset.u)});
  $x("#imLib").addEventListener("click",e=>{const s=e.target.closest("[data-u]");if(s)imSet(s.dataset.u)});
  $x("#imLinkBtn").onclick=()=>{const r=$x("#imLinkRow");r.hidden=!r.hidden;if(!r.hidden){const c=imCur();$x("#imLink").value=IM.items.some(i=>i.url===c)||IM_LIB.includes(c)?"":c}};
  $x("#imLinkOk").onclick=()=>{const v=$x("#imLink").value.trim();if(!v)return;if(!/^https:\/\/\S+$/i.test(v)&&!/^[A-Za-z0-9_.-]{1,64}$/.test(v)){imNote(t("img_e_bad"),true);return}imSet(v);imNote("")};
  $x("#imHideBtn").onclick=()=>{const c=$x('[data-k="hideWhenNothing"]');if(c){c.checked=false;c.dispatchEvent(new Event("change",{bubbles:true}))}imRender()};
  $x("#imCCancel").onclick=()=>{IM.bmp=null;imShow("main")};$x("#imCOk").onclick=imUpload;
  const cv=$x("#imCv");let drag=null;
  cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox:IM.ox,oy:IM.oy};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag||!IM.bmp)return;IM.ox=drag.ox+e.clientX-drag.x;IM.oy=drag.oy+e.clientY-drag.y;imClamp();imDraw(cv,1)};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  $x("#imZoom").oninput=e=>{if(!IM.bmp)return;const b=IM.bmp,m=Math.min(b.width,b.height),s0=320/m*IM.z/100,cx=(160-IM.ox)/s0,cy=(160-IM.oy)/s0;IM.z=+e.target.value;const s1=320/m*IM.z/100;IM.ox=160-cx*s1;IM.oy=160-cy*s1;imClamp();imDraw(cv,1)}})();
window.UIMG={render:imRender};
async function poll(){if(document.hidden)return;const s=await call("get_state");if(s){S.runtime=s.runtime;S.version=s.version;renderState();if($('#v-games').classList.contains('on'))loadGameStats();if($('#v-music').classList.contains('on'))loadMusicStats();if($('#v-status').classList.contains('on')){loadStreak();}
  /* la comprobación se hace una vez al abrir la app; aquí solo se enciende la luz naranja junto a la versión (sin ventana emergente) */
  UPD=s.update&&s.update.newer?s.update:null;UPD_CHECKED=!!s.updateChecked;setVersionLabel();showEvents(s.events);ntfSync(s.notif)}}
/* avisos del servicio: hitos de horas y resumen de la partida al cerrar un juego */
function showEvents(list){(list||[]).filter(e=>e.kind!=="chat"||S.config.chatNotify!==false).slice(-3).forEach((e,i)=>setTimeout(()=>toast(e.kind==="chat"?t("chat_new").replace("{n}",e.name):e.kind==="milestone"?t("ev_ms").replace("{h}",e.hours).replace("{g}",e.game):t("ev_sess").replace("{d}",fmtDur(e.secs)).replace("{g}",e.game),6000),i*6200))}
/* panel «Conexiones»: cada fuente como una capa de editor de vídeo, con su ojo */
const EYE_ON='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10c2.2 3 5.4 5 9 5s6.8-2 9-5"/><path d="M6.2 13.6 4.5 16M12 15v3M17.8 13.6l1.7 2.4"/></svg>';
const LAYER_IC={claude:'<img src="img/claude_logo.png" alt="">',
  game:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h10a5 5 0 0 1 4.6 7l-.4 1a2.6 2.6 0 0 1-4.4.6L15 15H9l-1.8 1.6a2.6 2.6 0 0 1-4.4-.6l-.4-1A5 5 0 0 1 7 8z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11" r=".6" fill="currentColor"/><circle cx="17" cy="13" r=".6" fill="currentColor"/></svg>',
  music:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>'};
window.__LIC=LAYER_IC;   /* si la foto no carga, vuelve el icono */
function hiddenL(){return{claude:false,game:false,music:false,...(S.config.hiddenLayers||{})}}
function renderConn(){const rt=S.runtime||{},hid=hiddenL(),det=rt.layers||{},active=rt.code==="active",shown=active?(rt.layersShown||[]):[];
  const html=["claude","game","music"].map(k=>{const off=!!hid[k],on=shown.includes(k),d=det[k];
    const cOff=k==="claude"&&S.config.claudeEnabled===false;
    let st=cOff?t("claude_off"):off?t("conn_hidden"):on?t("conn_shown"):d?t("conn_notnow"):t("conn_none");
    const nat=k==="game"&&d&&rt.gameNative?" · "+t("conn_native"):"";const sub=d&&!cOff?esc(d)+nat+" · "+st:st;
    const im=(rt.layerImg||{})[k],ok=d&&/^https:\/\//.test(im||"");
    return `<div class="layer${off?" off":""}${on&&!off?" shown":""}"><div class="ic${ok?" pic":""}">${ok?`<img src="${esc(im)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC['${k}']">`:LAYER_IC[k]}</div><div class="tx"><b>${t("conn_"+k)}</b><small><i class="dot"></i><span>${sub}</span></small></div>
      <button class="eye" data-layer="${k}" title="${t(off?"conn_eye_show":"conn_eye_hide")}" aria-pressed="${!off}">${off?EYE_OFF:EYE_ON}</button></div>`}).join("");
  const box=$("#connList");if(box._h!==html){box._h=html;box.innerHTML=html}   /* sin cambios no se redibuja (no se pierden clics) */
  if(hid.claude&&hid.game&&hid.music)$("#connSt").textContent=t("conn_all_hidden")}
async function setHidden(h){S.config.hiddenLayers=h;renderConn();const r=await call("set_config",{hiddenLayers:h});if(r)S.config=r.config;renderConn();schedulePreview();setTimeout(poll,700)}
function connOpen(on){$("#conn").classList.toggle("on",on);$("#live").setAttribute("aria-expanded",on);if(on)renderConn()}
/* campana: historial que guarda la app; aquí solo se pinta y se marca como leído */
let NTF=[],ntfRev=-1;
const NTF_SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const NTF_UP=NTF_SVG('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),NTF_CLOCK=NTF_SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
function ntfCount(n){const b=$("#bellN");b.hidden=!n;b.textContent=n>9?"9+":n}
async function ntfSync(s){if(!s||!api)return;ntfCount(s.unread);if(s.rev===ntfRev)return;const r=await call("get_notifications");if(r){NTF=r.items;ntfRev=r.rev;ntfRender();ntfShield()}}
/* al volver tras un día salvado se dice también en pantalla, una vez */
let ntfSh="";
function ntfShield(){const x=NTF.find(y=>y.kind==="shield"&&!y.read);if(!x||x.id===ntfSh||document.hidden)return;ntfSh=x.id;const v=ntfView(x);toast(v.h+". "+v.p,6000)}
function ntfAgo(ts){const m=Math.floor((Date.now()/1000-ts)/60);return m<1?t("ntf_now"):m<60?t("ntf_ago_m").replace("{n}",m):m<1440?t("ntf_ago_h").replace("{n}",Math.floor(m/60)):t("ntf_ago_d").replace("{n}",Math.floor(m/1440))}
function ntfView(x){const d=x.data||{},img=u=>httpsUrl(u)||/^img\//.test(u||"")?`<img src="${esc(u)}" alt="" onerror="this.remove()">`:"";
  if(x.kind==="streak")return{ic:window.FLAME?FLAME.svg(d.color,"ntf"+x.t+d.days):"",h:d.days===1?t("ntf_streak1"):t("ntf_streak").replace("{n}",d.days),p:t("ntf_streak_d")};
  if(x.kind==="shield")return{ic:SHIELD(true,"n"+x.t),h:t("ntf_shield"),p:(d.ago===1?t("ntf_shield_y"):t("ntf_shield_d").replace("{d}",dayName((new Date(d.day+"T00:00Z").getUTCDay()+6)%7)))+" "+t(d.days===1?"ntf_shield_1":"ntf_shield_n").replace("{n}",d.days)};
  if(x.kind==="rank"){const n=d.name||t("ntf_rank_anon");return{cls:" round",ic:`<span style="grid-area:1/1">${esc(d.name?d.name.charAt(0).toUpperCase():"?")}</span>${img(d.avatar)}`,h:t("ntf_rank").replace("{n}",n),p:t("ntf_rank_d").replace("{p}",d.rank)}}
  if(x.kind==="week")return{ic:NTF_SVG('<path d="M6 20V11M12 20V4M18 20v-6"/>'),h:t("ntf_week"),p:t(d.rank?"ntf_week_r":"ntf_week_d").replace("{t}",fmtDur(d.seconds)).replace("{p}",d.rank)};
  if(x.kind==="minutes")return{ic:NTF_CLOCK,h:t("ntf_min").replace("{n}",Number(d.minutes).toLocaleString(LOC())),p:t("ntf_min_d")};
  if(x.kind==="badge"){const b=BADGES.find(y=>y.id===d.badge);if(b){const L=bdLang(),name=b[L]+(b.id!=="streak"&&b.steps.length>1?" · "+LEVELS[L][d.lvl-1]:b.id==="streak"?" · "+b.steps[d.lvl-1]+" "+t("bd_u_streak"):"");
    return{ic:b.id==="streak"?(window.FLAME?FLAME.svg(flameColorFor(b.steps[d.lvl-1]),"ntfb"+x.t+d.lvl):""):medal(b,d.lvl,34),h:t("ntf_badge").replace("{n}",name),p:t("ntf_badge_d")}}}
  if(x.kind==="game")return{ic:`<span style="grid-area:1/1">${esc((d.game||"?").charAt(0))}</span>${img(d.icon)}`,h:t("ntf_game").replace("{n}",d.hours).replace("{g}",d.game),p:t("ntf_game_d")};
  if(x.kind==="chat")return{cls:" round",ic:`<span style="grid-area:1/1">${esc((d.name||"?").charAt(0).toUpperCase())}</span>`,h:t("ntf_chat").replace("{n}",d.name),p:t("ntf_chat_d")};
  return{ic:NTF_UP,h:t(x.kind==="updated"?"ntf_updated":"ntf_update").replace("{v}",d.version),p:t(x.kind==="updated"?"ntf_updated_d":"ntf_update_d")}}
function ntfRender(){const box=$("#ntfList");if(!box)return;
  box.innerHTML=NTF.length?NTF.map((x,i)=>{const v=ntfView(x);return`<button class="ntf-row${x.read?"":" new"}" data-i="${i}"><span class="ntf-ic${v.cls||""}">${v.ic}</span><span class="ntf-tx"><b>${esc(v.h)}</b><small>${esc(v.p)}</small><small>${ntfAgo(x.t)}</small></span><i></i></button>`}).join(""):`<p>${t("ntf_empty")}</p>`;
  $("#ntfAll").hidden=!NTF.some(x=>!x.read)}
function ntfOpen(on){$("#ntf").classList.toggle("on",on);$("#btnBell").setAttribute("aria-expanded",on);if(on){connOpen(false);ntfRender()}}
function ntfRead(id){NTF.forEach(x=>{if(id===null||x.id===id)x.read=true});ntfCount(NTF.filter(x=>!x.read).length);ntfRender();call("read_notifications",id)}
function ntfWire(){
  $("#btnBell").onclick=e=>{e.stopPropagation();$("#ghPop").classList.remove("on");ntfOpen(!$("#ntf").classList.contains("on"))};
  $("#ntf").addEventListener("click",e=>{e.stopPropagation();const r=e.target.closest("[data-i]");if(!r)return;const x=NTF[+r.dataset.i];ntfRead(x.id);
    if(x.kind==="chat"){ntfOpen(false);go("status");loadSocial(true).then(()=>openChat((x.data||{}).fid))}if(x.kind==="update"){ntfOpen(false);versionClick()}if(x.kind==="updated"){ntfOpen(false);openNews()}if(x.kind==="week"){ntfOpen(false);openWeek()}if(x.kind==="badge"){ntfOpen(false);go("status");setTimeout(()=>$("#bdCard").scrollIntoView({behavior:"smooth",block:"nearest"}),300)}});
  $("#ntfAll").onclick=()=>ntfRead(null);
  document.addEventListener("click",()=>ntfOpen(false));$("#live").addEventListener("click",()=>ntfOpen(false));$("#ghours").addEventListener("click",()=>ntfOpen(false));
  addEventListener("keydown",e=>{if(e.key==="Escape")ntfOpen(false)})}
/* solo copia de desarrollo (#demo,notif) */
function ntfDemo(){const n=Math.floor(Date.now()/1000);NTF=[
  {id:"1",kind:"streak",t:n-120,read:false,data:{days:12,color:"blue"}},{id:"2",kind:"rank",t:n-3600,read:false,data:{rank:3,name:"kaito",avatar:""}},
  {id:"6",kind:"shield",t:n-5000,read:false,data:{day:"2027-01-06",ago:1,days:11}},
  {id:"3",kind:"update",t:n-7200,read:false,data:{version:"2.1.0"}},{id:"4",kind:"minutes",t:n-90000,read:true,data:{minutes:600}},
  {id:"5",kind:"game",t:n-200000,read:true,data:{game:"Minecraft",icon:"img/demo/minecraft.png",hours:5}}];ntfCount(4);ntfRender()}
/* Temas por temporada (hora local). Año Nuevo: 28 dic – 2 ene; San Valentín: 10–14 feb; Halloween: 24–31 oct; Navidad: 15–25 dic. Se apagan en ⚙ o en la píldora. */
let NY_DEMO=false,SZ_DEMO="";
const SZ={newyear:{key:"newYearTheme"},valentine:{key:"themeValentine",day:[1,14],icon:'<svg viewBox="0 0 64 64"><path fill="#c22f63" d="M44 52C30 44 24 36 24 29c0-6 4-10 10-10 4 0 8 2 10 6 2-4 6-6 10-6 6 0 9 4 9 10 0 7-5 15-19 23z"/><path fill="#ff5c93" d="M25 56C10 47 3 39 3 31c0-7 5-12 11-12 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 5 11 12 0 8-7 16-22 25z"/></svg>'},
  halloween:{key:"themeHalloween",day:[9,31],icon:'<svg viewBox="0 0 64 64"><path fill="#5b8a3c" d="M30 6h6l-1 12h-5z"/><ellipse fill="#e8720c" cx="32" cy="38" rx="28" ry="21"/><ellipse fill="#ff9326" cx="32" cy="38" rx="17" ry="21"/><path fill="#3a1d02" d="M19 29l8 8H14zM45 29l5 8H37zM15 44c5 3 8-1 11 2l6 3 6-3c3-3 6 1 11-2-3 8-9 12-17 12s-14-4-17-12z"/></svg>'},
  xmas:{key:"themeXmas",day:[11,25],icon:'<svg viewBox="0 0 64 64"><path fill="#ffd451" d="M32 1l3 7 7 1-5 4 1 7-6-4-6 4 1-7-5-4 7-1z"/><path fill="#1f8a4c" d="M32 12l15 19h-7l12 16h-8l11 12H9l11-12h-8l12-16h-7z"/><path fill="#7a4a21" d="M28 59h8v5h-8z"/><g fill="#ff5b5b"><circle cx="28" cy="28" r="2.6"/><circle cx="39" cy="42" r="2.6"/><circle cx="22" cy="52" r="2.6"/></g><g fill="#ffd451"><circle cx="35" cy="34" r="2.6"/><circle cx="26" cy="43" r="2.6"/><circle cx="42" cy="53" r="2.6"/></g></svg>'}};
function szNow(d){const m=d.getMonth(),n=d.getDate();return(m===11&&n>=28)||(m===0&&n<=2)?"newyear":m===1&&n>=10&&n<=14?"valentine":m===9&&n>=24?"halloween":m===11&&n>=15&&n<=25?"xmas":""}
function nyTick(){if(document.hidden)return;const now=new Date(),c=S.config||{},season=SZ_DEMO||(NY_DEMO?"newyear":szNow(now)),on=!!season&&c.seasonThemes!==false&&c[SZ[season].key]!==false,r=document.documentElement,cls=on?"ny sz-"+season:"";
  if((r.dataset.sz||"")!==cls){r.classList.remove("ny","sz-newyear","sz-valentine","sz-halloween","sz-xmas");if(on)r.classList.add("ny","sz-"+season);r.dataset.sz=cls;fitHeader();movePill(false)}
  $("#nyPill").hidden=!on;if(on)$("#nyPill span").textContent=t("sz_on").replace("{n}",t("sz_"+season));
  const year=now.getMonth()===0&&!NY_DEMO?now.getFullYear():now.getFullYear()+1,ver=$("#ver");
  const sub=on&&season==="newyear"?" · "+t("ny_sub").replace("{y}",year):"";if(ver.dataset.ny!==sub){ver.dataset.ny=sub;fitHeader()}
  let box=$("#nyCount");if(!on){if(box)box.remove();return}
  if(!box){box=document.createElement("div");box.id="nyCount";box.className="ny-count";$("#v-status .grid").prepend(box)}
  let target=new Date(year,0,1),dayTxt="";
  if(season!=="newyear"){const d=SZ[season].day;target=new Date(now.getFullYear()+(SZ_DEMO&&new Date(now.getFullYear(),d[0],d[1])<now?1:0),d[0],d[1]);dayTxt=target.toLocaleDateString(LOC(),{day:"numeric",month:"long"})}
  const left=target-now,s=Math.max(0,Math.floor(left/1000)),cells=[[Math.floor(s/86400),"ny_d"],[Math.floor(s%86400/3600),"ny_h"],[Math.floor(s%3600/60),"ny_m"],[s%60,"ny_s"]];
  const head=season==="newyear"?`<div class="ny-h"><small>${t("ny_count")}</small><b class="ny-y">${year}</b></div>`:`<span class="sz-ic">${SZ[season].icon}</span><div class="ny-h"><small>${t("sz_left").replace("{n}",t("sz_"+season))}</small><b class="sz-day">${dayTxt}</b></div>`;
  const html=left<=0?(season==="newyear"?`<b class="ny-t">${t("ny_happy").replace("{y}",year)}</b>`:`<span class="sz-ic">${SZ[season].icon}</span><b class="ny-t">${t("sz_hi_"+season)}</b>`):`${head}<div class="ny-cells">${cells.map(c=>`<div><b>${String(c[0]).padStart(2,"0")}</b><small>${t(c[1])}</small></div>`).join("")}</div><small class="ny-note">${season==="newyear"?t("ny_note"):t("sz_note").replace("{n}",t("sz_hi_"+season))}</small>`;
  if(box._h!==html){box._h=html;box.innerHTML=html}}
function nyWire(){$("#nyOff").onclick=async()=>{const s=SZ_DEMO||(NY_DEMO?"newyear":szNow(new Date()));if(!s)return;const k=SZ[s].key;S.config[k]=false;bindFields();nyTick();const r=await call("set_config",{[k]:false});if(r)S.config=r.config}}
/* Novedades: se abre al pulsar «Versión X» y sola tras actualizar. Solo anima transform y opacity. */
let newsCur=null,newsY=8;
const NEWS_K={nuevo:["nw_new","n"],mejora:["nw_imp","m"],cambio:["nw_chg","c"],arreglo:["nw_fix","a"],seguridad:["nw_sec","s"],privacidad:["nw_prv","s"],aviso:["nw_warn","v"]};
const newsIsOpen=()=>!$("#VN").hidden;
const newsAn=(el,f,ms,delay=0,easing="cubic-bezier(.2,.8,.2,1)")=>{if(el&&el.animate&&document.documentElement.dataset.motion!=="reduced")el.animate(f,{duration:ms,delay,easing,fill:"backwards"})};
const newsDate=s=>{const[y,m,d]=s.split("-");return new Date(y,m-1,d).toLocaleDateString(LOC(),{day:"numeric",month:"short",year:"numeric"})};
/* imágenes: primero la página (así se puede subir o cambiar un banner sin sacar update), luego las de la app y al final el logo */
const NEWS_WEB="https://claude-presence.willig.workers.dev/img/novedades/";
function newsSrc(im,v,k){let n=0,tm;const src=[NEWS_WEB+`${v}_${k}.webp`,`img/novedades/${v}_${k}.webp`,"img/logo.png"];
  const go=()=>{clearTimeout(tm);if(n>=src.length){im.onerror=null;return}if(n===2&&k!=="mini")im.style.objectFit="contain";im.src=src[n++];if(n===1)tm=setTimeout(()=>{if(!im.complete||!im.naturalWidth)go()},2500)};
  im.onerror=go;im.onload=()=>clearTimeout(tm);go()}
function newsBodyOf(x){const L=lang==="en"?"en":"es";let last="";
  $("#newsBody").innerHTML=`<div class="bt"><h3>${esc(x.titulo[L])}</h3><span class="chip">v${x.version}</span>${x.version===S.version?`<span class="chip on">${t("news_inst")}</span>`:""}<span class="d">${newsDate(x.fecha)}</span></div><div class="nl">`
    +x.cambios[L].map(c=>{const k=NEWS_K[c[0]]||NEWS_K.cambio,first=c[0]!==last;last=c[0];return(first?`<span class="tg ${k[1]}">${t(k[0])}</span>`:"<span></span>")+`<div>${esc(c[1])}</div>`}).join("")+"</div>";$("#newsBody").scrollTop=0}
function newsPick(v,first){const x=NEWS.find(n=>n.version===v);if(!x||x===newsCur)return;const it=$(`.vi[data-v="${v}"]`),y=it.offsetTop,L=lang==="en"?"en":"es",sel=$(".vsel"),hw=$("#newsImg");
  const old=hw.lastElementChild,im=new Image();im.alt="";newsSrc(im,v,L);hw.appendChild(im);
  sel.style.transform=`translateY(${y}px)`;
  if(first){newsAn(im,[{opacity:0,transform:"scale(1.07)"},{opacity:1,transform:"none"}],850,130)}
  else{newsAn(im,[{opacity:0,transform:"scale(1.05)"},{opacity:1,transform:"none"}],420,90);newsAn(sel,[{transform:`translateY(${newsY}px)`},{transform:`translateY(${y}px)`}],340)}
  if(old)setTimeout(()=>{while(hw.firstElementChild!==hw.lastElementChild)hw.firstElementChild.remove()},560);
  newsY=y;newsCur=x;newsBodyOf(x);
  [...$("#newsBody").querySelectorAll(".bt,.nl>*")].forEach((e,i)=>newsAn(e,[{opacity:0,transform:`translateY(${first?12:8}px)`},{opacity:1,transform:"none"}],first?380:300,(first?330:40)+(first?45:35)*(i>>1)))}
function openNews(){const N=$("#VN");if(!N.hidden)return;N.style.setProperty("--newstop",$("header").getBoundingClientRect().bottom+"px");
  drawer(false);ntfOpen(false);$$(".dialog.on").forEach(d=>d.classList.remove("on"));N.hidden=false;newsCur=null;$("#newsImg").innerHTML="";
  const L=lang==="en"?"en":"es";
  $("#newsList").innerHTML='<div class="vsel"></div>'+NEWS.map(d=>`<button class="vi${d.version===S.version?" inst":""}" data-v="${d.version}"><span class="th"><img data-nv="${d.version}" alt=""></span><div class="t"><b>${esc(d.titulo[L])}</b><small><em>${d.version}</em> · ${newsDate(d.fecha)}</small></div>${d.version===S.version?`<span class="itag">${t("news_inst")}</span>`:""}</button>`).join("");
  $$("#newsList img[data-nv]").forEach(im=>newsSrc(im,im.dataset.nv,"mini"));
  $$("#VN .card").forEach((e,i)=>newsAn(e,[{opacity:0,transform:"translateY(26px) scale(.975)"},{opacity:1,transform:"none"}],500,90+i*70));
  newsAn($("#VN .nh"),[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],360,90);
  $$(".vi").slice(0,9).forEach((e,i)=>newsAn(e,[{opacity:0,transform:"translateX(-16px)"},{opacity:1,transform:"none"}],400,200+i*38));
  $("#newsList").scrollTop=0;newsPick((NEWS.find(n=>n.version===S.version)||NEWS[0]).version,true)}
function closeNews(){const N=$("#VN");if(N.hidden)return;if(!N.animate||document.documentElement.dataset.motion==="reduced"){N.hidden=true;return}
  const a=N.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(14px)"}],{duration:190,easing:"ease-in"});a.onfinish=()=>{N.hidden=true}}
function newsWire(){$("#newsList").onclick=e=>{const b=e.target.closest(".vi");if(b)newsPick(b.dataset.v)};
  $("#newsClose").onclick=closeNews;
  $("#newsCheck").onclick=()=>{closeNews();versionClick()};
  addEventListener("keydown",e=>{if(e.key==="Escape")closeNews()})}
/* tras actualizar se abre sola una vez; en una instalación nueva solo se anota la versión */
async function newsAuto(){const c=S.config||{};if(!S.version||c.newsSeen===S.version)return;
  if(!c.tutorialDone){const r=await call("set_config",{newsSeen:S.version});if(r)S.config=r.config;return}
  if(document.hidden||document.querySelector(".dialog.on")||$("#tut").classList.contains("on")){setTimeout(newsAuto,3000);return}
  const r=await call("set_config",{newsSeen:S.version});if(r)S.config=r.config;openNews()}
/* Cuenta de Discord: Tus PCs, Perfil público, historial por PC y resumen semanal */
let ACC=null,PROF=null,accAt=0,GPC="me";
const accLinked=()=>!!(S.config&&S.config.rankJoined&&S.config.rankName);
const account=(what,extra)=>call("account",what,extra||{});
const MOCK_ACC={linked:true,time:Math.floor(Date.now()/1000),pcs:[{n:1,me:false,last:Math.floor(Date.now()/1000)-86400,minutes:8200,games:[{name:"ROBLOX",seconds:194400,sessions:18},{name:"Fortnite",seconds:111600,sessions:9},{name:"Minecraft",seconds:39600,sessions:4}]},{n:2,me:true,last:Math.floor(Date.now()/1000),minutes:2140,games:null}]};
const MOCK_PROF={linked:true,slug:"mochi",pub:true,photo:true,rank:true,streak:true,badges:true,home:true};
async function loadAccount(force){if(!accLinked()){ACC=PROF=null;renderAccount();return}
  if(!force&&Date.now()-accAt<20000){renderAccount();return}accAt=Date.now();
  if(api){const[a,p]=await Promise.all([account("get"),account("profile")]);ACC=a;PROF=p;if(a&&a.off){S.config.rankJoined=false;S.config.rankName="";rkCard();bindFields()}}else{ACC=MOCK_ACC;PROF=MOCK_PROF}
  renderAccount();renderGameStats()}
function renderAccount(){const pc=$("#pcBody"),pp=$("#ppBody");if(!pc||!pp)return;
  const login=`<button class="btn rk-dc" data-login>${t("rk_login")}</button>`,linked=accLinked();
  $("#pcGames").hidden=!linked;$("#ppSwW").hidden=!(linked&&PROF&&PROF.linked);$("#pcSent").hidden=true;
  if(!linked){pc.innerHTML=`<p class="d">${t("pc_login_d")}</p>${login}<small class="hint">${t("pc_sent_d")}</small>`;pp.innerHTML=login}
  else{
    if(!ACC||!ACC.linked)pc.innerHTML=`<p class="d">${t(ACC?"pc_login_d":"rk_off")}</p>${ACC?login:""}`;
    else{const now=ACC.time||Date.now()/1000;
      pc.innerHTML=ACC.pcs.map(p=>{const on=p.me||now-p.last<900;return`<div class="pc-row"><div class="gt"><b>PC ${p.n}${p.me?` <span class="chip">${t("pc_this")}</span>`:""}</b><small class="${on?"on":""}">${on?"● "+t("pc_active"):t("pc_last").replace("{t}",fmtAgo(p.last))}</small></div><span class="mn">${rkMin(p.minutes)}</span>${p.me?"":`<button class="btn ghost sm" data-off="${p.n}">${t("pc_off")}</button>`}</div>`}).join("")}
    if(!PROF||!PROF.linked)pp.innerHTML=`<p class="d">${t(PROF?"pp_need":"rk_off")}</p>${PROF?login:""}`;
    else{$("#ppPub").checked=PROF.pub;
      const url="https://claude-presence.willig.workers.dev/u/"+PROF.slug,row=(k,l)=>`<div class="row"><label>${t(l)}</label><label class="switch"><input type="checkbox" data-pp="${k}"${PROF[k]?" checked":""}><i></i></label></div>`;
      pp.innerHTML=PROF.pub?`<div class="pp-link"><input readonly value="${esc(url.replace("https://",""))}"><button class="btn sm" data-copy="${esc(url)}">${t("pp_copy")}</button><button class="btn ghost sm" data-open="${esc(url)}">${t("pp_open")}</button></div>${row("photo","pp_photo")}${row("rank","pp_rank")}${row("streak","pp_streak")}${row("badges","pp_badges")}<div class="row"><div class="l"><label>${t("pp_app")}</label><small>${t("pp_app_d")}</small></div><label class="switch"><input type="checkbox" data-app${S.config.profileApp?" checked":""}><i></i></label></div><div class="row"><div class="l"><label>${t("pp_games")}</label><small>${t("pp_games_d")}</small></div><label class="switch"><input type="checkbox" data-games${S.config.profileGames?" checked":""}><i></i></label></div><div class="row"><div class="l"><label>${t("pp_artists")}</label><small>${t("pp_artists_d")}</small></div><label class="switch"><input type="checkbox" data-artists${S.config.profileArtists?" checked":""}><i></i></label></div>${row("home","pp_home")}<small class="hint">${t("pp_note")}</small>`:""}}
  $$("[data-login]").forEach(b=>b.onclick=rkLogin)}
async function setProfile(patch){const r=api?await account("setProfile",patch):Object.assign(MOCK_PROF,patch);if(!r||!r.linked){toast(t("rk_err"));renderAccount();return}PROF=r;renderAccount();const s=api&&await call("get_state");if(s)S.config=s.config}
/* historial de juegos: «Todas», PC 1, PC 2… La PC activa usa sus datos locales */
function pcView(local){const el=$("#gPc");if(!el)return null;const pcs=ACC&&ACC.linked?ACC.pcs:[];
  el.hidden=pcs.length<2;if(el.hidden){GPC="me";return null}
  const me=pcs.find(p=>p.me),cur=GPC==="me"&&me?String(me.n):GPC;
  el.innerHTML=[["all",t("pc_all")],...pcs.map(p=>[String(p.n),(p.me?"● ":"")+"PC "+p.n])].map(x=>`<button class="opt${x[0]===cur?" on":""}" data-pc="${x[0]}">${x[1]}</button>`).join("");
  if(GPC==="me"||(me&&cur===String(me.n))||!local)return null;
  const mine=local.top.map(x=>({name:x.name,icon:x.icon,totalSeconds:x.totalSeconds,sessions:x.sessions})),sum=new Map();
  const add=list=>(list||[]).forEach(g=>{const k=g.name.toLowerCase(),o=sum.get(k),sec=g.totalSeconds??g.seconds;if(o){o.totalSeconds+=sec;o.sessions+=g.sessions;o.icon=o.icon||g.icon}else sum.set(k,{name:g.name,icon:g.icon||"",totalSeconds:sec,sessions:g.sessions})});
  if(GPC==="all"){add(mine);pcs.filter(p=>!p.me).forEach(p=>add(p.games))}else add((pcs.find(p=>String(p.n)===GPC)||{}).games);
  const top=[...sum.values()].sort((a,b)=>b.totalSeconds-a.totalSeconds).map(x=>({...x,periodSeconds:x.totalSeconds,icon:x.icon||(mine.find(m=>m.name.toLowerCase()===x.name.toLowerCase())||{}).icon||""}));
  return{top,recent:top,total:top.reduce((a,x)=>a+x.totalSeconds,0)}}
/* resumen de la semana pasada */
async function openWeek(){const w=api?await call("get_week"):{from:"2026-12-21",to:"2026-12-27",days:[7200,5400,10800,4500,9000,17400,11700],total:66000,prev:58200,game:{name:"Minecraft",seconds:24300,icon:"img/demo/minecraft.png"},streak:12,shield:true};if(!w)return;
  const r=accLinked()?(api?await account("week"):{rank:2,prevRank:3,toFirst:140}):null,day=s=>{const[y,m,d]=s.split("-");return new Date(y,m-1,d).toLocaleDateString(LOC(),{day:"numeric",month:"long"})};
  const max=Math.max(1,...w.days),diff=w.total-w.prev,rank=r&&r.rank;
  $("#wkRange").textContent=t("wk_range").replace("{a}",day(w.from)).replace("{b}",day(w.to));
  $("#wkBody").innerHTML=`<div class="wk-top"><div><small>${t("wk_time")}</small><b class="wk-total">${fmtDur(w.total)}</b><small>${t(diff>=0?"wk_more":"wk_less").replace("{t}",fmtDur(Math.abs(diff)))}</small></div><div class="wk-bars">${w.days.map((s,i)=>`<div class="${s===max?"top":""}" title="${fmtDur(s)}"><i style="height:${Math.max(4,Math.round(s/max*84))}px"></i>${t("wk_days").split(",")[i]}</div>`).join("")}</div></div>
  <div class="wk-cards"><div><small>${t("wk_game")}</small>${w.game?`<div class="wk-game"><span class="gi">${gIcon(w.game.icon,w.game.name)}</span><span><b>${esc(w.game.name)}</b><small>${fmtDur(w.game.seconds)}</small></span></div>`:`<b>—</b>`}</div>
  <div>${rank?`<small>Top Minutos</small><b>#${rank}${r.prevRank&&r.prevRank!==rank?` <span class="chip">${r.prevRank>rank?"▲ "+(r.prevRank-rank):"▼ "+(rank-r.prevRank)}</span>`:""}</b><small>${rank===1?t("rk_first"):t("wk_gap").replace("{n}",rkMin(r.toFirst))}</small>`:`<small>${t("wk_streak")}</small><b>🔥 ${w.streak}</b><small>${t("wk_streak_d")}</small>`}</div></div>
  ${w.shield?`<div class="sk-sh on" style="margin:0 0 16px">${SHIELD(true,"Wk")}<div><b>${t("sh_week")}</b><small>${t("sh_ready_d")}</small></div></div>`:""}
  <div class="btns"><button class="btn" id="wkShare">${t("wk_share")}</button><button class="btn ghost" id="wkTop">${t("rk_open")}</button></div>`;
  $("#wkShare").onclick=()=>{$("#dWeek").classList.remove("on");go("adv");setTimeout(()=>$("#btnShare").click(),900)};
  $("#wkTop").onclick=()=>{$("#dWeek").classList.remove("on");openRank("week")};
  openD("#dWeek")}
function accWire(){$("#gPc").onclick=e=>{const b=e.target.closest("[data-pc]");if(!b)return;const me=ACC.pcs.find(p=>p.me);GPC=me&&b.dataset.pc===String(me.n)?"me":b.dataset.pc;renderGameStats()};
  $("#ppPub").onchange=e=>setProfile({pub:e.target.checked});
  $("#ppBody").addEventListener("change",e=>{const k=e.target.dataset.pp;if(k)setProfile({[k]:e.target.checked});if(e.target.dataset.app!==undefined){S.config.profileApp=e.target.checked;call("set_config",{profileApp:e.target.checked})}if(e.target.dataset.games!==undefined){S.config.profileGames=e.target.checked;call("set_config",{profileGames:e.target.checked})}if(e.target.dataset.artists!==undefined){S.config.profileArtists=e.target.checked;call("set_config",{profileArtists:e.target.checked})}});
  $("#ppBody").addEventListener("click",async e=>{const c=e.target.closest("[data-copy]"),o=e.target.closest("[data-open]");if(c){try{await navigator.clipboard.writeText(c.dataset.copy);toast(t("copied"))}catch(x){}}if(o)call("open_url",o.dataset.open)});
  $("#pcBody").addEventListener("click",e=>{const b=e.target.closest("[data-off]");if(b)confirmBox(t("pc_off_q").replace("{n}",b.dataset.off),async()=>{const r=await account("disconnect",{n:Number(b.dataset.off)});if(r&&r.ok){toast(t("done"));loadAccount(true)}else toast(t("rk_err"))})});
  $('[data-k="syncGames"]').addEventListener("change",()=>setTimeout(()=>call("sync_games"),900))}
/* Tus insignias: resumen en Inicio y menú con todos los avances. Definiciones en badges-data.js */
let BDG=null,bdSel="streak";
const MOCK_BDG={nums:{minutes:5964,days:41,best:11,podium:5,champ:0,hours:212,topGame:64,games:2,songs:1340,artists:44,night:false,duo:true,first:1,founder:1,ny2027:0,pcs:0,ambassador:0},show:["streak","minutes"],
  earned:{"streak:1":1,"streak:2":1,"streak:3":1,"minutes:1":1,"days:1":1,"days:2":1,"podium:1":1,"podium:2":1,"gamer:1":1,"gamer:2":1,"gamer:3":1,"loyal:1":1,"loyal:2":1,"music:1":1,"music:2":1,"artists:1":1,"duo:1":1,"first:1":1,"founder:1":1},
  games:[{name:"Minecraft",hours:264,icon:""},{name:"ROBLOX",hours:71,icon:""},{name:"Counter-Strike 2",hours:6,icon:""}],
  artists:[{name:"IVE",hours:64,icon:""},{name:"aespa",hours:118,icon:""}]};
const bdLang=()=>lang==="en"?"en":"es";
const bdLevel=id=>{let n=0;for(const k in BDG.earned){const[i,l]=k.split(":");if(i===id)n=Math.max(n,+l)}return n};
const flameColorFor=d=>["classic","amber","blue","green","purple","pink","gold","cosmic","galaxy"][Math.max(0,[1,3,7,14,30,60,100,200,365].filter(x=>x<=d).length-1)];
const bdIcon=(b,l,size)=>b.id==="streak"?(window.FLAME?FLAME.svg(flameColorFor(b.steps[Math.max(0,l-1)]),"bd"+l+(size||"")):""):medal(b,Math.max(1,l),size||44);
const bdDate=ts=>ts>1e6?new Date(ts*1000).toLocaleDateString(LOC(),{day:"numeric",month:"short"}):"";
const bdColor=(b,l)=>b.id==="streak"?"var(--accent)":(b.color||METALS[Math.min(4,l)])[0];
/* cuánto lleva y cuánto falta para el siguiente nivel */
function bdProg(b){const l=bdLevel(b.id),next=b.steps[l],n=Number(BDG.nums[b.key]||0);return{l,next,n,left:next?Math.max(1,next-n):0,pct:next?Math.min(100,n/next*100):100}}
const bdLeft=(b,p)=>b.steps.length===1?t(p.l?"bd_won":"bd_pending"):p.next?t("bd_left").replace("{n}",p.left.toLocaleString(LOC())).replace("{u}",p.left===1?t("bd_u_"+b.id).replace(/(?<=^(día|semana|juego|artist|day|week|game|song))s$|(?<=^artista)s$|(?<=^canci)ones$/,m=>m==="ones"?"ón":""):t("bd_u_"+b.id)):t("bd_max");
async function loadBadges(){BDG=api?await call("get_badges"):MOCK_BDG;renderBadges()}
function renderBadges(){const box=$("#bdRow");if(!box||!BDG)return;const L=bdLang(),got=BADGES.filter(b=>bdLevel(b.id));
  $("#bdCount").textContent=t("bd_count").replace("{n}",got.length).replace("{m}",BADGES.length);
  box.innerHTML=got.slice(0,8).map(b=>`<span title="${esc(b[L])}">${bdIcon(b,bdLevel(b.id))}</span>`).join("");
  const near=BADGES.filter(b=>b.steps.length>1).map(b=>[b,bdProg(b)]).filter(x=>x[1].next&&x[1].n>0).sort((a,b)=>b[1].pct-a[1].pct)[0];
  $("#bdNear").textContent=near?near[0][L]+": "+bdLeft(near[0],near[1]):t("bd_d");
  if($("#dBadges").classList.contains("on"))renderMenu()}
function renderMenu(){const L=bdLang(),got=BADGES.filter(b=>bdLevel(b.id)).length,games=BDG.games||[],arts=BDG.artists||[];
  const tile=b=>{const p=bdProg(b),many=b.steps.length>1;return`<button class="bd-t${p.l?"":" lock"}${bdSel===b.id?" on":""}" data-sel="${b.id}">${BDG.show.includes(b.id)?'<span class="star">★</span>':""}${bdIcon(b,p.l,48)}<b>${esc(b[L])}</b><small>${bdLeft(b,p)}</small>${many&&p.next?`<div class="bd-bar"><i style="width:${p.pct}%;background:${bdColor(b,p.l)}"></i></div>`:""}</button>`};
  /* k: "g" = juego, "a" = artista */
  const gtile=k=>(g,i)=>{const l=gameLevel(g.hours);return`<button class="bd-t${l?"":" lock"}${bdSel===k+i?" on":""}" data-sel="${k}${i}">${BDG.show.includes(k+":"+g.name)?'<span class="star">★</span>':""}${(k==="a"?fanMedal:gameMedal)(g.hours,esc(g.icon),48)}<b>${esc(k==="a"?fanName(g.name,L):g.name)}</b><small>${l?LEVELS[L][l-1]:t("bd_pending")} · ${g.hours} h</small></button>`};
  $("#bdGrid").innerHTML=`<h3>${t("bd_t")}</h3><small>${t("bd_count").replace("{n}",got).replace("{m}",BADGES.length)}. ${t("bd_forever")}</small><h4>${t("bd_levels")}</h4><div class="bd-tiles">${BADGES.filter(b=>b.steps.length>1).map(tile).join("")}</div><h4>${t("bd_special")}</h4><div class="bd-tiles">${BADGES.filter(b=>b.steps.length===1).map(tile).join("")}</div>${games.length?`<h4>${t("bd_games")}</h4><div class="bd-tiles">${games.map(gtile("g")).join("")}</div>`:""}${arts.length?`<h4>${t("bd_artists")}</h4><div class="bd-tiles">${arts.map(gtile("a")).join("")}</div>`:""}`;
  const x=`<button class="btn ghost sm" id="bdClose">✕</button>`,k=bdSel[0],g=(k==="g"?games:k==="a"?arts:[])[+bdSel.slice(1)],gm=k==="a"?fanMedal:gameMedal;
  const rows=(steps,have,icon,dates,unit)=>steps.map((s,i)=>`<div class="bd-lv${i<have?"":" lock"}">${icon(i+1)}<span>${steps.length>5?Number(s).toLocaleString(LOC())+" "+unit:steps.length>1?LEVELS[L][i]:t("bd_won")}</span>${i<have&&dates(i+1)?`<small>✓ ${dates(i+1)}</small>`:`<span>${steps.length>5?"":Number(s).toLocaleString(LOC())+" "+unit}</span>`}</div>`).join("");
  if(g){const l=gameLevel(g.hours),next=GAME_STEPS[l];
    $("#bdSide").innerHTML=x+gm(g.hours,esc(g.icon),104)+`<h3>${esc(k==="a"?fanName(g.name,L):g.name)}</h3><p>${l?LEVELS[L][l-1]:t("bd_pending")}</p>${next?`<b>${t("bd_next").replace("{a}",g.hours).replace("{b}",next).replace("{u}","h")}</b><div class="bd-bar"><i style="width:${Math.min(100,g.hours/next*100)}%;background:${METALS[l][0]}"></i></div>`:""}${rows(GAME_STEPS,l,i=>gm(GAME_STEPS[i-1],esc(g.icon),28),()=>"","h")}${l?`<div class="row"><div class="l"><label>${t("bd_show")}</label><small>${t("bd_chosen").replace("{n}",BDG.show.length)}</small></div><label class="switch"><input type="checkbox" data-bd="${k}:${esc(g.name)}"${BDG.show.includes(k+":"+g.name)?" checked":""}><i></i></label></div>`:""}<small class="hint">${t(k==="a"?"bd_artists_hint":"bd_games_hint")}</small>`;return}
  const b=BADGES.find(y=>y.id===bdSel)||BADGES[0],p=bdProg(b),many=b.steps.length>1,unit=many?t("bd_u_"+b.id):"";
  $("#bdSide").innerHTML=x+bdIcon(b,p.l,104)+`<h3>${esc(b[L])}</h3><p>${needText(b.id,L,p.next||b.steps[b.steps.length-1])}</p>${many&&p.next?`<b>${t("bd_next").replace("{a}",Math.min(p.n,p.next).toLocaleString(LOC())).replace("{b}",p.next.toLocaleString(LOC())).replace("{u}",unit)}</b><div class="bd-bar"><i style="width:${p.pct}%;background:${bdColor(b,p.l)}"></i></div>`:""}${many?rows(b.steps,p.l,i=>bdIcon(b,i,28),i=>bdDate(BDG.earned[b.id+":"+i]),unit):p.l?`<small class="hint">✓ ${bdDate(BDG.earned[b.id+":1"])}</small>`:""}${p.l?`<div class="row"><div class="l"><label>${t("bd_show")}</label><small>${t("bd_chosen").replace("{n}",BDG.show.length)}</small></div><label class="switch"><input type="checkbox" data-bd="${b.id}"${BDG.show.includes(b.id)?" checked":""}><i></i></label></div>`:""}`}
function openBadges(){$("#dBadges").classList.add("on");renderMenu();loadBadges()}
function bdWire(){$("#bdMore").onclick=openBadges;const d=$("#dBadges");
  d.addEventListener("click",e=>{const s=e.target.closest("[data-sel]");if(s){bdSel=s.dataset.sel;renderMenu()}if(e.target===d||e.target.id==="bdClose")d.classList.remove("on")});
  d.addEventListener("change",e=>{const id=e.target.dataset.bd;if(!id)return;
    if(e.target.checked&&BDG.show.length>=6){e.target.checked=false;toast(t("bd_full"));return}
    BDG.show=e.target.checked?[...BDG.show,id]:BDG.show.filter(x=>x!==id);call("badge_show",BDG.show);renderMenu()})}
/* Amigos, chat temporal (solo mensajes ya hechos), perfil dentro de la app e invitaciones */
const SITE="https://claude-presence.willig.workers.dev";
let FR=null,frAt=0,frMenu="",CHAT=null,chatT=0,pendingCode="",IV=null;
Object.assign(I18N.es,{chat_ph:"Escribe un mensaje…",chat_go:"Enviar",chat_long:"Máximo 200 caracteres.",chat_oldver:"Tu amigo tiene una versión sin mensajes libres y no le llegó. Dile que actualice FreePresence."});
Object.assign(I18N.en,{chat_ph:"Write a message…",chat_go:"Send",chat_long:"200 characters max.",chat_oldver:"Your friend has a version without free messages, so it didn't arrive. Ask them to update FreePresence."});
const friends=(op,extra)=>call("friends",op,extra||{});
const MOCK_FR={ok:true,code:"7K3M-9QXD",share:true,sg:true,sm:false,st:true,requests:[{fid:"t",state:"in",name:"Teo",avatar:""}],friends:[{fid:"a",name:"Luna",avatar:"",share:true,online:true,now:{game:"Minecraft",since:Date.now()/1000-2500},slug:"luna",bg:"purple",unread:0},{fid:"b",name:"Nico",avatar:"",share:true,online:true,now:{song:"LOVE DIVE - IVE"},slug:"",bg:"blue",unread:1}]};
const frAv=(u,extra)=>`<span class="fr-av${u.online?" on":""}${extra||""}">${httpsUrl(u.avatar)?`<img src="${esc(u.avatar)}" alt="">`:esc((u.name||"?").charAt(0).toUpperCase())}</span>`;
const frDoing=f=>{if(!f.online)return t("fr_offline");const n=f.now;if(!n)return t("fr_idle");
  const what=n.game?t("fr_playing").replace("{g}",n.game):t("fr_listening").replace("{s}",n.song);return n.since&&n.game?what+" · "+fmtDur(Math.max(0,Date.now()/1000-n.since)):what};
const copyText=async v=>{try{await navigator.clipboard.writeText(v);toast(t("copied"))}catch(x){}};
async function loadSocial(force){if(!accLinked()){FR=IV=null;renderFriends();renderInvite();return}
  if(!force&&Date.now()-frAt<20000){renderFriends();return}frAt=Date.now();
  if(api){if(!FR){frLoading=true;renderFriends()}const[f,i]=await Promise.all([friends("sync"),call("invite","mine","")]);frLoading=false;FR=f&&f.ok?f:FR;IV=i&&i.ok?i:IV}else{FR=MOCK_FR;IV={ok:true,code:"mochi",people:[]}}
  renderFriends();renderInvite()}
function frSet(r){if(r&&r.ok&&r.friends){FR=r;renderFriends();return true}toast(t(r&&I18N.es["fr_e_"+r.err]?"fr_e_"+r.err:"rk_err"));return false}
/* el cuadro crece o encoge con la misma animación que el ranking, en vez de saltar */
function frAnim(box,draw){if(!box)return;const seen=box.offsetParent!==null,h0=box.offsetHeight;clearTimeout(box._tm);box.style.transition=box.style.height=box.style.overflow="";
  draw();const h1=box.offsetHeight;if(!seen||!h0||h0===h1)return;
  box.style.overflow="hidden";box.style.height=h0+"px";void box.offsetHeight;box.style.transition="height .45s cubic-bezier(.4,0,.2,1)";box.style.height=h1+"px";
  box._tm=setTimeout(()=>{box.style.transition=box.style.height=box.style.overflow=""},480)}
let frFresh="",frLoading=false,frShown=false;
const FR_SK=`<div class="fr-row fr-skr"><i class="sk-b" style="width:38px;height:38px;border-radius:50%"></i><div class="gt"><i class="sk-b" style="width:120px;height:12px;margin-bottom:6px"></i><i class="sk-b" style="width:170px;height:10px"></i></div><span></span><i class="sk-b" style="width:74px;height:28px;border-radius:9px"></i><i class="sk-b" style="width:34px;height:28px;border-radius:9px"></i></div>`.repeat(2);
function frRow(f){const n=f.now;return`<div class="fr-row">${frAv(f)}<div class="gt"><b>${esc(f.name)} ${f.unread?`<span class="fr-dot">● ${f.unread}</span>`:""}</b><small>${esc(frDoing(f))}</small></div>
  ${n&&httpsUrl(n.icon)?`<img class="fr-gi" src="${esc(n.icon)}" alt="">`:"<span></span>"}<button class="btn sm fr-msg" data-chat="${f.fid}"${f.online?"":" disabled"}>${t("fr_msg")}</button><button class="btn ghost sm" data-menu="${f.fid}" aria-label="menu">···</button>
  ${frMenu===f.fid?`<div class="fr-menu${frFresh===f.fid?" in":""}">${f.slug?`<button class="btn ghost sm" data-pf="${esc(f.slug)}">${t("fr_profile")}</button>`:`<span class="chip">${t("fr_noprofile")}</span>`}<button class="btn ghost sm" data-fr="mute" data-fid="${f.fid}" data-on="${f.muted?"":"1"}">${t(f.muted?"fr_unmute":"fr_mute")}</button><button class="btn ghost sm" data-fr="remove" data-fid="${f.fid}">${t("fr_del")}</button><button class="btn ghost sm" data-fr="block" data-fid="${f.fid}">${t("fr_block")}</button></div>`:""}</div>`}
function renderFriends(){frAnim($("#frBody"),drawFriends)}
function drawFriends(){const box=$("#frBody");if(!box)return;renderShare();const ok=accLinked()&&FR;$("#frBtns").hidden=!ok;$("#frCount").textContent="";
  if(!ok&&accLinked()&&frLoading){box.innerHTML=FR_SK;return}
  if(!ok){box.innerHTML=accLinked()?`<p class="d">${t("rk_off")}</p>`:`<p class="d">${t("fr_login_d")}</p><button class="btn rk-dc" data-login>${t("rk_login")}</button>`;const b=box.querySelector("[data-login]");if(b)b.onclick=rkLogin;return}
  const on=FR.friends.filter(f=>f.online),show=FR.friends.filter(f=>f.online||f.unread);
  $("#frCount").textContent=on.length?t("fr_active").replace("{n}",on.length):"";$("#frAll").textContent=t("fr_all").replace("{n}",FR.friends.length);$("#frAll").hidden=!FR.friends.length;
  const req=FR.requests.filter(r=>r.state==="in").length;$("#frAdd").textContent=t("fr_add")+(req?" ("+req+")":"");
  const ask=FR.friends.length&&!FR.share&&!S.config.shareAsked?`<div class="fr-ask"><p class="d">${t("fr_ask")}</p><button class="btn sm" data-askshare="1">${t("fr_ask_yes")}</button> <button class="btn ghost sm" data-askshare="">${t("fr_ask_no")}</button></div>`:"";
  box.innerHTML=ask+(!FR.friends.length?`<p class="d">${t("fr_empty")}</p><button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_copy")}</button> <button class="btn ghost sm" data-add>${t("fr_have")}</button>`
    :show.length?show.map(frRow).join(""):`<p class="d">${t("fr_none_on")}</p>`);
  if(!frShown){frShown=true;box.classList.add("fr-first");setTimeout(()=>box.classList.remove("fr-first"),700)}
  if($("#dFriends").classList.contains("on"))renderFriendsDlg()}
/* Ajustes → «Amigos y perfil»: lo que se comparte vive en el servidor */
function renderShare(){const ok=accLinked()&&FR;$$("#drawer [data-share]").forEach(i=>{const k=i.dataset.share;i.disabled=!ok||(k!=="share"&&!FR.share);i.checked=!!(ok&&FR[k])});const h=$("#shareHint");if(h)h.hidden=ok}
async function setShare(e){const k=e.target.dataset.share;if(!k)return;frSet(await friends("share",{[k]:e.target.checked}));renderShare()}
let frView="add";
function openFriends(view){if(!FR)return;frView=view;openD("#dFriends");renderFriendsDlg()}
function renderFriendsDlg(){frAnim($("#frDlg"),drawFriendsDlg)}
function drawFriendsDlg(){const box=$("#frDlg"),typed=($("#frTheir")||{}).value||pendingCode;
  if(frView==="all"){box.innerHTML=`<h3>${t("fr_mine")}</h3>${FR.friends.map(frRow).join("")}`;return}
  box.innerHTML=`<h3>${t("fr_dlg_t")}</h3><p>${t("fr_dlg_d")}</p><h4>${t("fr_code")}</h4><div class="fr-code">${esc(FR.code)}<button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_link")}</button></div><button class="btn ghost sm" data-fr="newcode">${t("fr_newcode")}</button>
  <h4>${t("fr_their")}</h4><div class="fr-add"><input id="frTheir" maxlength="80" value="${esc(typed)}"><button class="btn" data-send>${t("fr_send")}</button></div>
  ${FR.requests.length?`<h4>${t("fr_req")}</h4>`+FR.requests.map(r=>`<div class="fr-row">${frAv(r)}<div class="gt"><b>${esc(r.name)}</b><small>${t(r.state==="in"?"fr_wants":"fr_waiting")}</small></div>${r.state==="in"?`<button class="btn sm" data-fr="accept" data-fid="${r.fid}">${t("fr_accept")}</button><button class="btn ghost sm" data-fr="reject" data-fid="${r.fid}">${t("fr_reject")}</button>`:`<span></span><button class="btn ghost sm" data-fr="cancel" data-fid="${r.fid}">${t("fr_cancel")}</button>`}</div>`).join(""):""}<small class="hint">${t("fr_see_set")}</small>`}
/* chat temporal: solo mensajes ya hechos; vive en la memoria del servidor */
const myTheme=()=>S.config.flameColor||"classic";
/* Mi tema; si no tengo, el de la otra persona; si ninguno, gris. */
function chatSkin(f){const id=myTheme()!=="classic"?myTheme():f.bg||"classic",th=window.FLAME?FLAME.theme(id):null,el=$("#chat");let bg=$("#chatBg");
  const plain=!th||th.id==="classic";el.classList.toggle("th",!plain);
  if(!plain){el.style.setProperty("--hi",th.c[2]);el.style.setProperty("--acc",th.c[6])}
  if(bg.dataset.th!==id){bg.dataset.th=id;bg.innerHTML=plain?"":FLAME.bg(id)}}
function chatHead(){const f=CHAT.f;$("#chatHead").innerHTML=`${frAv(f)}<div class="gt"><b>${esc(f.name)}</b><small>${esc(frDoing(f))}</small></div><button class="btn ghost sm" id="chatX">✕</button>`;
}
const chatText=m=>m.x?String(m.x).slice(0,200):(m.m|0)===0&&m.g?t("chat_play").replace("{g}",m.g):t("chat_q"+(m.m|0));
function openChat(fid){const f=FR&&FR.friends.find(x=>x.fid===fid);if(!f||!f.online)return;CHAT={f:{...f},msgs:[],seen:false};frMenu="";$("#dFriends").classList.remove("on");$("#dProfile").classList.remove("on");
  chatSkin(f);chatHead();$("#chat").classList.add("on");renderChat();chatPoll();chatFocus();clearInterval(chatT);chatT=setInterval(chatPoll,3000)}
/* todo texto del chat (también el que escribe otra persona) se pinta con textContent: nunca como HTML ni como enlace */
function renderChat(){const log=$("#chatLog"),key=JSON.stringify([CHAT.msgs,CHAT.seen,CHAT.online,CHAT.note,lang]);if(log._h===key)return;log._h=key;log.textContent="";
  const add=(tag,txt,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;log.appendChild(e)};
  add("p",t("chat_note"));CHAT.msgs.forEach(m=>add("div",chatText(m),m.mine?"me":""));
  if(CHAT.seen&&CHAT.msgs.length&&CHAT.msgs[CHAT.msgs.length-1].mine)add("small",t("chat_seen"));
  if(CHAT.online===false)add("p",t("chat_off"));if(CHAT.note)add("p",CHAT.note);log.scrollTop=log.scrollHeight}
function chatApply(r,fid){if(!CHAT||CHAT.f.fid!==fid||!r)return;if(r.ok){CHAT.note="";CHAT.msgs=r.msgs;CHAT.seen=r.seen;CHAT.online=r.online;if(r.now!==undefined&&JSON.stringify(r.now)!==JSON.stringify(CHAT.f.now)){CHAT.f.now=r.now;chatHead()}renderChat()}else {if(r.err==="oldver"){CHAT.note=t("chat_oldver");renderChat()}else toast(t(r.err==="slow"?"chat_slow":r.err==="offline"?"chat_off":r.err==="long"?"chat_long":"rk_err"))}}
async function chatPoll(){if(!CHAT||document.hidden||!api)return;const fid=CHAT.f.fid;chatApply(await friends("chat",{fid,tx:1}),fid)}
/* mensaje libre: hasta 200 caracteres; el servidor vuelve a comprobarlo */
async function chatSendText(){if(!CHAT)return;const el=$("#chatIn"),x=el.value.replace(/\s+/g," ").trim().slice(0,200);if(!x)return;const fid=CHAT.f.fid;
  if(!api){CHAT.msgs.push({mine:true,m:-1,x});el.value="";renderChat();return}
  const r=await friends("send",{fid,t:x,tx:1});chatApply(r,fid);if(r&&r.ok)el.value=""}
/* el chat abierto y a la vista no hace sonar el mensaje nuevo */
const chatFocus=()=>{if(api)call("chat_focus",CHAT&&!document.hidden?CHAT.f.fid:"")};
/* Perfiles (el tuyo y los de otros) como el banner de compartir */
let PF=null,PFD=null;
const pfClose=`<button class="btn ghost sm pf-x" data-pfx>✕</button>`;
const pfImg=(u,name)=>httpsUrl(u)||/^img\//.test(u||"")?`<img src="${esc(u)}" alt="">`:`<span class="fr-av">${esc((name||"?").charAt(0).toUpperCase())}</span>`;
const pfAvatar=(p,theme,frame)=>`<span class="pf-avx"><span class="pf-ph">${httpsUrl(p.avatar)?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||"?").charAt(0).toUpperCase())}</span>${frame?MARCO(theme):""}</span>`;
let pfN=0;
const pfMedal=(b,l,size)=>bdIcon(b,l,size).replace(/md-/g,`pf${++pfN}-`);
/* insignias por juego: en la lista de elegidas van como «g:Nombre del juego» */
const pfGameMedal=(g,size)=>(g.fan?fanMedal:gameMedal)(g.h,esc(httpsUrl(g.i)||/^(img\/|data:image\/)/.test(g.i||"")?g.i:""),size).replace(/md-/g,`pf${++pfN}-`);
const pfGame=(p,id)=>id.startsWith("g:")?(p.games||[]).find(g=>g.n===id.slice(2)&&gameLevel(g.h)):id.startsWith("a:")?pfFans(p).find(a=>a.n===id.slice(2)):null;
/* insignias por artista: «a:Nombre» */
const pfFans=p=>(p.artists||[]).filter(a=>gameLevel(a.h)).map(a=>({...a,fan:true}));
const pfGameName=g=>g.fan?fanName(g.n,bdLang()):g.n;
const MOCK_PF={ok:true,name:"Luna",avatar:"",streak:34,flame:"purple",places:{week:{rank:2,minutes:3120},month:{rank:4,minutes:9860},total:{rank:3,minutes:21400}},badges:{minutes:{lvl:2},gamer:{lvl:3},founder:{lvl:1}},show:[],games:[{n:"Minecraft",h:264}],now:{game:"Minecraft"}};
/* mi perfil: lo local manda (se ve al momento); del servidor salen nombre, foto y puesto */
async function myProfile(){const[srv]=await Promise.all([api&&accLinked()?call("profile_view","-me"):null,BDG?null:loadBadges()]),o=srv&&srv.ok?srv:api?{}:{...MOCK_PF,name:"mochi"};
  const badges={};BADGES.forEach(b=>{const l=BDG?bdLevel(b.id):0;if(l)badges[b.id]={lvl:l,ts:Math.max(0,+BDG.earned[b.id+":"+l]||0)}});
  const rt=S.runtime||{},g=rt.game&&!rt.game.anon?rt.game:null,mu=rt.music,top=BDG&&(BDG.games||[])[0];
  return{ok:true,mine:true,name:o.name||S.config.rankName||t("pf_me"),avatar:o.avatar||"",streak:SK?SK.current:o.streak,places:o.places||null,badges,show:BDG?BDG.show:[],
    games:top?BDG.games.map(g=>({n:g.name,h:g.hours,i:g.icon})):o.games||[],artists:BDG&&BDG.artists?BDG.artists.map(a=>({n:a.name,h:a.hours,i:a.icon})):o.artists||[],now:g?{game:g.name,icon:g.icon}:mu&&mu.title?{song:mu.title,art:rt.cover}:null}}
/* mientras llegan los datos: la misma forma del perfil, en gris */
const sk=(w,h,r)=>`<i class="sk-b" style="width:${w};height:${h}px${r?";border-radius:"+r:""}"></i>`;
const pfSkeleton=()=>`<div class="pf-card"><div class="pf-in">${pfClose}<div class="pf-top"><span class="pf-avx">${sk("88px",88,"50%")}</span><div class="pf-skl">${sk("180px",28)}${sk("130px",13)}</div></div>
  <div class="pf-mid">${sk("62px",82,"30px")}<div class="pf-skl">${sk("120px",44)}${sk("130px",12)}</div><div class="pf-m pf-skl">${sk("110px",30)}${sk("110px",12)}</div></div>
  <div class="pf-glass pf-meds">${`<span>${sk("52px",52,"50%")}${sk("48px",10)}</span>`.repeat(6)}</div><div class="pf-glass pf-now">${`<div class="pf-g">${sk("40px",40,"9px")}<div class="pf-skl">${sk("70px",10)}${sk("110px",13)}</div></div>`.repeat(2)}</div>
  <div class="pf-bt">${sk("112px",38,"10px")}${sk("112px",38,"10px")}</div></div></div>`;
const preload=u=>httpsUrl(u)?Promise.race([new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=u}),new Promise(ok=>setTimeout(ok,1500))]):null;
async function openProfile(slug){pfPopClose();$("#dProfile").classList.remove("edit");$("#pfView").innerHTML=pfSkeleton();PFD=null;openD("#dProfile");
  const me=PF={slug};
  /* el esqueleto se ve siempre 2 s; el perfil entra desvaneciéndose por encima de él */
  const[p]=await Promise.all([(async()=>{const r=slug?(api?await call("profile_view",slug):MOCK_PF):await myProfile();if(r&&r.ok)await preload(r.avatar);return r})(),new Promise(ok=>setTimeout(ok,2000))]);
  if(PF!==me||!$("#dProfile").classList.contains("on"))return;
  if(!p||!p.ok){$("#pfView").innerHTML=`<div class="pf-in">${pfClose}<p>${t("pf_gone")}</p></div>`;return}
  const under=$("#pfView .pf-card");PF.p=p;renderProfile();
  const card=$("#pfView .pf-card");card.classList.add("pf-fade","pf-cascade");pfCount(card);under.classList.add("pf-under");$("#pfView").prepend(under);
  card.addEventListener("animationend",e=>{if(e.target===card){under.remove();card.classList.remove("pf-fade")}});setTimeout(()=>under.remove(),1300)}
const pfShine=(svg,l)=>`<span class="pf-ic${l>=3?" shine":""}">${svg}</span>`;
/* los días y los minutos suben desde 0 al abrir (no, si «Movimiento» está reducido) */
function pfCount(card){if(document.documentElement.dataset.motion==="reduced")return;
  [card.querySelector(".pf-d"),card.querySelector(".pf-m b")].forEach(el=>{if(!el)return;const node=el.firstChild,end=+node.textContent.replace(/\D/g,"");if(!end)return;
    const fmt=v=>el.tagName==="B"?v.toLocaleString(LOC()):v+" ",t0=Date.now()+300;node.textContent=fmt(0);
    /* con temporizador, no con requestAnimationFrame: así llega al valor final aunque la ventana no se esté dibujando */
    const step=()=>{const k=Math.min(1,Math.max(0,(Date.now()-t0)/1100));node.textContent=fmt(Math.round(end*(1-Math.pow(1-k,3))));if(k<1&&el.isConnected)setTimeout(step,30)};setTimeout(step,30)})}
function pfCard(p,look){const L=bdLang(),num=n=>Number(n).toLocaleString(LOC()),theme=look.theme;
  const have=BADGES.filter(b=>p.badges[b.id]),chosen=(look.show||[]).map(id=>have.find(b=>b.id===id)||(pfGame(p,id)&&{id,game:pfGame(p,id)})).filter(Boolean),list=(chosen.length?chosen:[...have].sort((a,b)=>p.badges[b.id].lvl-p.badges[a.id].lvl)).slice(0,6);
  const game=(x,k)=>`<div class="pf-g${k==="pf_listen"?" pf-music":""}">${pfImg(x.icon,x.name)}<div><small>${t(k)}${k==="pf_listen"?' <span class="pf-eq"><i></i><i></i><i></i><i></i></span>':""}</small><b>${esc(x.name)}</b></div></div>`,top=p.games&&p.games[0];
  const now=p.now?game({name:p.now.game||p.now.song,icon:p.now.game?p.now.icon:p.now.art},p.now.game?"pf_now":"pf_listen"):"",most=top?game({name:top.n+" · "+(top.h|0)+" h",icon:top.i},"pf_top1"):"";
  const rank=p.places&&p.places.week.rank,mins=p.places&&p.places.total.minutes,th=window.FLAME?FLAME.theme(theme):null;
  return`<div class="pf-card" style="--acc:${th?th.c[6]:"#ffae42"}">${window.FLAME?FLAME.bg(theme):""}<div class="pf-in">
  <div class="pf-top">${pfAvatar(p,theme,look.frame)}<div class="pf-n"><b>${esc(p.name)}</b>${rank?`<small>${t("pf_rank").replace("{n}",rank)}</small>`:""}</div></div>
  <div class="pf-mid">${p.streak!=null&&window.FLAME?`<span class="pf-fl">${FLAME.svg(theme,"pfc"+(++pfN))}</span><div><div class="pf-d">${p.streak} <em>${t("pf_dayw")}</em></div><small>${t("pf_streak")}</small></div>`:""}${mins?`<div class="pf-m"><b>${num(mins)}</b><small>${t("pf_mins")}</small></div>`:""}</div>
  ${list.length?`<div class="pf-glass pf-meds">${list.map(b=>b.game?`<button data-bd="${esc(b.id)}" title="${esc(pfGameName(b.game))}">${pfShine(pfGameMedal(b.game,54),gameLevel(b.game.h))}<b>${esc(pfGameName(b.game))}</b></button>`:`<button data-bd="${b.id}">${pfShine(pfMedal(b,p.badges[b.id].lvl,54),b.id!=="streak"&&b.steps.length>1?p.badges[b.id].lvl:0)}<b>${esc(b[L])}</b></button>`).join("")}</div>`:""}
  ${now||most?`<div class="pf-glass pf-now">${now}${most}</div>`:""}
  <div class="pf-bt"></div></div></div>`}
const pfLook=p=>({theme:p.mine?myTheme():p.theme||p.flame||flameColorFor(p.streak||1),frame:p.mine?S.config.profileFrame!==false:p.frame!==false,show:p.show});
function renderProfile(){const p=PF.p;PFD=null;pfPopClose();$("#dProfile").classList.remove("edit");$("#pfView").innerHTML=pfCard(p,pfLook(p));
  const mine=p.mine,url=mine?(PROF&&PROF.pub&&PROF.slug?SITE+"/u/"+PROF.slug:""):SITE+"/u/"+PF.slug,fr=!mine&&FR&&FR.friends.find(f=>f.slug===PF.slug);
  $("#pfView .pf-in").insertAdjacentHTML("afterbegin",pfClose);
  $("#pfView .pf-bt").innerHTML=(mine?`<button class="btn" data-pfedit>${t("pf_edit")}</button>`:fr&&fr.online?`<button class="btn" data-chat="${fr.fid}">${t("fr_msg")}</button>`:"")+(url?`<button class="btn ghost" data-copy="${esc(url)}">${t("pp_copy")}</button>`:"")}
/* menú de una insignia, como en la página web */
function pfPopClose(){const open=$("#dProfile .pf-pop");$$("#dProfile .pf-pop").forEach(x=>x.remove());$$("#pfView .pf-meds button").forEach(x=>x.classList.remove("sel"));return open}
function pfPop(btn){const id=btn.dataset.bd,old=pfPopClose();if(old&&old.dataset.id===id)return;
  const L=bdLang(),p=PF.p,g=pfGame(p,id),b=BADGES.find(x=>x.id===id),l=g?gameLevel(g.h):p.badges[id].lvl,ts=g?0:p.badges[id].ts,d=document.createElement("div");
  d.className="pf-pop";d.dataset.id=id;btn.classList.add("sel");
  d.innerHTML=g?`${pfGameMedal(g,64)}<b>${esc(pfGameName(g))}</b><small>${LEVELS[L][l-1]}</small><p>${g.h|0} h</p>`:`${pfMedal(b,l,64)}<b>${esc(b[L])}</b>${b.id!=="streak"&&b.steps.length>1?`<small>${LEVELS[L][l-1]||""}</small>`:""}<p>${needText(b.id,L,b.steps[l-1]||b.steps[b.steps.length-1])}</p>${ts>1e6?`<small>${t("pf_won").replace("{d}",bdDate(ts))}</small>`:""}`;
  $("#dProfile").appendChild(d);const r=btn.getBoundingClientRect(),box=$("#dProfile").getBoundingClientRect(),z=box.width/$("#dProfile").offsetWidth||1,w=d.offsetWidth,h=d.offsetHeight;
  d.style.left=Math.max(8,Math.min($("#dProfile").offsetWidth-w-8,(r.left+r.width/2-box.left)/z-w/2))+"px";
  d.style.top=Math.max(8,Math.min($("#dProfile").offsetHeight-h-8,(r.bottom-box.top)/z+8))+"px"}
/* personalizar: tema (fondo + llama + marco) e insignias, con vista previa */
function pfEdit(){PFD={theme:myTheme(),frame:S.config.profileFrame!==false,show:[...(BDG?BDG.show:[])]};$("#dProfile").classList.add("edit");renderEdit()}
function renderEdit(){const L=bdLang(),p=PF.p,days=window.FLAME?FLAME.days():0,keep=($("#pfView .pf-edr")||{}).scrollTop||0;
  const tiles=(window.FLAME?FLAME.themes():[]).map(x=>{const lk=x.d>days,on=x.id===PFD.theme;return`<button class="pf-tt${on?" on":""}${lk?" lk":""}" data-pfth="${x.id}"${lk?" disabled":""}><span class="th">${FLAME.bg(x.id,0)}${pfAvatar(p,x.id,true)}${lk?'<i>🔒</i>':""}</span><b>${t("th_"+x.id)}</b><small>${on?t("pf_inuse"):lk?t("pf_day").replace("{n}",x.d):t("pf_use")}</small></button>`}).join("");
  const own=BADGES.filter(b=>p.badges[b.id]).map(b=>{const i=PFD.show.indexOf(b.id);return`<button class="pf-bs${i<0?"":" on"}" data-pick="${b.id}">${pfMedal(b,p.badges[b.id].lvl,40)}<small>${esc(b[L])}</small>${i<0?"":`<i>${i+1}</i>`}</button>`}).join("");
  const picks=list=>list.map(g=>{const id=(g.fan?"a:":"g:")+g.n,i=PFD.show.indexOf(id);return`<button class="pf-bs${i<0?"":" on"}" data-pick="${esc(id)}" title="${esc(pfGameName(g))}">${pfGameMedal(g,40)}<small>${esc(g.n)}</small>${i<0?"":`<i>${i+1}</i>`}</button>`}).join(""),games=picks((p.games||[]).filter(g=>gameLevel(g.h))),fans=picks(pfFans(p));
  $("#pfView").innerHTML=`<div class="pf-edl"><h5>${t("pf_see")}</h5>${pfCard(p,PFD)}<div class="pf-edb"><button class="btn" data-pfsave>${t("pf_save")}</button><button class="btn ghost" data-pfcancel>${t("pf_cancel")}</button></div></div>
  <div class="pf-edr">${pfClose}<h5>${t("pf_theme")}</h5><div class="pf-tts">${tiles}</div>
  <div class="row"><div class="l"><label>${t("pf_frame")}</label><small>${t("pf_frame_d")}</small></div><label class="switch"><input type="checkbox" data-pfframe${PFD.frame?" checked":""}><i></i></label></div>
  <h5>${t("pf_pick")} <em>${PFD.show.length} / 6</em></h5><div class="pf-bss">${own||`<p class="d">${t("bd_d")}</p>`}</div>${games?`<h5 class="pf-gh">${t("bd_games")}</h5><div class="pf-bss">${games}</div>`:""}${fans?`<h5 class="pf-gh">${t("bd_artists")}</h5><div class="pf-bss">${fans}</div>`:""}</div>`;
  $("#pfView .pf-edr").scrollTop=keep}
async function pfSave(){const bg=window.FLAME?FLAME.theme(PFD.theme).bg:"normal",patch={flameColor:PFD.theme,cardBg:bg,profileFrame:PFD.frame};
  Object.assign(S.config,patch);if(BDG)BDG.show=PFD.show;PF.p.show=PFD.show;
  if(api){await call("set_config",patch);await call("badge_show",PFD.show)}if(window.FLAME)FLAME.render();renderBadges();toast(t("done"));renderProfile()}
function pfClick(e){const el=s=>e.target.closest(s);let x;
  if((x=el("[data-bd]"))&&!PFD)return pfPop(x);
  if(!el(".pf-pop"))pfPopClose();
  if(el("[data-pfx]")||e.target.id==="dProfile")return $("#dProfile").classList.remove("on");
  if((x=el("[data-copy]")))return copyText(x.dataset.copy);
  if((x=el("[data-chat]")))return openChat(x.dataset.chat);
  if(el("[data-pfedit]"))return pfEdit();
  if(el("[data-pfcancel]"))return renderProfile();
  if(el("[data-pfsave]"))return pfSave();
  if((x=el("[data-pfth]"))){PFD.theme=x.dataset.pfth;return renderEdit()}
  if((x=el("[data-pick]"))){const id=x.dataset.pick;if(PFD.show.includes(id))PFD.show=PFD.show.filter(v=>v!==id);else if(PFD.show.length>=6)return toast(t("bd_full"));else PFD.show.push(id);return renderEdit()}}
/* invitar y ganar */
function renderInvite(){const card=$("#ivCard");if(!card)return;card.hidden=!(accLinked()&&IV&&IV.code);if(card.hidden)return;
  $("#ivMedal").innerHTML=medal(BADGES.find(b=>b.id==="ambassador"),1,48);$("#ivLink").value=SITE.replace("https://","")+"/invitar/"+IV.code;
  const n=IV.people.length;$("#ivN").textContent=n?t("iv_n").replace("{n}",n):t("iv_none");$("#ivSee").hidden=!n}
async function inviteJoin(code){const err=$("#welErr");code=(code||"").trim();if(!code){err.textContent=t("iv_e_empty");return}err.textContent="";
  const use=async()=>{const r=await call("invite","use",code);if(r&&r.ok){$("#dWel").classList.remove("on");toast(t("iv_ok"),5000);loadSocial(true)}else err.textContent=t(r&&I18N.es["iv_e_"+r.err]?"iv_e_"+r.err:"rk_err")};
  if(accLinked()){use();return}
  await rkLogin();let n=0;const wait=setInterval(()=>{if(++n>150||!$("#dWel").classList.contains("on"))clearInterval(wait);else if(accLinked()){clearInterval(wait);use()}},2000)}
function socWire(){
  $("#frAll").onclick=()=>openFriends("all");$("#frAdd").onclick=()=>openFriends("add");
  $("#ivCopy").onclick=()=>copyText(SITE+"/invitar/"+IV.code);
  $("#ivSee").onclick=()=>{$("#ivPeople").innerHTML=IV.people.map(p=>`<div class="fr-row">${frAv(p)}<div class="gt"><b>${esc(p.name)}</b></div><span></span><small>${fmtAgo(p.ts)}</small></div>`).join("");openD("#dInvited")};
  const act=async e=>{const el=s=>e.target.closest(s);let x;
    if((x=el("[data-askshare]"))){S.config.shareAsked=true;call("set_config",{shareAsked:true});if(x.dataset.askshare)frSet(await friends("share",{share:true,sg:true,sm:true,st:true}));return renderFriends()}
    if((x=el("[data-copy]")))return copyText(x.dataset.copy);
    if(el("[data-add]"))return openFriends("add");
    if((x=el("[data-menu]"))){const id=x.dataset.menu,open=frMenu!==id,old=$$(".fr-menu");frMenu=open?id:"";
      const paint=()=>{frFresh=frMenu;renderFriends();frFresh=""};
      if(!open&&old.length){old.forEach(m=>m.classList.add("out"));return void setTimeout(paint,180)}return paint()}
    if((x=el("[data-chat]")))return openChat(x.dataset.chat);
    if((x=el("[data-pf]"))){$("#dFriends").classList.remove("on");return openProfile(x.dataset.pf)}
    if(el("[data-send]")){const code=$("#frTheir").value.trim();if(code&&frSet(await friends("add",{code}))){pendingCode="";$("#frTheir").value="";toast(t("fr_sent"))}return}
    if((x=el("[data-fr]"))){const op=x.dataset.fr,fid=x.dataset.fid,f=FR.friends.find(y=>y.fid===fid),go=async()=>{frSet(await friends(op,{fid,on:!!x.dataset.on}))};
      if((op==="remove"||op==="block")&&f)return confirmBox(t(op==="block"?"fr_block_q":"fr_del_q").replace("{n}",f.name),go);return go()}};
  $("#frCard").addEventListener("click",act);$("#frDlg").addEventListener("click",act);
  $("#drawer").addEventListener("change",setShare);$("#btnSettings").addEventListener("click",()=>loadSocial().then(renderShare));
  $("#dProfile").addEventListener("click",pfClick);
  /* Esc cierra primero el menú de la insignia; otro Esc, el perfil (atajo general) */
  addEventListener("keydown",e=>{if(e.key==="Escape"&&pfPopClose())e.stopImmediatePropagation()},true);
  $("#dProfile").addEventListener("change",e=>{if(e.target.dataset.pfframe!==undefined){PFD.frame=e.target.checked;renderEdit()}});
  const me=$("#bdProfile");if(me)me.onclick=()=>openProfile("");
  $("#chat").addEventListener("click",e=>{if(e.target.closest("#chatX")){$("#chat").classList.remove("on");clearInterval(chatT);CHAT=null;chatFocus()}if(e.target.closest("#chatSend"))chatSendText()});
  $("#chatIn").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();chatSendText()}});document.addEventListener("visibilitychange",chatFocus);
  setInterval(()=>{if(!document.hidden&&$("#frCard").offsetParent)loadSocial(true)},30000)}
/* la cabecera se compacta por pasos (hdr1…hdr5) hasta que cabe; se repite si cambia su contenido (contador, idioma, tamaño) */
function fitHeader(){const r=document.documentElement,h=$(".app>header"),L=[1,2,3,4,5];if(!h)return;const before=r.className;L.forEach(i=>r.classList.remove("hdr"+i));
  for(const i of L){if(h.scrollWidth<=h.clientWidth)break;r.classList.add("hdr"+i)}if(r.className!==before)movePill(false)}
let pillPos=null;function movePill(anim=true){const on=$("#nav button.on"),p=$("#pill");if(!on)return;
  p.style.left=on.offsetLeft+"px";p.style.width=on.offsetWidth+"px";if(anim){p.classList.remove("sq");void p.offsetWidth;p.classList.add("sq")}}
/* pestañas «dormidas»: 15 s después de salir de una pestaña (o de minimizar) se descarga lo que pesa (Letras) y se
   congelan sus animaciones; al volver se carga otra vez. Volver antes de 15 s no recarga nada. */
const SLEEP_MS=15000,sleepT={};
function sleepView(id){clearTimeout(sleepT[id]);sleepT[id]=setTimeout(()=>{const v=$("#v-"+id);if(!v||(v.classList.contains("on")&&!document.hidden))return;v.classList.add("dormida");if(id==="lyrics")lyUnload()},SLEEP_MS)}
function wakeView(id){clearTimeout(sleepT[id]);const v=$("#v-"+id);if(v)v.classList.remove("dormida")}
document.addEventListener("visibilitychange",()=>{const on=$(".view.on");if(!on)return;const id=on.id.slice(2);if(document.hidden)sleepView(id);else wakeView(id)});
/* lo que se funde al aparecer lo hace una sola vez: al volver a la pestaña no se repite */
document.addEventListener("animationend",e=>{const el=e.target;if(["in","skIn","rkin"].includes(e.animationName)&&el.closest&&el.closest(".view")&&!el.classList.contains("view"))el.style.animation="none"});
function slide(prev,v){const keys=$$("#nav button").map(b=>b.dataset.v),next=$("#v-"+v);if(!next||!prev||prev===next)return;
  next.classList.remove("from-l","from-r");next.classList.add(keys.indexOf(v)>keys.indexOf(prev.id.slice(2))?"from-r":"from-l")}
function go(v){const prev=$(".view.on");if(prev&&prev.id!=="v-"+v)sleepView(prev.id.slice(2));wakeView(v);slide(prev,v);
  /* cada pestaña empieza arriba del todo, antes de deslizarse */
  const m=$("main");if(prev&&prev.id!=="v-"+v&&m){if(m.toTop)m.toTop();else m.scrollTop=0}
  $$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));$$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));movePill();
  /* la misma Vista previa se ve en Inicio, en Personalizar (tu texto propio) y en Juegos (cómo se ve al jugar) */
  const pv=$(v==="custom"?"#pvCustom":v==="games"?"#pvGames":"#pvStatus"),card=$("#card");if(pv&&card.parentNode!==pv)pv.appendChild(card);
  if(v==="status"||v==="custom"||v==="games")schedulePreview();if(v==="games"){renderGameNow();loadGameStats(true)}if(v==="music")loadMusicStats(true);if(v==="status"){loadBadges();loadSocial()}if(v==="lyrics")lyStart();else lyStop();if(v==="status")loadStreak(true);if(v==="adv"&&window.ADV)ADV.show()}
async function setUi(patch){S.config.ui={...S.config.ui,...patch};applyUi();applyI18n();renderSprites();const r=await call("set_ui",patch);
  if(r&&r.config){S.config=r.config;bindFields()}schedulePreview()}
function openD(id){$(id).classList.add("on")}
function confirmBox(q,fn){$("#cfQ").textContent=q;openD("#dConfirm");$("#cfOk").onclick=()=>{$("#dConfirm").classList.remove("on");fn()}}
function drawer(on){$("#drawer").classList.toggle("on",on);$("#scrim").classList.toggle("on",on)}
/* tutorial */
/* todos los pasos señalan la cabecera o cosas de Inicio: desde otra pestaña se vuelve a Inicio
   y se espera a que acabe la animación de entrada de la vista antes de medir dónde está cada cosa */
/* «tut» = tutorial de bienvenida; «tut2» = recorrido corto de lo nuevo (sale una vez tras actualizar) */
const TOUR_V="2.0.12";let tutKey="tut";const TS=()=>t(tutKey);
let ti=0;
/* el menú de imágenes (Personalizar) se abre solo en el paso que lo muestra */
function tutMenu(on){const d=$("#dImgs");if(!d)return;if(on){if(!d.classList.contains("on"))imOpen()}else d.classList.remove("on")}
function tutShow(){const st=TS()[ti],v=st[3]||"status",menu=st[5]==="menu";if(tutKey==="tut2"&&!menu)tutMenu(false);
  if(!$("#v-"+v).classList.contains("on")){go(v);setTimeout(()=>{if(menu)tutMenu(true);setTimeout(tutPlace,menu?450:0)},380);return}
  if(menu){tutMenu(true);setTimeout(tutPlace,450);const k=ti;setTimeout(()=>{if(ti===k&&$("#tut").classList.contains("on"))tutPlace()},1600);return}tutPlace()}
const TUT_ANIM={ua:'<div class="ua" aria-hidden="true"><div class="ua-m"><div class="ua-h"><i></i><span class="ua-c"><b>0</b><b>1</b> / 3</span></div><div class="ua-g"><div class="ua-s"><svg class="ua-up" viewBox="0 0 24 24"><path d="M12 16V5M7 10l5-5 5 5M5 19h14"/></svg><div class="ua-p"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><path d="M0 0h200v200H0z" fill="#1f8a9c"/><path d="M36 200c0-44 26-62 64-62s64 18 64 62z" fill="#26262e"/><path d="M48 104 46 44l34 24q20-6 40 0l34-24-2 60c0 34-22 52-52 52s-52-18-52-52z" fill="#33333d"/><path d="M28 98a72 72 0 0 1 144 0" fill="none" stroke="#f4f4f5" stroke-width="10"/><rect x="18" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><rect x="158" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><ellipse cx="78" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="122" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="78" cy="104" rx="4" ry="11"/><ellipse cx="122" cy="104" rx="4" ry="11"/><path d="M94 122h12l-6 7z" fill="#ff9fb0"/></svg></div><u class="ua-b"></u></div><div class="ua-e"></div><div class="ua-e"></div></div></div><svg class="ua-ar" viewBox="0 0 24 24"><path d="M5 12h13M13 7l5 5-5 5"/></svg><div class="ua-d"><small>DISCORD</small><div class="ua-r"><div class="ua-big"><img src="img/sin_actividad.png" alt=""><span class="ua-pic"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><path d="M0 0h200v200H0z" fill="#1f8a9c"/><path d="M36 200c0-44 26-62 64-62s64 18 64 62z" fill="#26262e"/><path d="M48 104 46 44l34 24q20-6 40 0l34-24-2 60c0 34-22 52-52 52s-52-18-52-52z" fill="#33333d"/><path d="M28 98a72 72 0 0 1 144 0" fill="none" stroke="#f4f4f5" stroke-width="10"/><rect x="18" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><rect x="158" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><ellipse cx="78" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="122" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="78" cy="104" rx="4" ry="11"/><ellipse cx="122" cy="104" rx="4" ry="11"/><path d="M94 122h12l-6 7z" fill="#ff9fb0"/></svg></span></div><div class="ua-t"><i></i><i></i><i></i></div></div></div><svg class="ua-k" viewBox="0 0 12 18"><path d="M1 1v13l3.2-3 2 5 2.2-1-2-4.7H11z" fill="#fff" stroke="#000" stroke-width="1"/></svg></div>'};
function tutPlace(){const steps=TS(),[sel,h,p,,an]=steps[ti];$("#tutAnim").innerHTML=TUT_ANIM[an]||"";$("#tutH").textContent=h;$("#tutP").textContent=p;
  const el=$(sel)||$("#nav");el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"))||1,pad=8,sp=$("#tutSpot");
  sp.style.cssText=`left:${r.left*z-pad}px;top:${r.top*z-pad}px;width:${r.width*z+pad*2}px;height:${r.height*z+pad*2}px`;
  const c=$("#tutCard");let x=r.left*z,y=r.bottom*z+18;const ch=$("#tutCard").offsetHeight||190;if(y+ch>innerHeight)y=r.top*z-ch-10;x=Math.max(14,Math.min(innerWidth-344,x));c.style.left=x+"px";c.style.top=Math.max(14,Math.min(y,innerHeight-ch-14))+"px";
  $("#tutH").textContent=h;const pe=$("#tutP");pe.textContent=p;pe.style.animation="none";void pe.offsetWidth;pe.style.animation="";
  $("#tutN").textContent=`${ti+1}/${steps.length}`;$("#tutPrev").textContent=t("tut_prev");$("#tutPrev").style.visibility=ti?"visible":"hidden";
  const two=tutKey==="tut2",last=ti===steps.length-1;
  $("#tutNext").textContent=last?t(two?"tut2_ok":"tut_end"):t("tut_next");$("#tutSkip").textContent=t(two?"tut2_skip":"tut_skip");$("#tutSkip").style.display=two&&last?"none":""}
function tourStart(){tutKey="tut2";tutStart()}
function tutStart(){ti=0;drawer(false);connOpen(false);$("#tut").classList.add("on");tutShow()}
async function tutEnd(keep){$("#tut").classList.remove("on");const two=tutKey==="tut2";if(two&&!keep)tutMenu(false);if(!(two&&keep))go("status");tutKey="tut";await call("set_config",{tutorialDone:true,tourSeen:TOUR_V});S.config.tourSeen=TOUR_V;S.config.tutorialDone=true}

/* el recorrido de lo nuevo sale una sola vez tras actualizar (marca tourSeen), cuando la ventana está a la vista y no hay Novedades, bienvenida ni otro diálogo encima */
function tourAuto(){let calm=0,n=0;const iv=setInterval(()=>{if(++n>600||(S.config&&S.config.tourSeen===TOUR_V)){clearInterval(iv);return}
  const busy=!S.config||!S.config.tutorialDone||document.visibilityState!=="visible"||$("#tut").classList.contains("on")||$(".dialog.on")||$(".news:not([hidden])");
  calm=busy?0:calm+1;if(calm>=2){clearInterval(iv);tourStart()}},2000)}
/* Música y Juegos: mientras una portada o un logo no ha bajado, su hueco brilla como los esqueletos */
function imgSkeleton(root){if(!root)return;const watch=i=>{if(i.complete)return;const box=i.parentElement;box.classList.add("img-sk");
    const done=()=>box.classList.remove("img-sk");i.addEventListener("load",done,{once:true});i.addEventListener("error",done,{once:true})};
  new MutationObserver(list=>list.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG")watch(n);else n.querySelectorAll("img").forEach(watch)}))).observe(root,{childList:true,subtree:true})}
/* rueda del mouse fluida: el desplazamiento se acerca poco a poco al destino (sin saltos de una vez) */
function smoothScroll(el){if(!el)return;let target=el.scrollTop,raf=0,ext=false;
  const max=()=>el.scrollHeight-el.clientHeight;
  el.addEventListener("scroll",()=>{if(!raf)target=el.scrollTop});
  el.addEventListener("wheel",e=>{if(e.ctrlKey||e.shiftKey||e.altKey||document.documentElement.dataset.motion==="reduced")return;
    const inner=e.target.closest("pre,textarea,.hcard ul,.conn-list,select");if(inner&&inner!==el&&inner.scrollHeight>inner.clientHeight+1)return;
    if(max()<=0)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*el.clientHeight:e.deltaY;
    target=Math.max(0,Math.min(max(),(raf?target:el.scrollTop)+dy));if(!raf)raf=requestAnimationFrame(step)},{passive:false});
  /* volver arriba de golpe, cortando la inercia que estuviera en marcha */
  el.toTop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;target=0;el.scrollTop=0};
  function step(){const d=target-el.scrollTop;if(Math.abs(d)<.6){el.scrollTop=target;raf=0;return}el.scrollTop+=d*.2;raf=requestAnimationFrame(step)}}
function wire(){wireGames();ntfWire();nyWire();newsWire();accWire();bdWire();socWire();
  $$("#nav button").forEach(b=>b.onclick=()=>{closeNews();go(b.dataset.v);if(b.dataset.v==="adv")loadAccount()});
  $$("[data-k]").forEach(e=>e.addEventListener(e.type==="checkbox"||e.tagName==="SELECT"?"change":"input",onEdit));
  $("#btnSettings").onclick=()=>drawer(true);$("#btnCloseDrawer").onclick=()=>drawer(false);$("#scrim").onclick=()=>drawer(false);
  $("#btnSupport").onclick=()=>openD("#dSupport");$("#supGo").onclick=()=>call("open_url",S.supportUrl);
  $$("[data-close]").forEach(b=>b.onclick=()=>b.closest(".dialog").classList.remove("on"));
  $$(".dialog").forEach(d=>d.addEventListener("mousedown",e=>{if(e.target===d)d.classList.remove("on")}));
  $("#btnRefresh").onclick=async()=>{await call("refresh");toast(t("refreshed"));setTimeout(poll,900)};
  $("#btnDiag").onclick=async()=>{$("#diagTxt").textContent="…";openD("#dDiag");$("#diagTxt").textContent=(await call("diagnostics"))||"—"};
  $("#codeCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#codeNum").textContent);toast(t("copied"))}catch(e){}};
  $("#diagCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#diagTxt").textContent);toast(t("copied"))}catch(e){}};
  $("#oLang").onclick=e=>e.target.dataset.v&&setUi({lang:e.target.dataset.v});
  $("#oScale").onclick=e=>e.target.dataset.v&&setUi({scale:e.target.dataset.v});
  $("#oTheme").onclick=e=>{const b=e.target.closest("[data-v]");b&&setUi({theme:b.dataset.v})};
  {const b=$("#btnSndTest");if(b)b.onclick=()=>api&&api.test_sound("unlock");const a=$("#btnAchTest");if(a)a.onclick=()=>api&&api.test_sound("badge");
   const v=$("#sndVol");if(v)v.addEventListener("change",()=>setTimeout(()=>api&&api.test_sound("on"),450))}  /* al soltar el volumen, suena una muestra */
  $("#oMotion").onclick=e=>e.target.dataset.v&&setUi({motion:e.target.dataset.v});
  $("#btnHelp").onclick=tutStart;$("#btnTut").onclick=tutStart;
  $("#tutNext").onclick=()=>{if(ti>=TS().length-1)tutEnd(tutKey==="tut2");else{ti++;tutShow()}};$("#tutPrev").onclick=()=>{ti=Math.max(0,ti-1);tutShow()};$("#tutSkip").onclick=()=>tutEnd();
  $("#btnPortal").onclick=()=>call("open_url","https://discord.com/developers/applications");
  $("#btnRepo").onclick=()=>call("open_url",S.repoUrl);
  $("#btnFlGet").onclick=()=>call("open_url","https://followlog.willig.workers.dev");$("#btnFlRepo").onclick=()=>call("open_url","https://github.com/xaowikuku-dev/followlog");$("#btnData").onclick=()=>call("open_data_folder");
  $("#btnCheck").onclick=async()=>{const r=await call("check_update");if(!r||!r.ok){toast(t("upd_fail"));return}if(r.newer){showUpdate(r)}else showUpToDate();poll()};
  const verOpen=()=>UPD?versionClick():openNews();$("#ver").style.cursor="pointer";$("#ver").onclick=verOpen;$("#vbtn").onclick=()=>newsIsOpen()?closeNews():verOpen();
  $("#btnReset").onclick=()=>confirmBox(t("reset_q"),async()=>{const r=await call("reset_config");if(r){S.config=r.config;applyUi();applyI18n();bindFields();renderSprites();if(window.FLAME)FLAME.apply();toast(t("done"))}});
  $("#live").onclick=e=>{e.stopPropagation();connOpen(!$("#conn").classList.contains("on"))};
  $("#conn").addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-layer]");if(b){const h=hiddenL();h[b.dataset.layer]=!h[b.dataset.layer];setHidden(h)}});
  $("#connReset").onclick=()=>{setHidden({claude:false,game:false,music:false});toast(t("done"))};
  $("#ghours").onclick=e=>{e.stopPropagation();const on=!$("#ghPop").classList.contains("on");$("#ghPop").classList.toggle("on",on);$("#ghours").setAttribute("aria-expanded",on)};$("#ghPop").addEventListener("click",e=>e.stopPropagation());
  document.addEventListener("click",()=>{connOpen(false);$("#ghPop").classList.remove("on");$("#ghours").setAttribute("aria-expanded","false")});
  addEventListener("resize",()=>{fitHeader();movePill(false)});
  addEventListener("keydown",e=>{if(e.key==="Escape"){drawer(false);connOpen(false);$$(".dialog.on").forEach(d=>d.classList.remove("on"))}});
}
/* Ventana de bienvenida: al abrir la app (con Windows o a mano), si «Iniciar minimizado» está apagado.
   Saluda con tu nombre de Discord y resume lo que se está mostrando; se actualiza sola mientras está abierta. */
let welT=null,welKind="";
let welStep=1,welCd=null;
function welBtn(txt,secs,fn){const b=$("#welGo");clearInterval(welCd);b.onclick=fn;b.disabled=secs>0;b.textContent=secs>0?txt+" ("+secs+")":txt;
  if(secs>0){let n=secs;welCd=setInterval(()=>{n--;b.textContent=n>0?txt+" ("+n+")":txt;if(n<=0){clearInterval(welCd);b.disabled=false}},1000)}}
function welStep1(){const first=!(S.config||{}).privacyAck;welStep=1;$("#welP1").hidden=false;$("#welP2").hidden=true;$("#welP3").hidden=true;$("#dWel .box").classList.remove("two");$("#welPol").hidden=true;$("#welDots").hidden=!first;
  $("#welDots").children[0].className="on";$("#welDots").children[1].className="";$("#welDots").children[2].className="";
  if(first)welBtn(t("pv_ok"),7,welStep2);else welBtn(t("wl_go"),0,()=>$("#dWel").classList.remove("on"))}
function welStep2(){welStep=2;$("#welP1").hidden=true;$("#welP2").hidden=false;$("#dWel .box").classList.add("two");$("#welPol").hidden=false;
  $("#welDots").children[0].className="";$("#welDots").children[1].className="on";
  welBtn(t("pv_ok"),7,async()=>{S.config.privacyAck=S.config.rankTold=true;await call("set_config",{privacyAck:true,rankTold:true});welStep3()})}
/* Paso 3, solo la primera vez: «¿Te invitó alguien?» */
async function welStep3(){welStep=3;$("#welP2").hidden=true;$("#welP3").hidden=false;$("#dWel .box").classList.remove("two");$("#welPol").hidden=true;
  $("#welDots").children[1].className="";$("#welDots").children[2].className="on";$("#welMedal").innerHTML=medal(BADGES.find(b=>b.id==="ambassador"),1,56);
  const code=api?await call("invite_pending"):"";if(code)$("#welCode").value=code;
  welBtn(t("iv_later"),0,()=>$("#dWel").classList.remove("on"));
  $("#welInv").onclick=()=>inviteJoin($("#welCode").value)}
function welcome(kind){welKind=kind;welStep1();welRender();openD("#dWel");clearInterval(welT);
  welT=setInterval(()=>{if(!$("#dWel").classList.contains("on")){clearInterval(welT);return}welRender()},1000)}
function welRender(){if(welStep!==1)return;const rt=S.runtime||{},c=S.config||{},h=new Date().getHours(),name=(rt.discordUser||"").trim();
  const g=t(h<12?"wl_morning":h<19?"wl_afternoon":"wl_evening");$("#welH").textContent=name?g+", "+name+"!":g+"!";
  $("#welD").textContent=t(welKind==="boot"?"wl_boot":"wl_start")+" "+t(rt.code==="active"?"wl_on":"wl_ready");
  const L=rt.layers||{},row=(dot,k,v)=>`<div><i class="${dot}"></i>${esc(t(k))}<span>${esc(v)}</span></div>`;
  const cl=c.claudeEnabled===false?t("claude_off"):(L.claude||t("wl_claude_idle"));
  const html=row(rt.discord?"":"bad","wl_discord",rt.discord?t("wl_conn"):t("wl_noconn"))+row(L.music?"":"off","wl_music",L.music||"—")+
    row(L.game?"":"off","wl_game",L.game||"—")+row(c.claudeEnabled!==false&&L.claude?"":"off","wl_claude",cl);
  const st=$("#welSt");if(st._h!==html){st._h=html;st.innerHTML=html}}
const policyUrl=()=>(S.repoUrl||"https://github.com/xaowikuku-dev/FreePresence")+"/blob/main/PRIVACIDAD.md";
function wireWelcome(){$("#welPol").onclick=e=>{e.preventDefault();call("open_url",policyUrl())}}
/* Consejos abajo al centro: con la ventana abierta, de vez en cuando uno sobre algo que conviene probar.
   El primero a los 2 min, luego uno cada 8 min; no se repiten (config.tipsSeen) y se apagan en Ajustes (config.tips). */
const TIPS=[
  ["own_app",()=>{go("adv");return $("#cid")&&$("#cid").closest(".card")}],
  ["move",null],
  ["bgall",()=>{go("status");return $("#streakCard")}],
  ["lyrics_dc",()=>{go("lyrics");const e=$('[data-k="lyricsDiscord"]');return e&&e.closest(".card")}],
  ["share",()=>{go("adv");const e=$("#btnShare");return e&&e.closest(".card")}],
  ["eyes",()=>{connOpen(true);return null}],
  ["steam",()=>{go("games");const e=$("#gSteam");return e&&e.closest(".card")}],
  ["own_text",()=>{go("custom");return null}],
  ["theme",()=>{drawer(true);return null}],
];
const TIP_FIRST=120000,TIP_EVERY=480000,TIP_SHOW=30000;
let tipNext=0,tipHide=null,tipCur=null,tipBar=null;
function tipsTick(){const c=S.config||{};if(!api||c.tips===false||!c.tutorialDone||document.hidden)return;
  if(!tipNext){tipNext=Date.now()+TIP_FIRST;return}if(Date.now()<tipNext||!$("#tip").hidden)return;
  if($(".dialog.on")||$("#tut.on")||$("#drawer.on")){tipNext=Date.now()+30000;return}
  const seen=c.tipsSeen||[],tip=TIPS.find(x=>!seen.includes(x[0]));if(!tip)return;
  tipNext=Date.now()+TIP_EVERY;tipShow(tip);S.config.tipsSeen=[...seen,tip[0]];call("set_config",{tipsSeen:S.config.tipsSeen})}
/* entra desde abajo de la app, la barra de abajo se va gastando y al acabar sale hacia abajo */
function tipShow(tip){tipCur=tip;const el=$("#tip");$("#tipX").textContent=t("tip_"+tip[0]);$("#tipGo").hidden=!tip[1];
  clearTimeout(tipHide);el.classList.remove("out");el.hidden=false;
  if(tipBar)tipBar.cancel();tipBar=$("#tipBar").animate([{transform:"scaleX(1)"},{transform:"scaleX(0)"}],{duration:TIP_SHOW,easing:"linear",fill:"forwards"});
  tipBar.onfinish=tipClose}
function tipClose(){clearTimeout(tipHide);const el=$("#tip");if(el.hidden||el.classList.contains("out"))return;if(tipBar)tipBar.pause();
  el.classList.add("out");tipHide=setTimeout(()=>{el.hidden=true;el.classList.remove("out")},420)}
function wireTips(){$("#tipClose").onclick=tipClose;
  /* con el ratón encima la barra se detiene; al quitarlo sigue gastándose */
  $("#tip").addEventListener("mouseenter",()=>{if(tipBar&&!$("#tip").classList.contains("out"))tipBar.pause()});
  $("#tip").addEventListener("mouseleave",()=>{if(tipBar&&!$("#tip").classList.contains("out"))tipBar.play()});
  $("#tipGo").onclick=()=>{const f=tipCur&&tipCur[1];tipClose();if(!f)return;const el=f();
    if(el)setTimeout(()=>{el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("tip-hl");setTimeout(()=>el.classList.remove("tip-hl"),2200)},250)};
  setInterval(tipsTick,10000)}
function applyAll(){applyUi();applyI18n();renderSprites();renderPlats();bindFields();schedulePreview();loadStreak(true);loadBadges();loadSocial()}
window.FP={t:k=>t(k),call,esc,toast,openD,confirmBox,fmtDur,schedulePreview,applyAll,showUpdate,welcome,tipShow:i=>tipShow(TIPS[i]),S:()=>S,sk:()=>SK,api:()=>api,lang:()=>lang};
async function boot(){if(booted)return;booted=true;api=window.pywebview&&window.pywebview.api;
  const s=api?await call("get_state"):null;
  if(s){S={...S,...s}}else{GH={enabled:true,online:true,minutes:2162,hours:36,people:10};S.config={...Object.fromEntries([["enabled",true],["showButton",true],["showProfileButton",true],["buttonLabel","Descargar Presence"],["buttonUrl","https://claude-presence.willig.workers.dev"],["musicPlatform",true],["musicInHover",true],["musicLine","♪ {title} - {artist}"],["showProject",true],["showModel",true],["showSmall",true],["hideWhenNothing",true],["detectCode",true],["detectWork",true],["detectDesktop",true],["detectWeb",true],["autostart",true],["startMinimized",true],["closeToTray",true],["checkUpdates",true],["onlineCounter",true],["activityType",0],["largeImage","https://claude-presence.willig.workers.dev/img/sin_actividad.png"],["nameCode","Claude Code"],["nameWork","Claude Work"],["nameDesktop","Claude Desktop"],["nameWeb","Claude Web"],["statusWorking","Trabajando"],["statusIdle","En espera"],["statusOpen","Abierto"],["smallHello","clawd_hello"],["smallSubagents","claude_work"],["smallWorking","claude_code"],["smallIdle","clawd_idle"],["smallOpen","claude_desktop"],["smallWeb","claude_web"],["updateSeconds",5],["livenessSeconds",3],["idleSeconds",45],["details","{app} · {model}"],["state","{status} · {project} {subagents}"],["ownName",""],["ownDetails","Pasando el rato"],["ownState",""],["largeText","FreePresence"],["showElapsed",true],["showMusic",true],["claudeEnabled",true],["freeMode",true],["freeGames",true],["musicWhileGaming",true],["gameActivityName","game"],["gameDetails",""],["gameState",""],["freeCovers",true],["steamConnected",false]]),ui:{lang:"es",theme:"gray",scale:"1",motion:"full"},tutorialDone:true};S.version=((document.querySelector('link[href*="?v="]')||{}).href||"").split("?v=")[1]||"1.0.0";const en0=location.hash.includes("en");S.runtime={code:"nothing",gameNow:{name:"Counter-Strike 2",icon:"",exe:"cs2.exe",custom:false},music:en0?{title:"Song",artist:"Artist",album:"Album",platform:"apple"}:{title:"Canción",artist:"Artista",album:"Álbum",platform:"apple"}}}
  $("#ver").textContent="v"+(S.version||"");$("#aboutV").textContent=S.version||"";
  applyUi();wire();wireMusic();wireWelcome();wireRank();wireTips();applyI18n();renderSprites();renderPlats();bindFields();skInit();renderState();renderPreview();loadStreak(true);loadBadges();loadSocial();if(window.FLAME)FLAME.init();
  requestAnimationFrame(()=>{movePill(false);setTimeout(()=>{$("#pill").style.opacity=1},50)});
  ntfSync(s&&s.notif);
  nyTick();setInterval(nyTick,1000);
  setInterval(poll,2000);loadHours();setInterval(loadHours,30000);setInterval(()=>{if(!document.hidden&&$("#card").offsetParent)renderPreview()},30000);
  /* solo al minimizar (o ir a la bandeja) se pausan animaciones y refrescos; abierta sin foco sigue igual */
  document.addEventListener("visibilitychange",()=>{document.documentElement.classList.toggle("paused",document.hidden);if(!document.hidden){poll();loadHours();schedulePreview()}});
  imgSkeleton($("#v-music"));imgSkeleton($("#v-games"));smoothScroll($("main"));smoothScroll($(".drawer .body"));
  if(s&&s.intro)setTimeout(()=>showIntro(async()=>{if(!S.config.tutorialDone){tutStart();return}const w=await call("get_state");if(w&&w.welcome)welcome(w.welcome)}),500);
  else if(!S.config.tutorialDone)setTimeout(tutStart,700);else if(s&&s.welcome)setTimeout(()=>welcome(s.welcome),600);
  if(api)setTimeout(newsAuto,s&&s.welcome?4500:1200);
  if(api)setTimeout(tourAuto,6000);
  if(!api&&location.hash){const h=location.hash.slice(1).split(",");   /* solo copia de desarrollo: capturas para el README */
    if(h.includes("demo")){DEMO=true;GH={enabled:true,online:true,minutes:12408,hours:206,people:11};Object.assign(S.config,{rankJoined:true,rankAnon:false,rankName:"mochi",myMinutes:2380,onlineCounter:true});S.runtime={...S.runtime,code:"active",mood:"game",layersShown:["game","music"],layers:{game:"Minecraft",music:"LOVE DIVE - IVE"},gameNow:{name:"Minecraft",icon:mockArt("M",110),exe:"javaw.exe"}};S.config.showGameTotal=true;renderState();renderPreview();renderHours();rkCard();bindFields()}
    loadSocial(true);if(h.includes("plain")){S.config.seasonThemes=false;nyTick()}if(h.includes("en"))setUi({lang:"en"});const v=h.find(x=>["custom","music","lyrics","games","claude","adv"].includes(x));if(v)setTimeout(()=>go(v),100);
    if(h.includes("intro"))showIntro();if(h.includes("tour"))setTimeout(tourStart,600);if(h.includes("rank"))setTimeout(()=>openRank(),900);if(h.includes("gh"))setTimeout(()=>$("#ghours").click(),900);if(h.includes("ny")){NY_DEMO=true;nyTick()}for(const z of["halloween","xmas","valentine"])if(h.includes(z)){SZ_DEMO=z;nyTick()}if(h.includes("news"))setTimeout(openNews,600);if(h.includes("week"))setTimeout(openWeek,800);if(h.includes("settings"))drawer(true);if(h.includes("notif"))setTimeout(()=>{ntfDemo();$("#btnBell").click()},700);if(h.includes("support"))openD("#dSupport")}}
window.addEventListener("pywebviewready",boot);
window.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{if(!window.pywebview)boot()},400));
})();
/* Mover cuadros (ver ui/MAPA.md). Mantener presionado ~600 ms un cuadro → modo edición:
   arrastrar para reordenar (ratón y táctil), ojo para ocultar, «Listo» y «Restablecer orden».
   Se guarda por pestaña en config.ui.layout = {pestaña: {c:[[claves col 1],[claves col 2]], h:[claves ocultas]}}
   (por set_ui; en modo mock/navegador, en localStorage). Va DESPUÉS del IIFE de app.js y usa window.FP. */
(()=>{
const HOLD=600,MOVE_TOL=8,LS="fp_layout";
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 5.1A9.7 9.7 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=(k,v)=>{let s=window.FP?FP.t(k):k;if(v)for(const x in v)s=s.replace("{"+x+"}",v[x]);return s};
let editing=false,orig={},byKey={},bar,drag=null,hold=null,ready=false,suppress=0;
/* Orden de fábrica desde la 2.0.10. Quien ya movió cuadros de una pestaña conserva el suyo. */
const DEF={status:[[3],[5,2,0,4]],adv:[[2,0,1,9,10,11,13],[4,3,6,7,8,12]]};
const tabOf=el=>(el.closest(".view")||{id:""}).id.replace(/^v-/,"");
const keyOf=el=>el.dataset.mvk;
const cardsIn=stack=>[...stack.children].filter(c=>c.classList&&c.classList.contains("mv"));

function init(){
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,"");orig[tab]={c:[],h:[]};let n=0;
    [...v.querySelectorAll(".stack")].forEach((st,ci)=>{const col=[];
      [...st.children].forEach(c=>{if(!c.classList.contains("card")||c.id==="card")return;
        if(tab==="status"&&n===1)n++;/* hueco del antiguo cuadro «Presencia en Discord»: así no se desordena lo guardado */
        if(tab==="adv"&&n===5)n++;/* hueco del antiguo calendario */
        c.classList.add("mv");c.dataset.mvk=tab+":"+(n++);byKey[c.dataset.mvk]=c;col.push(c.dataset.mvk);
        const b=document.createElement("button");b.type="button";b.className="mv-eye";b.innerHTML=EYE;
        b.addEventListener("click",e=>{e.stopPropagation();setHidden(c,true)});
        b.addEventListener("pointerdown",e=>e.stopPropagation());c.appendChild(b)});
      orig[tab].c[ci]=col});
    if(DEF[tab]){const st=[...v.querySelectorAll(".stack")],used=new Set();
      const def=DEF[tab].map(col=>col.map(i=>tab+":"+i).filter(k=>byKey[k]&&used.add(k)));
      orig[tab].c.forEach((col,ci)=>col.forEach(k=>{if(!used.has(k))def[ci].push(k)}));
      def.forEach((col,ci)=>col.forEach(k=>st[ci].appendChild(byKey[k])));orig[tab].c=def}
    const note=document.createElement("button");note.type="button";note.className="mv-note";note.hidden=true;
    note.addEventListener("click",()=>setEdit(true));v.appendChild(note)});
  bar=document.createElement("div");bar.className="mv-bar";
  bar.innerHTML='<div class="mv-row"><span class="mv-hint" data-t="mv_hint"></span><button type="button" class="btn ghost sm" id="mvReset" data-t="mv_reset"></button><button type="button" class="btn sm" id="mvDone" data-t="mv_done"></button></div><div class="mv-hid" id="mvHid" hidden></div>';
  document.body.appendChild(bar);
  $("#mvDone").onclick=()=>setEdit(false);$("#mvReset").onclick=reset;
  document.addEventListener("pointerdown",onDown,true);
  document.addEventListener("click",e=>{if(suppress>Date.now()&&e.target.closest&&e.target.closest(".card.mv")&&!e.target.closest(".mv-eye")){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener("contextmenu",e=>{if(editing||hold)e.preventDefault()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&editing&&!drag)setEdit(false)});
  const nav=$("#nav");if(nav)nav.addEventListener("click",()=>setTimeout(refresh,30));
  const lang=$("#oLang");if(lang)lang.addEventListener("click",()=>setTimeout(refresh,60));
}

/* ---------- guardado / aplicación ---------- */
function read(){const u=(window.FP&&FP.S().config.ui)||{};let l=u.layout;
  if(!l&&!FP.api()){try{l=JSON.parse(localStorage.getItem(LS)||"null")}catch(e){}}
  return l&&typeof l==="object"?l:{}}
function snapshot(){const out={};
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab];if(!o)return;
    const c=[...v.querySelectorAll(".stack")].map(st=>cardsIn(st).map(keyOf)),h=Object.keys(byKey).filter(k=>k.startsWith(tab+":")&&byKey[k].hidden);
    if(JSON.stringify(c)!==JSON.stringify(o.c)||h.length)out[tab]={c,h}});
  return out}
function save(){const layout=snapshot();
  if(window.FP){FP.S().config.ui={...FP.S().config.ui,layout};
    if(FP.api())FP.call("set_ui",{layout});else{try{localStorage.setItem(LS,JSON.stringify(layout))}catch(e){}}}
  refresh()}
function applyLayout(){const l=read();
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab],e=l[tab];if(!o)return;
    const stacks=[...v.querySelectorAll(".stack")],seen=new Set();
    if(e&&Array.isArray(e.c))e.c.forEach((col,ci)=>{const st=stacks[ci];if(!st||!Array.isArray(col))return;
      col.forEach(k=>{const el=byKey[k];if(el&&k.startsWith(tab+":")&&!seen.has(k)){seen.add(k);st.appendChild(el)}})});
    /* cuadros que no aparecen en lo guardado (p. ej. una versión nueva): vuelven a su columna original, al final */
    if(e&&Array.isArray(e.c))o.c.forEach((col,ci)=>col.forEach(k=>{if(!seen.has(k)&&stacks[ci])stacks[ci].appendChild(byKey[k])}));
    const hs=new Set(e&&Array.isArray(e.h)?e.h:[]);Object.keys(byKey).filter(k=>k.startsWith(tab+":")).forEach(k=>{byKey[k].hidden=hs.has(k)})});
  refresh()}
function setHidden(c,h){c.hidden=h;save()}
function reset(){$$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab],stacks=[...v.querySelectorAll(".stack")];
    if(o&&tab===activeTab())o.c.forEach((col,ci)=>col.forEach(k=>stacks[ci].appendChild(byKey[k])))});
  save();FP.toast(T("mv_reset_ok"))}
const activeTab=()=>{const v=$(".view.on");return v?v.id.replace(/^v-/,""):""};

/* ---------- barra / lista de ocultos ---------- */
function titleOf(c){const h=c.querySelector("h3,label,h4,b");return (h&&h.textContent.trim())||T("mv_card")+" "+(keyOf(c).split(":")[1]*1+1)}
function refresh(){if(!ready)return;
  const tab=activeTab(),hid=Object.keys(byKey).filter(k=>k.startsWith(tab+":")&&byKey[k].hidden);
  const box=$("#mvHid");box.hidden=!hid.length;box.innerHTML="";
  if(hid.length){const b=document.createElement("b");b.textContent=T("mv_hidden");box.appendChild(b);
    hid.forEach(k=>{const c=byKey[k],ch=document.createElement("button");ch.type="button";ch.className="mv-chip";ch.title=T("mv_show");
      ch.innerHTML=EYE_OFF;const s=document.createElement("span");s.textContent=titleOf(c);ch.appendChild(s);
      ch.onclick=()=>setHidden(c,false);box.appendChild(ch)})}
  $$(".mv-note").forEach(n=>{const tb=tabOf(n)||n.parentNode.id.replace(/^v-/,""),cnt=Object.keys(byKey).filter(k=>k.startsWith(tb+":")&&byKey[k].hidden).length;
    n.hidden=!cnt;n.textContent=T("mv_note",{n:cnt})});
  $$(".mv-eye").forEach(e=>e.title=T("mv_hide"));
  bar.querySelectorAll("[data-t]").forEach(e=>e.textContent=T(e.dataset.t))}
function setEdit(on){editing=on;document.documentElement.classList.toggle("mv-edit",on);if(on)refresh();else cancelDrag()}

/* ---------- mantener presionado ---------- */
function interactive(el){return !!el.closest("input,select,textarea,button,a,label,summary,canvas,[contenteditable],[role=button],.switch,.opt,.btn,.mv-eye")}
function onDown(e){
  if(!ready||e.button>0||drag)return;
  const c=e.target.closest&&e.target.closest(".card.mv");if(!c||c.hidden)return;
  if(editing){if(e.target.closest(".mv-eye"))return;startDrag(e,c);return}
  if(interactive(e.target)||document.documentElement.classList.contains("paused"))return;
  const sel=window.getSelection();if(sel&&!sel.isCollapsed&&sel.toString().trim())return;
  endHold();
  const ring=document.createElementNS("http://www.w3.org/2000/svg","svg");ring.setAttribute("class","mv-ring");
  const r=c.getBoundingClientRect(),rc=document.createElementNS("http://www.w3.org/2000/svg","rect");
  rc.setAttribute("x",1.25);rc.setAttribute("y",1.25);rc.setAttribute("width",Math.max(0,c.clientWidth-2.5));rc.setAttribute("height",Math.max(0,c.clientHeight-2.5));
  const br=parseFloat(getComputedStyle(c).borderTopLeftRadius)||16;rc.setAttribute("rx",Math.max(0,br-2.25));rc.setAttribute("pathLength","1");ring.appendChild(rc);c.appendChild(ring);
  hold={c,ring,x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
      const s=window.getSelection();if(s&&!s.isCollapsed&&s.toString().trim()){endHold();return}
      endHold();suppress=Date.now()+500;if(s)s.removeAllRanges();setEdit(true)},HOLD)};
  document.addEventListener("pointermove",holdMove,true);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,endHold,true));
  document.addEventListener("scroll",endHold,true)}
function holdMove(e){if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>MOVE_TOL)endHold()}
function endHold(){if(!hold)return;clearTimeout(hold.timer);hold.ring.remove();hold=null;
  document.removeEventListener("pointermove",holdMove,true);["pointerup","pointercancel"].forEach(n=>document.removeEventListener(n,endHold,true));
  document.removeEventListener("scroll",endHold,true)}

/* ---------- arrastrar ---------- */
function startDrag(e,c){
  const r=c.getBoundingClientRect();
  drag={c,x0:e.clientX,y0:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,r,active:false,id:e.pointerId,px:e.clientX,py:e.clientY,raf:0};
  document.addEventListener("pointermove",dragMove,true);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,dragEnd,true))}
function dragMove(e){if(!drag)return;drag.px=e.clientX;drag.py=e.clientY;
  if(!drag.active){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<4)return;
    drag.active=true;const c=drag.c,r=drag.r,ph=document.createElement("div");ph.className="mv-ph";ph.style.height=r.height+"px";
    c.parentNode.insertBefore(ph,c.nextSibling);drag.ph=ph;
    Object.assign(c.style,{width:r.width+"px",left:r.left+"px",top:r.top+"px"});c.classList.add("mv-drag");
    drag.raf=requestAnimationFrame(tick)}
  place()}
function place(){const d=drag;if(!d||!d.active)return;
  d.c.style.left=(d.px-d.ox)+"px";d.c.style.top=(d.py-d.oy)+"px";
  const v=$(".view.on");if(!v)return;
  let best=null,bd=1e9;v.querySelectorAll(".stack").forEach(st=>{const r=st.getBoundingClientRect();
    const dx=d.px<r.left?r.left-d.px:d.px>r.right?d.px-r.right:0,dy=d.py<r.top?r.top-d.py:d.py>r.bottom?d.py-r.bottom:0,dist=dx*1e3+dy;
    if(dist<bd){bd=dist;best=st}});
  if(!best)return;
  let before=null;for(const c of cardsIn(best)){if(c===d.c||c.hidden)continue;const r=c.getBoundingClientRect();if(d.py<r.top+r.height/2){before=c;break}}
  if(before){if(d.ph.nextSibling!==before||d.ph.parentNode!==best)best.insertBefore(d.ph,before)}
  else if(best.lastElementChild!==d.ph)best.appendChild(d.ph)}
function tick(){const d=drag;if(!d||!d.active)return;const m=$("main");
  if(m){const r=m.getBoundingClientRect();let s=0;if(d.py<r.top+60)s=-12;else if(d.py>r.bottom-60)s=12;if(s){m.scrollTop+=s;place()}}
  d.raf=requestAnimationFrame(tick)}
function dragEnd(){const d=drag;if(!d)return;cancelAnimationFrame(d.raf);
  document.removeEventListener("pointermove",dragMove,true);["pointerup","pointercancel"].forEach(n=>document.removeEventListener(n,dragEnd,true));
  drag=null;
  if(d.active){d.ph.parentNode.insertBefore(d.c,d.ph);d.ph.remove();d.c.classList.remove("mv-drag");
    ["width","left","top"].forEach(p=>d.c.style[p]="");suppress=Date.now()+300;save()}}
function cancelDrag(){if(drag)dragEnd();endHold()}

function start(){init();
  const wait=setInterval(()=>{const v=$("#ver");if(v&&v.textContent&&window.FP){clearInterval(wait);ready=true;applyLayout()}},150);setTimeout(()=>clearInterval(wait),15000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
