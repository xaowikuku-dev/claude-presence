/* la cabecera se compacta por pasos (hdr1…hdr5) hasta que cabe; se repite si cambia su contenido (contador, idioma, tamaño) */
function fitHeader(){const r=document.documentElement,h=$(".app>header"),L=[1,2,3,4,5];if(!h)return;const before=r.className;L.forEach(i=>r.classList.remove("hdr"+i));
  for(const i of L){if(h.scrollWidth<=h.clientWidth)break;r.classList.add("hdr"+i)}if(r.className!==before)movePill(false)}
let pillPos=null;function movePill(anim=true){const on=$("#nav button.on"),p=$("#pill");if(!on)return;
  p.style.left=on.offsetLeft+"px";p.style.width=on.offsetWidth+"px";if(anim){p.classList.remove("sq");void p.offsetWidth;p.classList.add("sq")}}
/* pestañas «dormidas»: 15 s después de salir de una pestaña (o de minimizar) se descarga lo que pesa (Letras) y se
   congelan sus animaciones; al volver se carga otra vez. Volver antes de 15 s no recarga nada. */
const SLEEP_MS=15000,sleepT={};
function sleepView(id){clearTimeout(sleepT[id]);sleepT[id]=setTimeout(()=>{const v=$("#v-"+id);if(!v||(v.classList.contains("on")&&!document.hidden))return;v.classList.add("dormida");if(id==="lyrics")lyUnload()},SLEEP_MS)}
function wakeView(id){clearTimeout(sleepT[id]);const v=$("#v-"+id);if(v)v.classList.remove("dormida")}
document.addEventListener("visibilitychange",()=>{const on=$(".view.on");if(!on)return;const id=on.id.slice(2);if(document.hidden)sleepView(id);else wakeView(id)});
function go(v){const prev=$(".view.on");if(prev&&prev.id!=="v-"+v)sleepView(prev.id.slice(2));wakeView(v);$$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));$$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));movePill();
  /* la misma Vista previa se ve en Inicio, en Personalizar (tu texto propio) y en Juegos (cómo se ve al jugar) */
  const pv=$(v==="custom"?"#pvCustom":v==="games"?"#pvGames":"#pvStatus"),card=$("#card");if(pv&&card.parentNode!==pv)pv.appendChild(card);
  if(v==="status"||v==="custom"||v==="games")schedulePreview();if(v==="games"){renderGameNow();loadGameStats(true)}if(v==="music")loadMusicStats(true);if(v==="status"){loadBadges();loadSocial()}if(v==="lyrics")lyStart();else lyStop();if(v==="status")loadStreak(true);if(v==="adv"&&window.ADV)ADV.show()}
async function setUi(patch){S.config.ui={...S.config.ui,...patch};applyUi();applyI18n();renderSprites();const r=await call("set_ui",patch);
  if(r&&r.config){S.config=r.config;bindFields()}schedulePreview()}
function openD(id){$(id).classList.add("on")}
function confirmBox(q,fn){$("#cfQ").textContent=q;openD("#dConfirm");$("#cfOk").onclick=()=>{$("#dConfirm").classList.remove("on");fn()}}
function drawer(on){$("#drawer").classList.toggle("on",on);$("#scrim").classList.toggle("on",on)}
