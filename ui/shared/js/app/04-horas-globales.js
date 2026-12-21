/* Minutos Totales Globales (contador online en Cloudflare) */
let GH=null;
function renderHours(){const box=$("#ghours"),n=$("#ghN");if(!box)return;
  if(!GH||!GH.enabled){box.classList.add("off");n.textContent=GH&&GH.enabled===false?t("gh_off"):"—";return}
  if(!GH.online){box.classList.add("off");n.textContent=t("gh_wait");return}
  box.classList.remove("off");const m=Number(GH.minutes||0),txt=String(Math.round(m));
  if(n.textContent!==txt){n.textContent=txt;n.classList.remove("bump");void n.offsetWidth;n.classList.add("bump");fitHeader()}
  box.title=t("gh_tip")+(GH.people?` (${Number(GH.people).toLocaleString(LOC())} ${t("gh_people")})`:"")}
async function loadHours(){if(document.hidden)return;const r=await call("get_global_hours");if(r){GH=r;renderHours();fitHeader()}}
