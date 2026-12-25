/* Canción del día: la más escuchada hoy, con su portada */
let sodAt=0;
async function loadSong(force){if(!force&&Date.now()-sodAt<15000)return;sodAt=Date.now();const box=$("#sodBox");if(!box)return;
  const r=api?await call("get_song_of_day"):{title:"LOVE DIVE",artist:"IVE",cover:"",plays:4,secs:760};
  if(!r){box.innerHTML=`<p class="gempty">${t("sod_none")}</p>`;return}
  box.innerHTML=`<div class="glist big"><div class="gi cov">${httpsUrl(r.cover)?`<img src="${esc(r.cover)}" alt="" onerror="this.remove()">`:LAYER_IC.music}</div><div class="gt"><b>${esc(r.title)}</b><small>${esc(r.artist)}</small></div><div class="gr"><span class="gh2">${r.plays} ${t(r.plays===1?"sod_play":"sod_plays")} · ${fmtDur(r.secs)}</span></div></div>`}
