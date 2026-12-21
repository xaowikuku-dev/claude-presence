(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S={config:{ui:{}},runtime:{}},lang="es",api=null,pvTimer=null,saveTimer=null,booted=false;
const t=k=>(I18N[lang]||I18N.es)[k]??k;
/* skeletons: se pintan al abrir y se funden (200 ms) cuando llega el primer dato real */
const SKR=n=>Array(n).fill('<div class="skr"><i class="sk-b c"></i><div><i class="sk-b l"></i><i class="sk-b s"></i></div><i class="sk-b r"></i></div>').join("");
function skFill(sel,h){const e=$(sel);if(e&&!e.children.length){e.dataset.sk="1";e.innerHTML=h}}
function skDone(sel){const e=typeof sel==="string"?$(sel):sel;if(!e)return;e.classList.remove("skt");if(!e.dataset.sk)return;delete e.dataset.sk;e.classList.remove("rv");void e.offsetWidth;e.classList.add("rv")}
function skInit(){skFill("#kv",'<div class="sk-kv">'+Array(8).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#mArtists",SKR(5));skFill("#mRecent",SKR(5));skFill("#gHist",SKR(5));
  skFill("#uTiles",'<div class="sk-tiles">'+Array(4).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#uChart",'<i class="sk-b sk-chart"></i>');skFill("#uGames",SKR(3));skFill("#uArtists",SKR(3));
  const dc=$("#card .dc");if(dc&&!dc.querySelector(".skpv"))dc.insertAdjacentHTML("beforeend",'<div class="skpv"><i class="sk-b a"></i><div><i class="sk-b l"></i><i class="sk-b m"></i><i class="sk-b s"></i></div></div>')}
function pvDone(){const c=$("#card");if(!c||!c.classList.contains("skl"))return;c.classList.remove("skl");const p=c.querySelector(".skpv");if(p)p.remove();const dc=c.querySelector(".dc");if(dc){dc.classList.remove("rv");void dc.offsetWidth;dc.classList.add("rv")}}
window.FPSK={skDone,skInit};
const MOODS=[["smallHello","mood_hello","clawd_feliz"],["smallSubagents","mood_subagents","clawd_estrellas"],["smallWorking","mood_working","clawd_programacion"],["smallIdle","mood_idle","clawd_durmiendo"],["smallOpen","mood_open","clawd_vebien"],["smallWeb","mood_web","clawd_conlentes"]];
const MOOD_IMG={hello:"clawd_feliz",subagents:"clawd_estrellas",working:"clawd_programacion",idle:"clawd_durmiendo",open:"clawd_vebien",web:"clawd_conlentes"};
const VARS_L={es:[["{app}","Claude Code"],["{model}","Opus 5.5"],["{project}","MiProyecto"],["{status}","Trabajando"],["{subagents}","+2 subagentes"],["{sessions}","1"],["{music}","♪ Canción - Artista"],["{title}","Canción"],["{artist}","Artista"],["{album}","Álbum"],["{platform}","Apple Music"],["{total}","120 h en total"]],
  en:[["{app}","Claude Code"],["{model}","Opus 5.5"],["{project}","MyProject"],["{status}","Working"],["{subagents}","+2 subagents"],["{sessions}","1"],["{music}","♪ Song - Artist"],["{title}","Song"],["{artist}","Artist"],["{album}","Album"],["{platform}","Apple Music"],["{total}","120 h total"]]};
const VARS_G={es:[["{game}","Counter-Strike 2"],["{time}","1 h 20 min"],["{song}","Canción - Artista"],["{title}","Canción"],["{artist}","Artista"],["{platform}","Apple Music"]],
  en:[["{game}","Counter-Strike 2"],["{time}","1 h 20 min"],["{song}","Song - Artist"],["{title}","Song"],["{artist}","Artist"],["{platform}","Apple Music"]]};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LOC=()=>lang==="en"?"en-US":"es-PE";
const call=async(n,...a)=>{try{return api?await api[n](...a):null}catch(e){return null}};
function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),1800)}

function applyI18n(){document.documentElement.lang=lang;
  $$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$("[data-ph]").forEach(e=>e.placeholder=t(e.dataset.ph));
  $("#vars").innerHTML=(VARS_L[lang]||VARS_L.es).map(v=>`<tr><td>${v[0]}</td><td>${v[1]}</td></tr>`).join("");
  $("#gVars").innerHTML=(VARS_G[lang]||VARS_G.es).map(v=>`<tr data-var="${v[0]}" title="${esc(t("g_var_add"))}"><td>${v[0]}</td><td>${esc(v[1])}</td></tr>`).join("");
  $("#btnSettings").title=t("settings");$("#btnHelp").title=t("help");$("#ghours").title=t("gh_tip");setVersionLabel();if($("#plats")&&S.config)renderPlats();renderGameStats();renderMusicStats();renderStreak();fitHeader();movePill(false);renderState();renderHours();if(window.ADV)ADV.render();if(window.FLAME)FLAME.render()}
