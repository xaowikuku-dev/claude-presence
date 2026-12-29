/* Mover cuadros (ver ui/MAPA.md). Mantener presionado ~600 ms un cuadro → modo edición:
   arrastrar para reordenar (ratón y táctil), ojo para ocultar, «Listo» y «Restablecer orden».
   Se guarda por pestaña en config.ui.layout = {pestaña: {c:[[claves col 1],[claves col 2]], h:[claves ocultas]}}
   (por set_ui; en modo mock/navegador, en localStorage). Va DESPUÉS del IIFE de app.js y usa window.FP. */
(()=>{
const HOLD=600,MOVE_TOL=8,LS="fp_layout";
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 5.1A9.7 9.7 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=(k,v)=>{let s=window.FP?FP.t(k):k;if(v)for(const x in v)s=s.replace("{"+x+"}",v[x]);return s};
let editing=false,orig={},byKey={},bar,drag=null,hold=null,ready=false,suppress=0;
/* Orden de fábrica desde la 2.0.10. Quien ya movió cuadros de una pestaña conserva el suyo. */
const DEF={status:[[3],[5,2,0,4]],adv:[[2,0,1,9,10,11,13],[4,3,6,7,8,12]]};
const tabOf=el=>(el.closest(".view")||{id:""}).id.replace(/^v-/,"");
const keyOf=el=>el.dataset.mvk;
const cardsIn=stack=>[...stack.children].filter(c=>c.classList&&c.classList.contains("mv"));

function init(){
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,"");orig[tab]={c:[],h:[]};let n=0;
    [...v.querySelectorAll(".stack")].forEach((st,ci)=>{const col=[];
      [...st.children].forEach(c=>{if(!c.classList.contains("card")||c.id==="card")return;
        if(tab==="status"&&n===1)n++;/* hueco del antiguo cuadro «Presencia en Discord»: así no se desordena lo guardado */
        if(tab==="adv"&&n===5)n++;/* hueco del antiguo calendario */
        c.classList.add("mv");c.dataset.mvk=tab+":"+(n++);byKey[c.dataset.mvk]=c;col.push(c.dataset.mvk);
        const b=document.createElement("button");b.type="button";b.className="mv-eye";b.innerHTML=EYE;
        b.addEventListener("click",e=>{e.stopPropagation();setHidden(c,true)});
        b.addEventListener("pointerdown",e=>e.stopPropagation());c.appendChild(b)});
      orig[tab].c[ci]=col});
    if(DEF[tab]){const st=[...v.querySelectorAll(".stack")],used=new Set();
      const def=DEF[tab].map(col=>col.map(i=>tab+":"+i).filter(k=>byKey[k]&&used.add(k)));
      orig[tab].c.forEach((col,ci)=>col.forEach(k=>{if(!used.has(k))def[ci].push(k)}));
      def.forEach((col,ci)=>col.forEach(k=>st[ci].appendChild(byKey[k])));orig[tab].c=def}
    const note=document.createElement("button");note.type="button";note.className="mv-note";note.hidden=true;
    note.addEventListener("click",()=>setEdit(true));v.appendChild(note)});
  bar=document.createElement("div");bar.className="mv-bar";
  bar.innerHTML='<div class="mv-row"><span class="mv-hint" data-t="mv_hint"></span><button type="button" class="btn ghost sm" id="mvReset" data-t="mv_reset"></button><button type="button" class="btn sm" id="mvDone" data-t="mv_done"></button></div><div class="mv-hid" id="mvHid" hidden></div>';
  document.body.appendChild(bar);
  $("#mvDone").onclick=()=>setEdit(false);$("#mvReset").onclick=reset;
  document.addEventListener("pointerdown",onDown,true);
  document.addEventListener("click",e=>{if(suppress>Date.now()&&e.target.closest&&e.target.closest(".card.mv")&&!e.target.closest(".mv-eye")){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener("contextmenu",e=>{if(editing||hold)e.preventDefault()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&editing&&!drag)setEdit(false)});
  const nav=$("#nav");if(nav)nav.addEventListener("click",()=>setTimeout(refresh,30));
  const lang=$("#oLang");if(lang)lang.addEventListener("click",()=>setTimeout(refresh,60));
}

/* ---------- guardado / aplicación ---------- */
function read(){const u=(window.FP&&FP.S().config.ui)||{};let l=u.layout;
  if(!l&&!FP.api()){try{l=JSON.parse(localStorage.getItem(LS)||"null")}catch(e){}}
  return l&&typeof l==="object"?l:{}}
function snapshot(){const out={};
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab];if(!o)return;
    const c=[...v.querySelectorAll(".stack")].map(st=>cardsIn(st).map(keyOf)),h=Object.keys(byKey).filter(k=>k.startsWith(tab+":")&&byKey[k].hidden);
    if(JSON.stringify(c)!==JSON.stringify(o.c)||h.length)out[tab]={c,h}});
  return out}
