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
