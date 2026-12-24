/* Consejos abajo al centro: con la ventana abierta, de vez en cuando uno sobre algo que conviene probar.
   El primero a los 2 min, luego uno cada 8 min; no se repiten (config.tipsSeen) y se apagan en Ajustes (config.tips). */
const TIPS=[
  ["own_app",()=>{go("adv");return $("#cid")&&$("#cid").closest(".card")}],
  ["move",null],
  ["bgall",()=>{go("status");return $("#streakCard")}],
  ["lyrics_dc",()=>{go("lyrics");const e=$('[data-k="lyricsDiscord"]');return e&&e.closest(".card")}],
  ["share",()=>{go("adv");const e=$("#btnShare");return e&&e.closest(".card")}],
  ["eyes",()=>{connOpen(true);return null}],
  ["steam",()=>{go("games");const e=$("#gSteam");return e&&e.closest(".card")}],
  ["own_text",()=>{go("custom");return null}],
  ["theme",()=>{drawer(true);return null}],
];
const TIP_FIRST=120000,TIP_EVERY=480000,TIP_SHOW=30000;
let tipNext=0,tipHide=null,tipCur=null,tipBar=null;
function tipsTick(){const c=S.config||{};if(!api||c.tips===false||!c.tutorialDone||document.hidden)return;
  if(!tipNext){tipNext=Date.now()+TIP_FIRST;return}if(Date.now()<tipNext||!$("#tip").hidden)return;
  if($(".dialog.on")||$("#tut.on")||$("#drawer.on")){tipNext=Date.now()+30000;return}
  const seen=c.tipsSeen||[],tip=TIPS.find(x=>!seen.includes(x[0]));if(!tip)return;
  tipNext=Date.now()+TIP_EVERY;tipShow(tip);S.config.tipsSeen=[...seen,tip[0]];call("set_config",{tipsSeen:S.config.tipsSeen})}
/* entra desde abajo de la app, la barra de abajo se va gastando y al acabar sale hacia abajo */
function tipShow(tip){tipCur=tip;const el=$("#tip");$("#tipX").textContent=t("tip_"+tip[0]);$("#tipGo").hidden=!tip[1];
  clearTimeout(tipHide);el.classList.remove("out");el.hidden=false;
  if(tipBar)tipBar.cancel();tipBar=$("#tipBar").animate([{transform:"scaleX(1)"},{transform:"scaleX(0)"}],{duration:TIP_SHOW,easing:"linear",fill:"forwards"});
  tipBar.onfinish=tipClose}
function tipClose(){clearTimeout(tipHide);const el=$("#tip");if(el.hidden||el.classList.contains("out"))return;if(tipBar)tipBar.pause();
  el.classList.add("out");tipHide=setTimeout(()=>{el.hidden=true;el.classList.remove("out")},420)}
function wireTips(){$("#tipClose").onclick=tipClose;
  /* con el ratón encima la barra se detiene; al quitarlo sigue gastándose */
  $("#tip").addEventListener("mouseenter",()=>{if(tipBar&&!$("#tip").classList.contains("out"))tipBar.pause()});
  $("#tip").addEventListener("mouseleave",()=>{if(tipBar&&!$("#tip").classList.contains("out"))tipBar.play()});
  $("#tipGo").onclick=()=>{const f=tipCur&&tipCur[1];tipClose();if(!f)return;const el=f();
    if(el)setTimeout(()=>{el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("tip-hl");setTimeout(()=>el.classList.remove("tip-hl"),2200)},250)};
  setInterval(tipsTick,10000)}
