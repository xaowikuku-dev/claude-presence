async function poll(){if(document.hidden)return;const s=await call("get_state");if(s){S.runtime=s.runtime;S.version=s.version;renderState();if($('#v-games').classList.contains('on'))loadGameStats();if($('#v-music').classList.contains('on'))loadMusicStats();if($('#v-status').classList.contains('on')){loadStreak();}
  /* la comprobación se hace una vez al abrir la app; aquí solo se enciende la luz naranja junto a la versión (sin ventana emergente) */
  UPD=s.update&&s.update.newer?s.update:null;UPD_CHECKED=!!s.updateChecked;setVersionLabel();showEvents(s.events);ntfSync(s.notif)}}
/* avisos del servicio: hitos de horas y resumen de la partida al cerrar un juego */
function showEvents(list){(list||[]).slice(-3).forEach((e,i)=>setTimeout(()=>toast(e.kind==="chat"?t("chat_new").replace("{n}",e.name):e.kind==="milestone"?t("ev_ms").replace("{h}",e.hours).replace("{g}",e.game):t("ev_sess").replace("{d}",fmtDur(e.secs)).replace("{g}",e.game),6000),i*6200))}
