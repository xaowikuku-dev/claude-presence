/* tutorial */
/* todos los pasos señalan la cabecera o cosas de Inicio: desde otra pestaña se vuelve a Inicio
   y se espera a que acabe la animación de entrada de la vista antes de medir dónde está cada cosa */
/* «tut» = tutorial de bienvenida; «tut2» = recorrido corto de lo nuevo (sale una vez tras actualizar) */
const TOUR_V="2.0.12";let tutKey="tut";const TS=()=>t(tutKey);
let ti=0;function tutShow(){const v=TS()[ti][3]||"status";if(!$("#v-"+v).classList.contains("on")){go(v);setTimeout(tutPlace,380);return}tutPlace()}
const TUT_ANIM={
 up:'<div class="ta ta-up"><i></i><i></i><i></i><i class="new"></i></div>',
 crop:'<div class="ta ta-crop"><b></b><span></span><em>512 × 512</em></div>',
 pv:'<div class="ta ta-pv"><div class="img"><i></i><i></i><i></i></div><div class="tx"><u></u><u></u></div><b>✓</b></div>'};
function tutPlace(){const steps=TS(),[sel,h,p,,an]=steps[ti];$("#tutAnim").innerHTML=TUT_ANIM[an]||"";$("#tutH").textContent=h;$("#tutP").textContent=p;
  const el=$(sel)||$("#nav");el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"))||1,pad=8,sp=$("#tutSpot");
  sp.style.cssText=`left:${r.left*z-pad}px;top:${r.top*z-pad}px;width:${r.width*z+pad*2}px;height:${r.height*z+pad*2}px`;
  const c=$("#tutCard");let x=r.left*z,y=r.bottom*z+18;const ch=$("#tutCard").offsetHeight||190;if(y+ch>innerHeight)y=r.top*z-ch-10;x=Math.max(14,Math.min(innerWidth-344,x));c.style.left=x+"px";c.style.top=Math.max(14,y)+"px";
  $("#tutH").textContent=h;const pe=$("#tutP");pe.textContent=p;pe.style.animation="none";void pe.offsetWidth;pe.style.animation="";
  $("#tutN").textContent=`${ti+1}/${steps.length}`;$("#tutPrev").textContent=t("tut_prev");$("#tutPrev").style.visibility=ti?"visible":"hidden";
  $("#tutNext").textContent=ti===steps.length-1?t("tut_end"):t("tut_next");$("#tutSkip").textContent=t("tut_skip")}
function tourStart(){tutKey="tut2";tutStart()}
function tutStart(){ti=0;drawer(false);connOpen(false);$("#tut").classList.add("on");tutShow()}
async function tutEnd(){$("#tut").classList.remove("on");go("status");tutKey="tut";await call("set_config",{tutorialDone:true,tourSeen:TOUR_V});S.config.tourSeen=TOUR_V;S.config.tutorialDone=true}