function applyUi(){const u=S.config.ui||{};lang=u.lang||"es";
  document.documentElement.dataset.theme=u.theme||"gray";document.documentElement.dataset.motion=u.motion||"full";
  document.documentElement.style.setProperty("--z",u.scale||"1");fitHeader();
  const mark=(id,v)=>$$(id+" [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==String(v)));
  mark("#oLang",lang);mark("#oScale",u.scale||"1");mark("#oTheme",u.theme||"gray");mark("#oMotion",u.motion||"full")}
function bindFields(){$$("[data-k]").forEach(el=>{const k=el.dataset.k,v=S.config[k];if(document.activeElement===el)return;
  if(el.type==="checkbox")el.checked=!!v;else el.value=v??""});}
function formValues(){const o={};$$("[data-k]").forEach(el=>{const k=el.dataset.k;
  o[k]=el.type==="checkbox"?el.checked:(el.dataset.num?Number(el.value):el.value)});return o}
function onEdit(e){const k0=e&&e.target&&e.target.dataset.k,hk=k0==="onlineCounter",gt=k0==="showGameTotal";clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{const r=await call("set_config",formValues());if(r)S.config=r.config;schedulePreview();if(hk)loadHours();if(gt)loadGameStats(true)},350);schedulePreview()}
function schedulePreview(){clearTimeout(pvTimer);pvTimer=setTimeout(renderPreview,120)}