function save(){const layout=snapshot();
  if(window.FP){FP.S().config.ui={...FP.S().config.ui,layout};
    if(FP.api())FP.call("set_ui",{layout});else{try{localStorage.setItem(LS,JSON.stringify(layout))}catch(e){}}}
  refresh()}
function applyLayout(){const l=read();
  $$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab],e=l[tab];if(!o)return;
    const stacks=[...v.querySelectorAll(".stack")],seen=new Set();
    if(e&&Array.isArray(e.c))e.c.forEach((col,ci)=>{const st=stacks[ci];if(!st||!Array.isArray(col))return;
      col.forEach(k=>{const el=byKey[k];if(el&&k.startsWith(tab+":")&&!seen.has(k)){seen.add(k);st.appendChild(el)}})});
    /* cuadros que no aparecen en lo guardado (p. ej. una versión nueva): vuelven a su columna original, al final */
    if(e&&Array.isArray(e.c))o.c.forEach((col,ci)=>col.forEach(k=>{if(!seen.has(k)&&stacks[ci])stacks[ci].appendChild(byKey[k])}));
    const hs=new Set(e&&Array.isArray(e.h)?e.h:[]);Object.keys(byKey).filter(k=>k.startsWith(tab+":")).forEach(k=>{byKey[k].hidden=hs.has(k)})});
  refresh()}
function setHidden(c,h){c.hidden=h;save()}
function reset(){$$(".view").forEach(v=>{const tab=v.id.replace(/^v-/,""),o=orig[tab],stacks=[...v.querySelectorAll(".stack")];
    if(o&&tab===activeTab())o.c.forEach((col,ci)=>col.forEach(k=>stacks[ci].appendChild(byKey[k])))});
  save();FP.toast(T("mv_reset_ok"))}
const activeTab=()=>{const v=$(".view.on");return v?v.id.replace(/^v-/,""):""};

/* ---------- barra / lista de ocultos ---------- */
function titleOf(c){const h=c.querySelector("h3,label,h4,b");return (h&&h.textContent.trim())||T("mv_card")+" "+(keyOf(c).split(":")[1]*1+1)}
function refresh(){if(!ready)return;
  const tab=activeTab(),hid=Object.keys(byKey).filter(k=>k.startsWith(tab+":")&&byKey[k].hidden);
  const box=$("#mvHid");box.hidden=!hid.length;box.innerHTML="";
  if(hid.length){const b=document.createElement("b");b.textContent=T("mv_hidden");box.appendChild(b);
    hid.forEach(k=>{const c=byKey[k],ch=document.createElement("button");ch.type="button";ch.className="mv-chip";ch.title=T("mv_show");
      ch.innerHTML=EYE_OFF;const s=document.createElement("span");s.textContent=titleOf(c);ch.appendChild(s);
      ch.onclick=()=>setHidden(c,false);box.appendChild(ch)})}
  $$(".mv-note").forEach(n=>{const tb=tabOf(n)||n.parentNode.id.replace(/^v-/,""),cnt=Object.keys(byKey).filter(k=>k.startsWith(tb+":")&&byKey[k].hidden).length;
    n.hidden=!cnt;n.textContent=T("mv_note",{n:cnt})});
  $$(".mv-eye").forEach(e=>e.title=T("mv_hide"));
  bar.querySelectorAll("[data-t]").forEach(e=>e.textContent=T(e.dataset.t))}
function setEdit(on){editing=on;document.documentElement.classList.toggle("mv-edit",on);if(on)refresh();else cancelDrag()}

