/* tutorial */
/* todos los pasos señalan la cabecera o cosas de Inicio: desde otra pestaña se vuelve a Inicio
   y se espera a que acabe la animación de entrada de la vista antes de medir dónde está cada cosa */
/* «tut» = tutorial de bienvenida; «tut2» = recorrido corto de lo nuevo (sale una vez tras actualizar) */
const TOUR_V="2.0.12";let tutKey="tut";const TS=()=>t(tutKey);
let ti=0;
/* el menú de imágenes (Personalizar) se abre solo en el paso que lo muestra */
function tutMenu(on){const d=$("#dImgs");if(!d)return;if(on){if(!d.classList.contains("on"))imOpen()}else d.classList.remove("on")}
function tutShow(){const st=TS()[ti],v=st[3]||"status",menu=st[5]==="menu";if(tutKey==="tut2"&&!menu)tutMenu(false);
  if(!$("#v-"+v).classList.contains("on")){go(v);setTimeout(()=>{if(menu)tutMenu(true);setTimeout(tutPlace,menu?450:0)},380);return}
  if(menu){tutMenu(true);setTimeout(tutPlace,450);const k=ti;setTimeout(()=>{if(ti===k&&$("#tut").classList.contains("on"))tutPlace()},1600);return}tutPlace()}
const TUT_ANIM={ua:'<div class="ua" aria-hidden="true"><div class="ua-m"><div class="ua-h"><i></i><span class="ua-c"><b>0</b><b>1</b> / 3</span></div><div class="ua-g"><div class="ua-s"><svg class="ua-up" viewBox="0 0 24 24"><path d="M12 16V5M7 10l5-5 5 5M5 19h14"/></svg><div class="ua-p"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><path d="M0 0h200v200H0z" fill="#1f8a9c"/><path d="M36 200c0-44 26-62 64-62s64 18 64 62z" fill="#26262e"/><path d="M48 104 46 44l34 24q20-6 40 0l34-24-2 60c0 34-22 52-52 52s-52-18-52-52z" fill="#33333d"/><path d="M28 98a72 72 0 0 1 144 0" fill="none" stroke="#f4f4f5" stroke-width="10"/><rect x="18" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><rect x="158" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><ellipse cx="78" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="122" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="78" cy="104" rx="4" ry="11"/><ellipse cx="122" cy="104" rx="4" ry="11"/><path d="M94 122h12l-6 7z" fill="#ff9fb0"/></svg></div><u class="ua-b"></u></div><div class="ua-e"></div><div class="ua-e"></div></div></div><svg class="ua-ar" viewBox="0 0 24 24"><path d="M5 12h13M13 7l5 5-5 5"/></svg><div class="ua-d"><small>DISCORD</small><div class="ua-r"><div class="ua-big"><img src="img/sin_actividad.png" alt=""><span class="ua-pic"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><path d="M0 0h200v200H0z" fill="#1f8a9c"/><path d="M36 200c0-44 26-62 64-62s64 18 64 62z" fill="#26262e"/><path d="M48 104 46 44l34 24q20-6 40 0l34-24-2 60c0 34-22 52-52 52s-52-18-52-52z" fill="#33333d"/><path d="M28 98a72 72 0 0 1 144 0" fill="none" stroke="#f4f4f5" stroke-width="10"/><rect x="18" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><rect x="158" y="88" width="24" height="42" rx="11" fill="#ff5f7e"/><ellipse cx="78" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="122" cy="104" rx="12" ry="13" fill="#ffe27a"/><ellipse cx="78" cy="104" rx="4" ry="11"/><ellipse cx="122" cy="104" rx="4" ry="11"/><path d="M94 122h12l-6 7z" fill="#ff9fb0"/></svg></span></div><div class="ua-t"><i></i><i></i><i></i></div></div></div><svg class="ua-k" viewBox="0 0 12 18"><path d="M1 1v13l3.2-3 2 5 2.2-1-2-4.7H11z" fill="#fff" stroke="#000" stroke-width="1"/></svg></div>'};
function tutPlace(){const steps=TS(),[sel,h,p,,an]=steps[ti];$("#tutAnim").innerHTML=TUT_ANIM[an]||"";$("#tutH").textContent=h;$("#tutP").textContent=p;
  const el=$(sel)||$("#nav");el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"))||1,pad=8,sp=$("#tutSpot");
  sp.style.cssText=`left:${r.left*z-pad}px;top:${r.top*z-pad}px;width:${r.width*z+pad*2}px;height:${r.height*z+pad*2}px`;
  const c=$("#tutCard");let x=r.left*z,y=r.bottom*z+18;const ch=$("#tutCard").offsetHeight||190;if(y+ch>innerHeight)y=r.top*z-ch-10;x=Math.max(14,Math.min(innerWidth-344,x));c.style.left=x+"px";c.style.top=Math.max(14,Math.min(y,innerHeight-ch-14))+"px";
  $("#tutH").textContent=h;const pe=$("#tutP");pe.textContent=p;pe.style.animation="none";void pe.offsetWidth;pe.style.animation="";
  $("#tutN").textContent=`${ti+1}/${steps.length}`;$("#tutPrev").textContent=t("tut_prev");$("#tutPrev").style.visibility=ti?"visible":"hidden";
  const two=tutKey==="tut2",last=ti===steps.length-1;
  $("#tutNext").textContent=last?t(two?"tut2_ok":"tut_end"):t("tut_next");$("#tutSkip").textContent=t(two?"tut2_skip":"tut_skip");$("#tutSkip").style.display=two&&last?"none":""}
function tourStart(){tutKey="tut2";tutStart()}
function tutStart(){ti=0;drawer(false);connOpen(false);$("#tut").classList.add("on");tutShow()}
async function tutEnd(keep){$("#tut").classList.remove("on");const two=tutKey==="tut2";if(two&&!keep)tutMenu(false);if(!(two&&keep))go("status");tutKey="tut";await call("set_config",{tutorialDone:true,tourSeen:TOUR_V});S.config.tourSeen=TOUR_V;S.config.tutorialDone=true}

/* el recorrido de lo nuevo sale una sola vez tras actualizar (marca tourSeen), cuando la ventana está a la vista y no hay Novedades, bienvenida ni otro diálogo encima */
function tourAuto(){let calm=0,n=0;const iv=setInterval(()=>{if(++n>600||(S.config&&S.config.tourSeen===TOUR_V)){clearInterval(iv);return}
  const busy=!S.config||!S.config.tutorialDone||document.visibilityState!=="visible"||$("#tut").classList.contains("on")||$(".dialog.on")||$(".news:not([hidden])");
  calm=busy?0:calm+1;if(calm>=2){clearInterval(iv);tourStart()}},2000)}
