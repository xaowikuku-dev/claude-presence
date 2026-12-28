/* Tema de Año Nuevo: del 28 de diciembre al 2 de enero (hora local), se puede apagar (píldora o ⚙). Sin animaciones. */
let NY_DEMO=false;
const nySeason=d=>(d.getMonth()===11&&d.getDate()>=28)||(d.getMonth()===0&&d.getDate()<=2);
function nyTick(){if(document.hidden)return;const now=new Date(),season=NY_DEMO||nySeason(now),on=season&&S.config.newYearTheme!==false,r=document.documentElement;
  if(r.classList.contains("ny")!==on){r.classList.toggle("ny",on);fitHeader();movePill(false)}
  $("#nyRow").hidden=!season;$("#nyPill").hidden=!on;
  const year=now.getMonth()===0&&!NY_DEMO?now.getFullYear():now.getFullYear()+1,left=new Date(year,0,1)-now,ver=$("#ver");
  const sub=on?" · "+t("ny_sub").replace("{y}",year):"";if(ver.dataset.ny!==sub){ver.dataset.ny=sub;fitHeader()}
  let box=$("#nyCount");if(!on){if(box)box.remove();return}
  if(!box){box=document.createElement("div");box.id="nyCount";box.className="ny-count";$("#v-status .grid").prepend(box)}
  const s=Math.max(0,Math.floor(left/1000)),cells=[[Math.floor(s/86400),"ny_d"],[Math.floor(s%86400/3600),"ny_h"],[Math.floor(s%3600/60),"ny_m"],[s%60,"ny_s"]];
  const html=left<=0?`<b class="ny-t">${t("ny_happy").replace("{y}",year)}</b>`:`<div class="ny-h"><small>${t("ny_count")}</small><b class="ny-y">${year}</b></div><div class="ny-cells">${cells.map(c=>`<div><b>${String(c[0]).padStart(2,"0")}</b><small>${t(c[1])}</small></div>`).join("")}</div><small class="ny-note">${t("ny_note")}</small>`;
  if(box._h!==html){box._h=html;box.innerHTML=html}}
function nyWire(){$("#nyOff").onclick=async()=>{S.config.newYearTheme=false;bindFields();nyTick();const r=await call("set_config",{newYearTheme:false});if(r)S.config=r.config}}
