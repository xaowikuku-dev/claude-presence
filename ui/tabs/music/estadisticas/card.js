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