/* ---------- mantener presionado ---------- */
function interactive(el){return !!el.closest("input,select,textarea,button,a,label,summary,canvas,[contenteditable],[role=button],.switch,.opt,.btn,.mv-eye")}
function onDown(e){
  if(!ready||e.button>0||drag)return;
  const c=e.target.closest&&e.target.closest(".card.mv");if(!c||c.hidden)return;
  if(editing){if(e.target.closest(".mv-eye"))return;startDrag(e,c);return}
  if(interactive(e.target)||document.documentElement.classList.contains("paused"))return;
  const sel=window.getSelection();if(sel&&!sel.isCollapsed&&sel.toString().trim())return;
  endHold();
  const ring=document.createElementNS("http://www.w3.org/2000/svg","svg");ring.setAttribute("class","mv-ring");
  const r=c.getBoundingClientRect(),rc=document.createElementNS("http://www.w3.org/2000/svg","rect");
  rc.setAttribute("x",1.25);rc.setAttribute("y",1.25);rc.setAttribute("width",Math.max(0,c.clientWidth-2.5));rc.setAttribute("height",Math.max(0,c.clientHeight-2.5));
  const br=parseFloat(getComputedStyle(c).borderTopLeftRadius)||16;rc.setAttribute("rx",Math.max(0,br-2.25));rc.setAttribute("pathLength","1");ring.appendChild(rc);c.appendChild(ring);
  hold={c,ring,x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
      const s=window.getSelection();if(s&&!s.isCollapsed&&s.toString().trim()){endHold();return}
      endHold();suppress=Date.now()+500;if(s)s.removeAllRanges();setEdit(true)},HOLD)};
  document.addEventListener("pointermove",holdMove,true);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,endHold,true));
  document.addEventListener("scroll",endHold,true)}
function holdMove(e){if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>MOVE_TOL)endHold()}
function endHold(){if(!hold)return;clearTimeout(hold.timer);hold.ring.remove();hold=null;
  document.removeEventListener("pointermove",holdMove,true);["pointerup","pointercancel"].forEach(n=>document.removeEventListener(n,endHold,true));
  document.removeEventListener("scroll",endHold,true)}

/* ---------- arrastrar ---------- */
function startDrag(e,c){
  const r=c.getBoundingClientRect();
  drag={c,x0:e.clientX,y0:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,r,active:false,id:e.pointerId,px:e.clientX,py:e.clientY,raf:0};
  document.addEventListener("pointermove",dragMove,true);["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,dragEnd,true))}
function dragMove(e){if(!drag)return;drag.px=e.clientX;drag.py=e.clientY;
  if(!drag.active){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<4)return;
    drag.active=true;const c=drag.c,r=drag.r,ph=document.createElement("div");ph.className="mv-ph";ph.style.height=r.height+"px";
    c.parentNode.insertBefore(ph,c.nextSibling);drag.ph=ph;
    Object.assign(c.style,{width:r.width+"px",left:r.left+"px",top:r.top+"px"});c.classList.add("mv-drag");
    drag.raf=requestAnimationFrame(tick)}
  place()}
function place(){const d=drag;if(!d||!d.active)return;
  d.c.style.left=(d.px-d.ox)+"px";d.c.style.top=(d.py-d.oy)+"px";
  const v=$(".view.on");if(!v)return;
  let best=null,bd=1e9;v.querySelectorAll(".stack").forEach(st=>{const r=st.getBoundingClientRect();
    const dx=d.px<r.left?r.left-d.px:d.px>r.right?d.px-r.right:0,dy=d.py<r.top?r.top-d.py:d.py>r.bottom?d.py-r.bottom:0,dist=dx*1e3+dy;
    if(dist<bd){bd=dist;best=st}});
  if(!best)return;
  let before=null;for(const c of cardsIn(best)){if(c===d.c||c.hidden)continue;const r=c.getBoundingClientRect();if(d.py<r.top+r.height/2){before=c;break}}
  if(before){if(d.ph.nextSibling!==before||d.ph.parentNode!==best)best.insertBefore(d.ph,before)}
  else if(best.lastElementChild!==d.ph)best.appendChild(d.ph)}
function tick(){const d=drag;if(!d||!d.active)return;const m=$("main");
  if(m){const r=m.getBoundingClientRect();let s=0;if(d.py<r.top+60)s=-12;else if(d.py>r.bottom-60)s=12;if(s){m.scrollTop+=s;place()}}
  d.raf=requestAnimationFrame(tick)}
function dragEnd(){const d=drag;if(!d)return;cancelAnimationFrame(d.raf);
  document.removeEventListener("pointermove",dragMove,true);["pointerup","pointercancel"].forEach(n=>document.removeEventListener(n,dragEnd,true));
  drag=null;
  if(d.active){d.ph.parentNode.insertBefore(d.c,d.ph);d.ph.remove();d.c.classList.remove("mv-drag");
    ["width","left","top"].forEach(p=>d.c.style[p]="");suppress=Date.now()+300;save()}}
function cancelDrag(){if(drag)dragEnd();endHold()}

function start(){init();
  const wait=setInterval(()=>{const v=$("#ver");if(v&&v.textContent&&window.FP){clearInterval(wait);ready=true;applyLayout()}},150);setTimeout(()=>clearInterval(wait),15000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
