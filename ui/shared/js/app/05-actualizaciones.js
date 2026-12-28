/* actualizaciones (como FollowLog): aviso con novedades, descarga con progreso e instalación silenciosa */
let UPD=null,UPD_CHECKED=false;
/* una nota que empieza con «⚠» es un aviso: sale en rojo y arriba */
const noteLi=n=>/^\s*⚠/.test(n)?`<li class="warn">${esc(n)}</li>`:`<li>${esc(n)}</li>`;
const notesOf=v=>{const l=lang==="en"&&v.notesEn&&v.notesEn.length?v.notesEn:v.notes;return l&&l.length?l:[t("upd_generic")]};
function updBox(html,cls){const b=$("#updBox");b.className="box"+(cls?" "+cls:"");b.innerHTML=html;openD("#dUpd");return b}
function setVersionLabel(){const b=$("#vbtn");if(!b)return;$("#vbtnT").textContent=t("ver_lbl")+" "+(S.version||"—");$("#vbtnDot").hidden=!UPD;
  b.title=UPD?t("ver_tip_new")+" · v"+UPD.latest:t("ver_tip");requestAnimationFrame(()=>document.documentElement.style.setProperty("--helpx",(b.offsetLeft+b.offsetWidth+10)+"px"))}
async function versionClick(){if(!api){showUpToDate();return}
  /* siempre sale primero la carga «Verificando…» (mínimo ~1 s para que se vea) y al terminar, la ventana con lo nuevo */
  updBox(`<div class="upd-spin"></div><h3>${t("upd_checking")}</h3><p>${t("upd_cur_v")} ${esc(S.version||"")}</p>`,"upd-load");
  const t0=Date.now(),r=await call("check_update");await new Promise(f=>setTimeout(f,Math.max(0,1000-(Date.now()-t0))));
  if(!r||!r.ok){$("#dUpd").classList.remove("on");toast(t("upd_fail"));return}
  UPD_CHECKED=true;if(r.newer){UPD=r;setVersionLabel();showUpdate(r)}else{UPD=null;setVersionLabel();showUpToDate()}}
function showUpdate(info){UPD=info;setVersionLabel();
  const b=updBox(`<h3>${t("upd_title")} · v${esc(info.latest)}</h3><p>${t("version")} ${esc(S.version||"")} → ${esc(info.latest)}${info.sizeMB?" · "+info.sizeMB+" MB":""}</p>
    <ul class="notes">${notesOf(info).map(noteLi).join("")}</ul>
    <div class="btns"><button class="btn" id="uGo">${t("upd_now")}</button><button class="btn ghost" id="uLater">${t("upd_later")}</button></div>`);
  b.querySelector("#uLater").onclick=()=>{clearInterval(b._cd);$("#dUpd").classList.remove("on")};
  /* «Actualizar ahora» espera 5 s (cuenta atrás) para que dé tiempo a leer las novedades */
  {const go=b.querySelector("#uGo");let n=5;go.disabled=true;go.textContent=t("upd_now")+" ("+n+")";clearInterval(b._cd);
   b._cd=setInterval(()=>{n--;if(n>0)go.textContent=t("upd_now")+" ("+n+")";else{clearInterval(b._cd);go.disabled=false;go.textContent=t("upd_now")}},1000)}
  b.querySelector("#uGo").onclick=async()=>{
    if(info.canInstall===false){call("open_url",info.url);toast(t("upd_dev"));return}
    const d=updBox(`<h3>v${esc(info.latest)}</h3><p>${t("upd_dl")}</p><div class="bar"><i></i></div><div class="mb">0 ${t("upd_of")} ${info.sizeMB||"?"} MB</div>`);
    const bar=d.querySelector(".bar i"),mb=d.querySelector(".mb"),f=x=>(x/1e6).toFixed(1);
    window.onUpdateEvent=(k,p)=>{
      if(k==="progress"&&p.total){bar.style.width=(p.got/p.total*100).toFixed(1)+"%";mb.textContent=`${f(p.got)} ${t("upd_of")} ${f(p.total)} MB`}
      if(k==="installing")updBox(`<h3>${t("upd_inst")}</h3><p>${t("upd_inst_d")}</p>`);
      if(k==="error"){$("#dUpd").classList.remove("on");toast(p.error)}};
    const r=await call("start_update");if(!r||!r.ok){$("#dUpd").classList.remove("on");toast((r&&r.error)||t("upd_fail"))}}}
window.onAutoUpdate=()=>updBox(`<h3>${t("upd_inst")}</h3><p>${t("upd_inst_d")}</p>`);
async function showUpToDate(){
  const b=updBox(`<h3>${t("upd_ok")}</h3><p>${t("upd_uptodate_d")} (${esc(S.version||"")}).</p><h5>${t("upd_hist")}</h5><div class="vhist"><p>${t("upd_loading")}</p></div><div class="btns"><button class="btn" data-x>${t("close")}</button></div>`,"hist");
  b.querySelector("[data-x]").onclick=()=>$("#dUpd").classList.remove("on");
  const box0=b.querySelector(".vhist");box0.addEventListener("wheel",e=>{const ul=e.target.closest("ul");if(ul&&ul.scrollHeight>ul.clientHeight+1)return;if(box0.scrollWidth<=box0.clientWidth+1)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();box0.scrollBy({left:e.deltaY>0?240:-240,behavior:"smooth"})}},{passive:false});
  const r=api?await call("get_release_history"):window.__mockHist,list=(r&&r.releases)||[],box=b.querySelector(".vhist");
  if(!list.length){box.innerHTML=`<p>${t("upd_nohist")}</p>`;return}
  const fecha=iso=>{const d=new Date(iso);return isNaN(d)?"":d.toLocaleDateString(LOC(),{day:"numeric",month:"short",year:"numeric"})};
  box.classList.toggle("multi",list.length>1);box.innerHTML=list.map(v=>`<div class="hcard${v.version===S.version?" cur":""}"><div class="hv">v${esc(v.version)}${v.version===S.version?" · "+t("upd_cur"):""}</div><div class="hd">${esc(fecha(v.date))}</div><ul>${notesOf(v).map(noteLi).join("")}</ul></div>`).join("")}
