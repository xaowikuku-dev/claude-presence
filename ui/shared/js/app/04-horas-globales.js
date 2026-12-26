/* Minutos Totales Globales (contador online en Cloudflare) */
let GH=null;
function ghShortUnused(m){m=Math.round(m);if(m>=1e6)return(m/1e6).toFixed(1).replace(/\.0$/,"")+"M";if(m>=1000)return(m/1000).toFixed(1).replace(/\.0$/,"")+"k";return String(m)}
function renderHours(){const box=$("#ghours"),n=$("#ghN");if(!box)return;
  if(!GH||!GH.enabled){box.classList.add("off");n.textContent=GH&&GH.enabled===false?t("gh_off"):"—";return}
  if(!GH.online){box.classList.add("off");n.textContent=t("gh_wait");return}
  box.classList.remove("off");const m=Number(GH.minutes||0),txt=String(Math.round(m));
  if(n.textContent!==txt){n.textContent=txt;n.classList.remove("bump");void n.offsetWidth;n.classList.add("bump");fitHeader()}
  {const mine=Number((S.config||{}).myMinutes||0),f=x=>Number(x).toLocaleString(LOC()),p=m>0?Math.min(100,mine/m*100):0;
   $("#ghPopYou").textContent=f(mine)+" min";$("#ghPopPct").textContent=(p<10?p.toFixed(1):String(Math.round(p)))+" %";$("#ghPopTot").textContent=f(m)+" min";$("#ghPopPpl").textContent=GH.people?f(GH.people):"—"}}
async function loadHours(){if(document.hidden)return;const r=await call("get_global_hours");if(r){GH=r;if(r.myMinutes!==undefined&&S.config)S.config.myMinutes=r.myMinutes;renderHours();fitHeader()}}
