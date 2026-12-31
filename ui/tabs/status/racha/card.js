/* racha estilo Duolingo (Inicio): un día cuenta tras un tiempo mínimo con presencia */
let SK=null,skAt=0;
const FLAME_MINI='<svg viewBox="0 0 64 84" aria-hidden="true"><path d="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z"/></svg>';
/* escudo de la racha: uno por semana, vuelve cada lunes */
const SHIELD=(on,id)=>`<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="sh${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${on?"#a9dcff":"#4a4a52"}"/><stop offset="1" stop-color="${on?"#2f7df0":"#33333a"}"/></linearGradient></defs><path d="M24 2l20 7v17c0 13-8 23-20 28C12 49 4 39 4 26V9z" fill="url(#sh${id})" stroke="${on?"#e3f3ff":"#5b5b64"}" stroke-width="2.5" stroke-linejoin="round"/><path transform="translate(12.5 13) scale(.36)" d="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z" fill="${on?"#fff":"#6e6e78"}"/></svg>`;
/* nombre del día: 0 = lunes */
const dayName=i=>new Date(Date.UTC(2027,0,4+i)).toLocaleDateString(LOC(),{weekday:"long",timeZone:"UTC"});
function renderStreak(){const c=$("#streakCard");if(!c)return;const s=SK||{current:0,best:0,week:[],minSeconds:900,todaySeconds:0,todayDone:false};
  const n=s.current,unit=(n===1?t("sk_day"):t("sk_days").replace("{n}",n)).replace(String(n),"").trim();
  $("#skN").textContent=n;$("#skD").textContent=unit;$("#skB").textContent=s.best>0?(s.best===1?t("sk_best1"):t("sk_best").replace("{n}",s.best)):"";
  $("#skFlame").className="flame "+(s.todayDone?"lit":n>0?"dim":"off");
  const L=t("sk_days_l");$("#skWeek").innerHTML=(s.week||[]).map(d=>`<div class="sk-d${d.on?" on":d.saved?" ice":d.lost?" lost":""}${d.today?" today":""}${d.future?" fut":""}"><i>${FLAME_MINI}</i><small>${L[d.day]||""}</small></div>`).join("");
  const left=Math.max(1,Math.ceil((s.minSeconds-s.todaySeconds)/60)),min=Math.round(s.minSeconds/60);
  const ice=(s.week||[]).find(d=>d.saved),lost=(s.week||[]).some(d=>d.lost),sh=$("#skSh");sh.className="sk-sh"+(ice?"":" on");
  sh.innerHTML=`${SHIELD(!ice,"Card")}<div><b>${esc(ice?t("sh_used").replace("{d}",dayName(ice.day)):t("sh_ready"))}</b><small>${t(ice?"sh_used_d":"sh_ready_d")}</small></div>`;
  $("#skNote").textContent=s.todayDone?t(ice&&lost?"sh_lost":ice&&n>0?"sh_done":"sk_done"):n>0?t("sk_left").replace("{m}",left):t("sk_start").replace("{m}",min);
  if(window.FLAME)FLAME.render()}
async function loadStreak(force){if(!force&&Date.now()-skAt<10000)return;skAt=Date.now();
  let r=api?await call("get_streak"):null;
  if(!api){const wd=(new Date().getDay()+6)%7;r={current:Math.max(wd+1,location.hash.includes("demo")?12:0),best:12,todayDone:true,todaySeconds:2400,minSeconds:900,week:[0,1,2,3,4,5,6].map(i=>({day:i,on:i<=wd,today:i===wd,future:i>wd}))};
    /* capturas: #ice = ayer salvado; #lost = salvado y luego perdido */
    const w=r.week,h=location.hash;if(wd>0&&h.includes("ice")){w[wd-1].on=false;w[wd-1].saved=true}if(wd>1&&h.includes("lost")){w[wd-2].on=w[wd-1].on=false;w[wd-2].saved=w[wd-1].lost=true;r.current=1}}
  if(r){SK=r;renderStreak()}}
