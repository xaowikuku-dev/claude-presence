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
