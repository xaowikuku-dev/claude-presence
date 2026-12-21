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
