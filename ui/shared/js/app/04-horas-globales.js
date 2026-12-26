/* Minutos Totales Globales (contador online en Cloudflare) */
let GH=null;
function ghShort(m){m=Math.round(m);if(m>=1e6)return(m/1e6).toFixed(1).replace(/\.0$/,"")+"M";if(m>=1000)return(m/1000).toFixed(1).replace(/\.0$/,"")+"k";return String(m)}
function renderHours(){const box=$("#ghours"),n=$("#ghN");if(!box)return;
  if(!GH||!GH.enabled){box.classList.add("off");n.textContent=GH&&GH.enabled===false?t("gh_off"):"—";return}
  if(!GH.online){box.classList.add("off");n.textContent=t("gh_wait");return}
  box.classList.remove("off");const m=Number(GH.minutes||0),txt=String(Math.round(m));
  if(n.textContent!==txt){n.textContent=txt;n.classList.remove("bump");void n.offsetWidth;n.classList.add("bump");fitHeader()}
  {const mine=Number((S.config||{}).myMinutes||0),el=$("#ghMine");if(el){if(mine>0&&m>0){const p=Math.min(100,mine/m*100);el.textContent=t("gh_mine").replace("{n}",mine.toLocaleString(LOC())).replace("{p}",(p<10?p.toFixed(1):Math.round(p)).toString());el.hidden=false}else el.hidden=true}}
  box.title=Number(m).toLocaleString(LOC())+" min · "+t("gh_tip")+(GH.people?` (${Number(GH.people).toLocaleString(LOC())} ${t("gh_people")})`:"")+($("#ghMine")&&!$("#ghMine").hidden?" · "+$("#ghMine").textContent:"")}
async function loadHours(){if(document.hidden)return;const r=await call("get_global_hours");if(r){GH=r;renderHours();fitHeader()}}