function assetUrl(){return null}
/* Vista previa viva: con nada que mostrar, alterna (con desvanecido) ejemplos reales: tus juegos con logo y horas, tu última canción */
let EXS=[],EXI=0,exTimer=null,EXMETA=null;
function paintAct(a,r,empty){
  $("#card").querySelector(".dc").style.display=empty?"none":"";
  $("#dcT").textContent=empty?"":a.activity_type==2?t("at2"):t("playing");$("#dcN").textContent=empty?"":a.name||"FreePresence";$("#dcD").textContent=a.details||"";$("#dcS").textContent=a.state||"";const bt=$("#dcB"),b0=(a.buttons||[])[0];bt.hidden=!b0||empty;bt.textContent=b0?b0.label:"";
  const el=$("#dcE");el.textContent=a.start&&!a.end?"00:"+String(Math.max(0,Math.floor((Date.now()/1000-a.start)%3600/60))).padStart(2,"0")+" min":"";
  /* la imagen por defecto de la app se dibuja con la copia local (se ve aunque no haya internet) */
  const web=u=>u==="https://claude-presence.willig.workers.dev/img/freepresence.png"?"img/logo.png":/^img\/demo\/[\w.]+$/.test(u||"")?u:/^(https:\/\/|data:image\/)/.test(u||"")?u.replace(/[()"'\\]/g,encodeURIComponent):"";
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
function mockPreview(){const f=formValues(),a={activity_type:f.activityType||0,name:f.ownName||"",details:f.ownDetails||"",state:f.ownState||"",large_text:f.largeText||"",large_image:f.largeImage||""};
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
function renderHours(){const box=$("#ghours"),n=$("#ghN");if(!box)return;
  if(!GH||!GH.enabled){box.classList.add("off");n.textContent=GH&&GH.enabled===false?t("gh_off"):"—";return}
  if(!GH.online){box.classList.add("off");n.textContent=t("gh_wait");return}
  box.classList.remove("off");const m=Number(GH.minutes||0),txt=String(Math.round(m));
  if(n.textContent!==txt){n.textContent=txt;n.classList.remove("bump");void n.offsetWidth;n.classList.add("bump");fitHeader()}
  box.title=t("gh_tip")+(GH.people?` (${Number(GH.people).toLocaleString(LOC())} ${t("gh_people")})`:"")}
async function loadHours(){if(document.hidden)return;const r=await call("get_global_hours");if(r){GH=r;renderHours();fitHeader()}}

/* actualizaciones (como FollowLog): aviso con novedades, descarga con progreso e instalación silenciosa */
let UPD=null,UPD_CHECKED=false;
const notesOf=v=>{const l=lang==="en"&&v.notesEn&&v.notesEn.length?v.notesEn:v.notes;return l&&l.length?l:[t("upd_generic")]};
function updBox(html,cls){const b=$("#updBox");b.className="box"+(cls?" "+cls:"");b.innerHTML=html;openD("#dUpd");return b}
function setVersionLabel(){const b=$("#vbtn");if(!b)return;$("#vbtnT").textContent=t("ver_lbl")+" "+(S.version||"—");$("#vbtnDot").hidden=!UPD;
  b.title=UPD?t("ver_tip_new")+" · v"+UPD.latest:t("ver_tip");requestAnimationFrame(()=>document.documentElement.style.setProperty("--helpx",(b.offsetLeft+b.offsetWidth+10)+"px"))}
async function versionClick(){if(UPD){showUpdate(UPD);return}if(UPD_CHECKED||!api){showUpToDate();return}const r=await call("check_update");if(!r||!r.ok){if(!api)showUpToDate();else toast(t("upd_fail"));return}
  if(r.newer){UPD=r;setVersionLabel();showUpdate(r)}else showUpToDate()}
function showUpdate(info){UPD=info;setVersionLabel();
  const b=updBox(`<h3>${t("upd_title")} · v${esc(info.latest)}</h3><p>${t("version")} ${esc(S.version||"")} → ${esc(info.latest)}${info.sizeMB?" · "+info.sizeMB+" MB":""}</p>
    <ul class="notes">${notesOf(info).map(n=>`<li>${esc(n)}</li>`).join("")}</ul>
    <div class="btns"><button class="btn" id="uGo">${t("upd_now")}</button><button class="btn ghost" id="uLater">${t("upd_later")}</button></div>`);
  b.querySelector("#uLater").onclick=()=>$("#dUpd").classList.remove("on");
  b.querySelector("#uGo").onclick=async()=>{
    if(info.canInstall===false){call("open_url",info.url);toast(t("upd_dev"));return}
    const d=updBox(`<h3>v${esc(info.latest)}</h3><p>${t("upd_dl")}</p><div class="bar"><i></i></div><div class="mb">0 ${t("upd_of")} ${info.sizeMB||"?"} MB</div>`);
    const bar=d.querySelector(".bar i"),mb=d.querySelector(".mb"),f=x=>(x/1e6).toFixed(1);
    window.onUpdateEvent=(k,p)=>{
      if(k==="progress"&&p.total){bar.style.width=(p.got/p.total*100).toFixed(1)+"%";mb.textContent=`${f(p.got)} ${t("upd_of")} ${f(p.total)} MB`}
      if(k==="installing")updBox(`<h3>${t("upd_inst")}</h3><p>${t("upd_inst_d")}</p>`);
      if(k==="error"){$("#dUpd").classList.remove("on");toast(p.error)}};
    const r=await call("start_update");if(!r||!r.ok){$("#dUpd").classList.remove("on");toast((r&&r.error)||t("upd_fail"))}}}
async function showUpToDate(){
  const b=updBox(`<h3>${t("upd_ok")}</h3><p>${t("upd_uptodate_d")} (${esc(S.version||"")}).</p><h5>${t("upd_hist")}</h5><div class="vhist"><p>${t("upd_loading")}</p></div><div class="btns"><button class="btn" data-x>${t("close")}</button></div>`,"hist");
  b.querySelector("[data-x]").onclick=()=>$("#dUpd").classList.remove("on");
  const box0=b.querySelector(".vhist");box0.addEventListener("wheel",e=>{const ul=e.target.closest("ul");if(ul&&ul.scrollHeight>ul.clientHeight+1)return;if(box0.scrollWidth<=box0.clientWidth+1)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();box0.scrollBy({left:e.deltaY>0?240:-240,behavior:"smooth"})}},{passive:false});
  const r=api?await call("get_release_history"):window.__mockHist,list=(r&&r.releases)||[],box=b.querySelector(".vhist");
  if(!list.length){box.innerHTML=`<p>${t("upd_nohist")}</p>`;return}
  const fecha=iso=>{const d=new Date(iso);return isNaN(d)?"":d.toLocaleDateString(LOC(),{day:"numeric",month:"short",year:"numeric"})};
  box.classList.toggle("multi",list.length>1);box.innerHTML=list.map(v=>`<div class="hcard${v.version===S.version?" cur":""}"><div class="hv">v${esc(v.version)}${v.version===S.version?" · "+t("upd_cur"):""}</div><div class="hd">${esc(fecha(v.date))}</div><ul>${notesOf(v).map(n=>`<li>${esc(n)}</li>`).join("")}</ul></div>`).join("")}

function renderSprites(){$("#sprites").innerHTML=MOODS.map(([k,lab,img])=>`<div class="sprite"><img src="img/${img}.png" alt=""><small>${t(lab)}</small><input data-k="${k}" value="${(S.config[k]||"").replace(/"/g,"&quot;")}"></div>`).join("");
  $$("#sprites [data-k]").forEach(e=>e.addEventListener("input",onEdit))}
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
    $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");skDone("#kv");return}
  const rows=[[t("discord"),`<span class="dot ${rt.discord?"ok":"bad"}"></span>${rt.discord?t("yes")+(rt.discordUser?" · "+rt.discordUser:""):t("no")}`],
    [t("conn_game"),esc(ly.game||"—")],[t("conn_music"),esc(ly.music||"—")],[t("conn_claude"),cOn?esc(ly.claude||"—"):t("claude_off")]];
  if(cOn&&d)rows.push([t("model"),esc(d.model||"—")],[t("project"),esc(d.project||"—")],[t("status"),esc(d.status)],[t("subs"),d.subagents||0]);
  $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");skDone("#kv")}
function renderNow(){const rt=S.runtime||{};
  const np=rt.music;$("#npT").textContent=np?np.title:t("mus_none");$("#npA").textContent=np?[np.artist,np.album].filter(Boolean).join(" · "):"";
  const pk=np&&np.platform;$("#npLogo").innerHTML=pk?platLogo(pk):"";$("#npP").textContent=pk?t("mus_on")+" "+platName(pk):"";skDone("#npT");skDone("#npA")}

/* pestaña Juegos: detectado ahora e historial (con Steam) */
let GST=null,gstAt=0;
const httpsUrl=u=>/^(https:\/\/|data:image\/)/.test(u||"");
const gIcon=(url,name)=>httpsUrl(url)||/^data:image\//.test(url||"")?`<img src="${esc(url)}" alt="" onerror="this.remove()">`:esc((name||"?").trim().charAt(0).toUpperCase());
/* solo copia de desarrollo (capturas): imágenes de ejemplo dibujadas en SVG */
const mockArt=(ch,h)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,58%)"/><stop offset="1" stop-color="hsl(${(h+50)%360},65%,34%)"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><text x="32" y="43" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="700" font-size="32" fill="#fff" fill-opacity=".92">${ch}</text></svg>`);
const MOCK_STATS={top:[{name:"Counter-Strike 2",icon:mockArt("C",30),totalSeconds:41520,lastPlayed:Date.now()/1000-600,sessions:23,steamMinutes:0},{name:"ROBLOX",icon:mockArt("R",350),totalSeconds:9300,lastPlayed:Date.now()/1000-86400*2,sessions:7},{name:"Hollow Knight: Silksong",icon:mockArt("H",200),totalSeconds:240,lastPlayed:Date.now()/1000-86400*5,sessions:2,steamMinutes:1260}],total:51060,count:3,steam:false};
MOCK_STATS.recent=[...MOCK_STATS.top].sort((a,b)=>b.lastPlayed-a.lastPlayed);
function fmtDur(sec){sec=Math.floor(sec||0);if(sec<60)return t("g_less_min");const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?`${h} ${t("g_h")}${m?" "+m+" "+t("g_m"):""}`:`${m} ${t("g_m")}`}
function fmtAgo(ts){const d=Date.now()/1000-ts;if(d<90)return t("g_just_now");if(d<3600)return t("g_ago_min").replace("{n}",Math.round(d/60));if(d<86400)return t("g_ago_h").replace("{n}",Math.round(d/3600));return t("g_ago_d").replace("{n}",Math.round(d/86400))}
function renderGameNow(){const g=(S.runtime||{}).gameNow,off=S.config.freeGames===false;if(!$("#gNow"))return;
  $("#gNowIc").className="ic"+(g&&httpsUrl(g.icon)?" pic":"");$("#gNowIc").innerHTML=g&&httpsUrl(g.icon)?`<img src="${esc(g.icon)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC.game">`:LAYER_IC.game;
  $("#gNow").classList.toggle("shown",!!g&&!off);$("#gNow").classList.toggle("off",!g);
  $("#gNowN").textContent=g?g.name:t("g_none");$("#gNowS").textContent=off?t("g_now_off"):g?t("g_now_on")+(g.exe?" · "+g.exe:""):"";
  skDone("#gNowN");const gk=g?g.name+"|"+g.icon:"";if(gk!==renderGameNow.k){renderGameNow.k=gk;if($("#card").parentNode.id==="pvGames")schedulePreview()}}
let GTAB="top";
const RNG=()=>(GST&&GST.range)||S.config.gameRange||"total";
function renderGameStats(){if(!$("#gHist")||!GST)return;const g=GST||{top:[],recent:[]},rng=RNG(),list=(GTAB==="recent"?g.recent:g.top).slice(0,6),tot=rng==="total",comb=!!g.withSteam&&tot;
  const sh=m=>{const h=m/60;return h>=10?Math.round(h):Math.round(h*10)/10},per=x=>x.periodSeconds??x.totalSeconds,
  row=(x,sub)=>`<div class="glist big"><div class="gi">${gIcon(x.icon,x.name)}</div><div class="gt"><b>${esc(x.name)}</b><small>${sub}</small></div><div class="gr">${tot&&x.steamMinutes?`<span class="gst">${t("g_steam_h").replace("{n}",sh(x.steamMinutes))}</span>`:""}<span class="gh2">${t(comb?"g_with_steam":"g_with_fp").replace("{t}",fmtDur(per(x)))}</span></div></div>`;
  const n=x=>`${x.sessions} ${t(x.sessions===1?"g_session":"g_sessions")}`;
  skDone("#gHist");$("#gHist").innerHTML=list.length?list.map(x=>row(x,GTAB==="recent"?fmtAgo(x.lastPlayed):n(x))).join(""):`<p class="gempty">${t(tot?"g_hist_empty":"g_range_empty")}</p>`;
  $$("#gTabs [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===GTAB));$("#gTabs").hidden=!g.top.length;
  $$("#gRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng));
  $("#gTotal").hidden=!g.total;$("#gTotal").textContent=t("g_total_r").replace("{r}",t("r_"+rng)).replace("{t}",fmtDur(g.total));
  $("#gClear").hidden=!g.top.length&&tot;
  const on=!!g.steam;$("#gSteamT").textContent=t(on?"g_steam_on":"g_steam");$("#gSteam").classList.toggle("on",on);$("#gSteamOff").hidden=!on}
const RNG_F={today:.02,"3d":.06,week:.15,month:.4,year:.9,total:1};
function mockRange(r){const f=RNG_F[r]||1,o={...MOCK_STATS,range:r,top:MOCK_STATS.top.map(x=>({...x,periodSeconds:Math.round(x.totalSeconds*f)})).filter(x=>x.periodSeconds>0)};o.recent=[...o.top].sort((a,b)=>b.lastPlayed-a.lastPlayed);o.total=o.top.reduce((a,x)=>a+x.periodSeconds,0);return o}
async function loadGameStats(force,rng){if(!force&&Date.now()-gstAt<8000)return;gstAt=Date.now();const r=api?await call("get_game_stats",rng):mockRange(rng||(GST&&GST.range)||"total");GST=r||GST||{top:[],recent:[]};renderGameStats()}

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

/* racha estilo Duolingo (Inicio): un día cuenta tras un tiempo mínimo con presencia */
let SK=null,skAt=0;
const FLAME_MINI='<svg viewBox="0 0 64 84" aria-hidden="true"><path d="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z"/></svg>';
function renderStreak(){const c=$("#streakCard");if(!c)return;const s=SK||{current:0,best:0,week:[],minSeconds:900,todaySeconds:0,todayDone:false};
  const n=s.current,unit=(n===1?t("sk_day"):t("sk_days").replace("{n}",n)).replace(String(n),"").trim();
  $("#skN").textContent=n;$("#skD").textContent=unit;$("#skB").textContent=s.best>0?(s.best===1?t("sk_best1"):t("sk_best").replace("{n}",s.best)):"";
  $("#skFlame").className="flame "+(s.todayDone?"lit":n>0?"dim":"off");
  const L=t("sk_days_l");$("#skWeek").innerHTML=(s.week||[]).map(d=>`<div class="sk-d${d.on?" on":""}${d.today?" today":""}${d.future?" fut":""}"><i>${FLAME_MINI}</i><small>${L[d.day]||""}</small></div>`).join("");
  const left=Math.max(1,Math.ceil((s.minSeconds-s.todaySeconds)/60)),min=Math.round(s.minSeconds/60);
  $("#skNote").textContent=s.todayDone?t("sk_done"):n>0?t("sk_left").replace("{m}",left):t("sk_start").replace("{m}",min);
  if(window.FLAME)FLAME.render()}
async function loadStreak(force){if(!force&&Date.now()-skAt<10000)return;skAt=Date.now();
  let r=api?await call("get_streak"):null;
  if(!api){const wd=(new Date().getDay()+6)%7;r={current:Math.max(wd+1,location.hash.includes("demo")?12:0),best:12,todayDone:true,todaySeconds:2400,minSeconds:900,week:[0,1,2,3,4,5,6].map(i=>({day:i,on:i<=wd,today:i===wd,future:i>wd}))}}
  if(r){SK=r;renderStreak()}}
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
async function poll(){if(document.hidden)return;const s=await call("get_state");if(s){S.runtime=s.runtime;S.version=s.version;renderState();if($('#v-games').classList.contains('on'))loadGameStats();if($('#v-music').classList.contains('on'))loadMusicStats();if($('#v-status').classList.contains('on'))loadStreak();
  /* la comprobación se hace una vez al abrir la app; aquí solo se enciende la luz naranja junto a la versión (sin ventana emergente) */
  UPD=s.update&&s.update.newer?s.update:null;UPD_CHECKED=!!s.updateChecked;setVersionLabel()}}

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
    const sub=d&&!cOff?esc(d)+" · "+st:st;
    const im=(rt.layerImg||{})[k],ok=d&&/^https:\/\//.test(im||"");
    return `<div class="layer${off?" off":""}${on&&!off?" shown":""}"><div class="ic${ok?" pic":""}">${ok?`<img src="${esc(im)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC['${k}']">`:LAYER_IC[k]}</div><div class="tx"><b>${t("conn_"+k)}</b><small><i class="dot"></i><span>${sub}</span></small></div>
      <button class="eye" data-layer="${k}" title="${t(off?"conn_eye_show":"conn_eye_hide")}" aria-pressed="${!off}">${off?EYE_OFF:EYE_ON}</button></div>`}).join("");
  const box=$("#connList");if(box._h!==html){box._h=html;box.innerHTML=html}   /* sin cambios no se redibuja (no se pierden clics) */
  if(hid.claude&&hid.game&&hid.music)$("#connSt").textContent=t("conn_all_hidden")}
async function setHidden(h){S.config.hiddenLayers=h;renderConn();const r=await call("set_config",{hiddenLayers:h});if(r)S.config=r.config;renderConn();schedulePreview();setTimeout(poll,700)}
function connOpen(on){$("#conn").classList.toggle("on",on);$("#live").setAttribute("aria-expanded",on);if(on)renderConn()}

/* la cabecera se compacta por pasos (hdr1…hdr5) hasta que cabe; se repite si cambia su contenido (contador, idioma, tamaño) */
function fitHeader(){const r=document.documentElement,h=$(".app>header"),L=[1,2,3,4,5];if(!h)return;const before=r.className;L.forEach(i=>r.classList.remove("hdr"+i));
  for(const i of L){if(h.scrollWidth<=h.clientWidth)break;r.classList.add("hdr"+i)}if(r.className!==before)movePill(false)}
let pillPos=null;function movePill(anim=true){const on=$("#nav button.on"),p=$("#pill");if(!on)return;
  p.style.left=on.offsetLeft+"px";p.style.width=on.offsetWidth+"px";if(anim){p.classList.remove("sq");void p.offsetWidth;p.classList.add("sq")}}
function go(v){$$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));$$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));movePill();
  /* la misma Vista previa se ve en Inicio, en Personalizar (tu texto propio) y en Juegos (cómo se ve al jugar) */
  const pv=$(v==="custom"?"#pvCustom":v==="games"?"#pvGames":"#pvStatus"),card=$("#card");if(pv&&card.parentNode!==pv)pv.appendChild(card);
  if(v==="status"||v==="custom"||v==="games")schedulePreview();if(v==="games"){renderGameNow();loadGameStats(true)}if(v==="music")loadMusicStats(true);if(v==="status")loadStreak(true);if(v==="adv"&&window.ADV)ADV.show()}
