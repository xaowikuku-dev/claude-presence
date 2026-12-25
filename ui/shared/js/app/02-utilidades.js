const MOOD_IMG={hello:"clawd_feliz",subagents:"clawd_estrellas",working:"clawd_programacion",idle:"clawd_durmiendo",open:"clawd_vebien",web:"clawd_conlentes"};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LOC=()=>lang==="en"?"en-US":"es-PE";
const call=async(n,...a)=>{try{return api?await api[n](...a):null}catch(e){return null}};
function toast(m,ms){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),ms||1800)}
const httpsUrl=u=>/^(https:\/\/|data:image\/)/.test(u||"");
const gIcon=(url,name)=>httpsUrl(url)||/^data:image\//.test(url||"")?`<img src="${esc(url)}" alt="" onerror="this.remove()">`:esc((name||"?").trim().charAt(0).toUpperCase());
/* solo copia de desarrollo (capturas): imágenes de ejemplo dibujadas en SVG */
const mockArt=(ch,h)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,58%)"/><stop offset="1" stop-color="hsl(${(h+50)%360},65%,34%)"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><text x="32" y="43" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="700" font-size="32" fill="#fff" fill-opacity=".92">${ch}</text></svg>`);
function fmtDur(sec){sec=Math.floor(sec||0);if(sec<60)return t("g_less_min");const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?`${h} ${t("g_h")}${m?" "+m+" "+t("g_m"):""}`:`${m} ${t("g_m")}`}
function fmtAgo(ts){const d=Date.now()/1000-ts;if(d<90)return t("g_just_now");if(d<3600)return t("g_ago_min").replace("{n}",Math.round(d/60));if(d<86400)return t("g_ago_h").replace("{n}",Math.round(d/3600));return t("g_ago_d").replace("{n}",Math.round(d/86400))}
