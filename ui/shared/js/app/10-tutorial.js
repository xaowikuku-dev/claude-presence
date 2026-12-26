/* tutorial */
/* todos los pasos señalan la cabecera o cosas de Inicio: desde otra pestaña se vuelve a Inicio
   y se espera a que acabe la animación de entrada de la vista antes de medir dónde está cada cosa */
/* «tut» = tutorial de bienvenida; «tut2» = recorrido corto de lo nuevo (sale una vez tras actualizar) */
const TOUR_V="2.0.2";let tutKey="tut";const TS=()=>t(tutKey);
let ti=0;function tutShow(){const v=TS()[ti][3]||"status";if(!$("#v-"+v).classList.contains("on")){go(v);setTimeout(tutPlace,380);return}tutPlace()}
function tutPlace(){const steps=TS(),[sel,h,p]=steps[ti];
  const el=$(sel)||$("#nav");el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"))||1,pad=8,sp=$("#tutSpot");
  sp.style.cssText=`left:${r.left*z-pad}px;top:${r.top*z-pad}px;width:${r.width*z+pad*2}px;height:${r.height*z+pad*2}px`;
  const c=$("#tutCard");let x=r.left*z,y=r.bottom*z+18;if(y+190>innerHeight)y=r.top*z-200;x=Math.max(14,Math.min(innerWidth-344,x));c.style.left=x+"px";c.style.top=Math.max(14,y)+"px";
  $("#tutH").textContent=h;const pe=$("#tutP");pe.textContent=p;pe.style.animation="none";void pe.offsetWidth;pe.style.animation="";
  $("#tutN").textContent=`${ti+1}/${steps.length}`;$("#tutPrev").textContent=t("tut_prev");$("#tutPrev").style.visibility=ti?"visible":"hidden";
  $("#tutNext").textContent=ti===steps.length-1?t("tut_end"):t("tut_next");$("#tutSkip").textContent=t("tut_skip")}
function tourStart(){tutKey="tut2";tutStart()}
function tutStart(){ti=0;drawer(false);connOpen(false);$("#tut").classList.add("on");tutShow()}
async function tutEnd(){$("#tut").classList.remove("on");go("status");tutKey="tut";await call("set_config",{tutorialDone:true,tourSeen:TOUR_V});S.config.tourSeen=TOUR_V;S.config.tutorialDone=true}
