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
wel_boot:"¡Hola! FreePresence se abrió con Windows y ya está mostrando tu actividad. Puedes cerrar esta ventana: sigue funcionando en la bandeja.",wel_start:"¡Hola! FreePresence ya está mostrando tu actividad en Discord.",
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
wel_boot:"Hi! FreePresence started with Windows and is already showing your activity. You can close this window: it keeps running in the tray.",wel_start:"Hi! FreePresence is already showing your activity on Discord.",
ly_dc_listen:"Listening to {p}",ly_dc_song:"Your song",ly_dc_line:"the current line",ly_dc_artist:"Artist",
};
Object.assign(I18N.es,es);Object.assign(I18N.en,en);
})();