async function setUi(patch){S.config.ui={...S.config.ui,...patch};applyUi();applyI18n();renderSprites();const r=await call("set_ui",patch);
  if(r&&r.config){S.config=r.config;bindFields()}schedulePreview()}
function openD(id){$(id).classList.add("on")}
function confirmBox(q,fn){$("#cfQ").textContent=q;openD("#dConfirm");$("#cfOk").onclick=()=>{$("#dConfirm").classList.remove("on");fn()}}
function drawer(on){$("#drawer").classList.toggle("on",on);$("#scrim").classList.toggle("on",on)}

/* tutorial */
/* todos los pasos señalan la cabecera o cosas de Inicio: desde otra pestaña se vuelve a Inicio
   y se espera a que acabe la animación de entrada de la vista antes de medir dónde está cada cosa */
let ti=0;function tutShow(){const v=t("tut")[ti][3]||"status";if(!$("#v-"+v).classList.contains("on")){go(v);setTimeout(tutPlace,380);return}tutPlace()}
function tutPlace(){const steps=t("tut"),[sel,h,p]=steps[ti];
  const el=$(sel)||$("#nav");el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"))||1,pad=8,sp=$("#tutSpot");
  sp.style.cssText=`left:${r.left*z-pad}px;top:${r.top*z-pad}px;width:${r.width*z+pad*2}px;height:${r.height*z+pad*2}px`;
  const c=$("#tutCard");let x=r.left*z,y=r.bottom*z+18;if(y+190>innerHeight)y=r.top*z-200;x=Math.max(14,Math.min(innerWidth-344,x));c.style.left=x+"px";c.style.top=Math.max(14,y)+"px";
  $("#tutH").textContent=h;const pe=$("#tutP");pe.textContent=p;pe.style.animation="none";void pe.offsetWidth;pe.style.animation="";
  $("#tutN").textContent=`${ti+1}/${steps.length}`;$("#tutPrev").textContent=t("tut_prev");$("#tutPrev").style.visibility=ti?"visible":"hidden";
  $("#tutNext").textContent=ti===steps.length-1?t("tut_end"):t("tut_next");$("#tutSkip").textContent=t("tut_skip")}
