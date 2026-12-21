async function poll(){if(document.hidden)return;const s=await call("get_state");if(s){S.runtime=s.runtime;S.version=s.version;renderState();if($('#v-games').classList.contains('on'))loadGameStats();if($('#v-music').classList.contains('on'))loadMusicStats();if($('#v-status').classList.contains('on'))loadStreak();
  /* la comprobación se hace una vez al abrir la app; aquí solo se enciende la luz naranja junto a la versión (sin ventana emergente) */
  UPD=s.update&&s.update.newer?s.update:null;UPD_CHECKED=!!s.updateChecked;setVersionLabel()}}
