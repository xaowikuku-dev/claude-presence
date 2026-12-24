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
ly_dc_t:"Discord view",ly_dc_on:"This is how your friends see your presence with lyrics.",ly_dc_off:"«Lyrics in the Discord presence» is off: this is how it would look.",ly_dc_none:"When music plays you'll see here how it looks on Discord.",
wl_morning:"Good morning",wl_afternoon:"Good afternoon",wl_evening:"Good evening",wl_boot:"FreePresence started with Windows.",wl_start:"Welcome to FreePresence.",wl_on:"Your Presence is already showing on Discord.",wl_ready:"It's ready: when there's something to show, it will appear on Discord.",wl_discord:"Discord",wl_music:"Music",wl_game:"Game",wl_claude:"Claude",wl_conn:"Connected",wl_noconn:"Not connected",wl_claude_idle:"Not open",wl_go:"Let's go",tips_set:"Tips from time to time",tip_t:"Tip",tip_go:"Show me",tip_own_app:"You can change your Presence's picture and name with your own Discord app (Advanced → Discord ID).",tip_move:"Press and hold any card to reorder or hide it.",tip_bgall:"Your Streak's animated background can cover the whole app with the switch on its card.",tip_lyrics_dc:"The current song line can show in your presence: turn it on in Lyrics.",tip_share:"You can share a summary of your hours, games and artists as an image (Advanced → Statistics).",tip_eyes:"In «Connections» you can hide the game, the music or Claude with the eye.",tip_steam:"Connect your Steam hours to see the total time of your games (Games → History).",tip_own_text:"When there's no game or music, your profile can show your own text (Customize).",tip_theme:"In ⚙ you can change the theme, the app size and the language.",
ly_dc_listen:"Listening to {p}",ly_dc_song:"Your song",ly_dc_line:"the current line",ly_dc_artist:"Artist",
};
Object.assign(I18N.es,es);Object.assign(I18N.en,en);
})();