function tutStart(){ti=0;drawer(false);connOpen(false);$("#tut").classList.add("on");tutShow()}
async function tutEnd(){$("#tut").classList.remove("on");go("status");await call("set_config",{tutorialDone:true})}

/* rueda del mouse fluida: el desplazamiento se acerca poco a poco al destino (sin saltos de una vez) */
function smoothScroll(el){if(!el)return;let target=el.scrollTop,raf=0,ext=false;
  const max=()=>el.scrollHeight-el.clientHeight;
  el.addEventListener("scroll",()=>{if(!raf)target=el.scrollTop});
  el.addEventListener("wheel",e=>{if(e.ctrlKey||e.shiftKey||e.altKey||document.documentElement.dataset.motion==="reduced")return;
    const inner=e.target.closest("pre,textarea,.hcard ul,.conn-list,select");if(inner&&inner!==el&&inner.scrollHeight>inner.clientHeight+1)return;
    if(max()<=0)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*el.clientHeight:e.deltaY;
    target=Math.max(0,Math.min(max(),(raf?target:el.scrollTop)+dy));if(!raf)raf=requestAnimationFrame(step)},{passive:false});
  function step(){const d=target-el.scrollTop;if(Math.abs(d)<.6){el.scrollTop=target;raf=0;return}el.scrollTop+=d*.2;raf=requestAnimationFrame(step)}}
