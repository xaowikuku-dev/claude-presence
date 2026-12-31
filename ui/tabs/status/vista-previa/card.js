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
