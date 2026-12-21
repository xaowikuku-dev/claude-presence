/* Avanzado (v1.7.0): estadísticas de uso, Compartir resumen, privacidad, rendimiento y datos. Todo local. */
(()=>{
const P=()=>window.FP,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=(k,o)=>{let x=P().t(k);if(o)for(const a in o)x=x.replace("{"+a+"}",o[a]);return x};
const RANGES=["today","week","month","year","total"];
let U=null,PRIV=null,rangeBusy=0;
const loc=()=>P().lang()==="en"?"en-US":"es-PE";
const dur=s=>P().fmtDur(s);
const short=s=>s<=0?"0":s<3600?Math.round(s/60)+"m":(Math.round(s/360)/10)+"h";
const dayOf=k=>new Date(k+"T12:00:00");
function label(p,rng,i,n){const d=p.key.length>7?dayOf(p.key):new Date(p.key+"-15T12:00:00");
  if(rng==="today"||rng==="week")return(P().t("sk_days_l")||[])[(d.getDay()+6)%7]||"";
  if(rng==="month")return(i%5===4||i===n-1)?String(d.getDate()):"";
  return d.toLocaleDateString(loc(),{month:"short"}).replace(".","").slice(0,rng==="year"?1:3).toUpperCase()}
function pointName(p,rng){const d=p.key.length>7?dayOf(p.key):new Date(p.key+"-15T12:00:00");
  if(p.key.length>7)return rng==="week"||rng==="today"?d.toLocaleDateString(loc(),{weekday:"short"}).replace(".",""):d.toLocaleDateString(loc(),{day:"numeric",month:"short"}).replace(".","");
  return d.toLocaleDateString(loc(),{month:"short",year:"numeric"}).replace(".","")}
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);