function wire(){wireGames();
  $$("#nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));
  $$("[data-k]").forEach(e=>e.addEventListener(e.type==="checkbox"||e.tagName==="SELECT"?"change":"input",onEdit));
  $("#btnSettings").onclick=()=>drawer(true);$("#btnCloseDrawer").onclick=()=>drawer(false);$("#scrim").onclick=()=>drawer(false);
  $("#btnSupport").onclick=()=>openD("#dSupport");$("#supGo").onclick=()=>call("open_url",S.supportUrl);
  $$("[data-close]").forEach(b=>b.onclick=()=>b.closest(".dialog").classList.remove("on"));
  $$(".dialog").forEach(d=>d.addEventListener("mousedown",e=>{if(e.target===d)d.classList.remove("on")}));
  $("#btnRefresh").onclick=async()=>{await call("refresh");toast(t("refreshed"));setTimeout(poll,900)};
  $("#btnDiag").onclick=async()=>{$("#diagTxt").textContent="…";openD("#dDiag");$("#diagTxt").textContent=(await call("diagnostics"))||"—"};
  $("#diagCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#diagTxt").textContent);toast(t("copied"))}catch(e){}};
  $("#oLang").onclick=e=>e.target.dataset.v&&setUi({lang:e.target.dataset.v});
  $("#oScale").onclick=e=>e.target.dataset.v&&setUi({scale:e.target.dataset.v});
  $("#oTheme").onclick=e=>{const b=e.target.closest("[data-v]");b&&setUi({theme:b.dataset.v})};
  $("#oMotion").onclick=e=>e.target.dataset.v&&setUi({motion:e.target.dataset.v});
  $("#btnHelp").onclick=tutStart;$("#btnTut").onclick=tutStart;
  $("#tutNext").onclick=()=>{if(ti>=t("tut").length-1)tutEnd();else{ti++;tutShow()}};$("#tutPrev").onclick=()=>{ti=Math.max(0,ti-1);tutShow()};$("#tutSkip").onclick=tutEnd;
  $("#btnPortal").onclick=()=>call("open_url","https://discord.com/developers/applications");
  $("#btnRepo").onclick=()=>call("open_url",S.repoUrl);
  $("#btnFlGet").onclick=()=>call("open_url","https://followlog.willig.workers.dev");$("#btnFlRepo").onclick=()=>call("open_url","https://github.com/xaowikuku-dev/followlog");$("#btnData").onclick=()=>call("open_data_folder");
  $("#btnCheck").onclick=async()=>{const r=await call("check_update");if(!r||!r.ok){toast(t("upd_fail"));return}if(r.newer){showUpdate(r)}else showUpToDate();poll()};
  $("#ver").style.cursor="pointer";$("#ver").onclick=versionClick;$("#vbtn").onclick=versionClick;
  $("#btnReset").onclick=()=>confirmBox(t("reset_q"),async()=>{const r=await call("reset_config");if(r){S.config=r.config;applyUi();applyI18n();bindFields();renderSprites();if(window.FLAME)FLAME.apply();toast(t("done"))}});
  $("#live").onclick=e=>{e.stopPropagation();connOpen(!$("#conn").classList.contains("on"))};
  $("#conn").addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-layer]");if(b){const h=hiddenL();h[b.dataset.layer]=!h[b.dataset.layer];setHidden(h)}});
  $("#connReset").onclick=()=>{setHidden({claude:false,game:false,music:false});toast(t("done"))};
  document.addEventListener("click",()=>connOpen(false));
  addEventListener("resize",()=>{fitHeader();movePill(false)});
  addEventListener("keydown",e=>{if(e.key==="Escape"){drawer(false);connOpen(false);$$(".dialog.on").forEach(d=>d.classList.remove("on"))}});
}
function applyAll(){applyUi();applyI18n();renderSprites();renderPlats();bindFields();schedulePreview();loadStreak(true)}
window.FP={t:k=>t(k),call,esc,toast,openD,confirmBox,fmtDur,schedulePreview,applyAll,S:()=>S,sk:()=>SK,api:()=>api,lang:()=>lang};
async function boot(){if(booted)return;booted=true;api=window.pywebview&&window.pywebview.api;
  const s=api?await call("get_state"):null;
  if(s){S={...S,...s}}else{GH={enabled:true,online:true,minutes:2162,hours:36,people:10};S.config={...Object.fromEntries([["enabled",true],["showButton",true],["buttonLabel","Descargar Presence"],["buttonUrl","https://claude-presence.willig.workers.dev"],["musicPlatform",true],["musicInHover",true],["musicLine","♪ {title} - {artist}"],["showProject",true],["showModel",true],["showSmall",true],["hideWhenNothing",true],["detectCode",true],["detectWork",true],["detectDesktop",true],["detectWeb",true],["autostart",true],["startMinimized",true],["closeToTray",true],["checkUpdates",true],["onlineCounter",true],["activityType",0],["largeImage","https://claude-presence.willig.workers.dev/img/freepresence.png"],["nameCode","Claude Code"],["nameWork","Claude Work"],["nameDesktop","Claude Desktop"],["nameWeb","Claude Web"],["statusWorking","Trabajando"],["statusIdle","En espera"],["statusOpen","Abierto"],["smallHello","clawd_hello"],["smallSubagents","claude_work"],["smallWorking","claude_code"],["smallIdle","clawd_idle"],["smallOpen","claude_desktop"],["smallWeb","claude_web"],["updateSeconds",5],["livenessSeconds",3],["idleSeconds",45],["details","{app} · {model}"],["state","{status} · {project} {subagents}"],["ownName",""],["ownDetails","Pasando el rato"],["ownState",""],["largeText","FreePresence"],["showElapsed",true],["showMusic",true],["claudeEnabled",true],["freeMode",true],["freeGames",true],["musicWhileGaming",true],["gameActivityName","game"],["gameDetails",""],["gameState",""],["freeCovers",true],["steamConnected",false]]),ui:{lang:"es",theme:"gray",scale:"1",motion:"full"},tutorialDone:true};S.version=((document.querySelector('link[href*="?v="]')||{}).href||"").split("?v=")[1]||"1.0.0";const en0=location.hash.includes("en");S.runtime={code:"nothing",gameNow:{name:"Counter-Strike 2",icon:"",exe:"cs2.exe",custom:false},music:en0?{title:"Song",artist:"Artist",album:"Album",platform:"apple"}:{title:"Canción",artist:"Artista",album:"Álbum",platform:"apple"}}}
  $("#ver").textContent="v"+(S.version||"");$("#aboutV").textContent=S.version||"";
  applyUi();wire();wireMusic();applyI18n();renderSprites();renderPlats();bindFields();skInit();renderState();renderPreview();loadStreak(true);if(window.FLAME)FLAME.init();
  requestAnimationFrame(()=>{movePill(false);setTimeout(()=>{$("#pill").style.opacity=1},50)});
  setInterval(poll,2000);loadHours();setInterval(loadHours,30000);setInterval(()=>{if(!document.hidden&&$("#card").offsetParent)renderPreview()},30000);
  /* solo al minimizar (o ir a la bandeja) se pausan animaciones y refrescos; abierta sin foco sigue igual */
  document.addEventListener("visibilitychange",()=>{document.documentElement.classList.toggle("paused",document.hidden);if(!document.hidden){poll();loadHours();schedulePreview()}});
  smoothScroll($("main"));smoothScroll($(".drawer .body"));
  if(!S.config.tutorialDone)setTimeout(tutStart,700);
  if(!api&&location.hash){const h=location.hash.slice(1).split(",");   /* solo copia de desarrollo: capturas para el README */
    if(h.includes("demo")){DEMO=true;S.runtime={...S.runtime,code:"active",mood:"game",layersShown:["game","music"],layers:{game:"Minecraft",music:"LOVE DIVE - IVE"},gameNow:{name:"Minecraft",icon:mockArt("M",110),exe:"javaw.exe"}};S.config.showGameTotal=true;renderState();renderPreview()}
    if(h.includes("en"))setUi({lang:"en"});const v=h.find(x=>["custom","music","games","claude","adv"].includes(x));if(v)setTimeout(()=>go(v),100);
    if(h.includes("settings"))drawer(true);if(h.includes("support"))openD("#dSupport")}}
window.addEventListener("pywebviewready",boot);
window.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{if(!window.pywebview)boot()},400));
})();
