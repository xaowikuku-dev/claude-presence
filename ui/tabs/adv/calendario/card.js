/* ---------- calendario de actividad: horas con presencia de los últimos 12 meses ---------- */
function renderCal(){const g=$("#calGrid");if(!g)return;const cal=(U&&U.calendar)||mockCal(),today=new Date();today.setHours(12,0,0,0);
  const start=new Date(today);start.setDate(start.getDate()-(52*7+((today.getDay()+6)%7)));  // lunes de hace 52 semanas
  const vals=Object.values(cal).filter(v=>v>0).sort((a,b)=>a-b),q=f=>vals.length?vals[Math.min(vals.length-1,Math.floor(vals.length*f))]:1;
  const lv=s=>!s?0:s<=q(.25)?1:s<=q(.5)?2:s<=q(.75)?3:4,out=[];
  for(let i=0;i<53*7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=d.toISOString().slice(0,10),fut=d>today,s=cal[k]||0;
    out.push(`<i class="${fut?"fut":"l"+lv(s)}${k===today.toISOString().slice(0,10)?" today":""}" title="${fut?"":d.toLocaleDateString(loc(),{day:"numeric",month:"short",year:"numeric"})+" · "+(s?dur(s):"—")}"></i>`)}
  g.innerHTML=out.join("");g.parentElement.scrollLeft=g.parentElement.scrollWidth}
function mockCal(){const o={},n=new Date();for(let i=0;i<300;i++){const d=new Date(n);d.setDate(d.getDate()-i);const r=(i*2654435761>>>0)%100;if(r>35)o[d.toISOString().slice(0,10)]=600+r*140}return o}
