/* «Tu llama»: menú de la tarjeta de Racha (colores, efectos, fondos, hitos) y fondo en toda la app. Se desbloquea con la racha. */
(()=>{
const P=()=>window.FP,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* [base, medio, punta, interior 1, interior 2, brillo, acento del número] */
const COLORS=[
 {id:"classic",d:1,c:["#ff5a1f","#ff9a2e","#ffd23f","#ffb02e","#fff2a8","#ff7a1a","#ffae42"]},
 {id:"amber",d:3,c:["#e08a00","#ffb92e","#ffe48a","#ffd35c","#fff6cc","#ffb400","#ffc24d"]},
 {id:"blue",d:7,c:["#1d4ed8","#3b8bff","#a5d4ff","#7fc1ff","#e8f5ff","#3b82f6","#6aa9ff"]},
 {id:"green",d:14,c:["#15803d","#34d27b","#c2f5d3","#86efac","#f1fff6","#22c55e","#5fe08f"]},
 {id:"purple",d:30,c:["#6d28d9","#a45cff","#dcc0ff","#cfa8ff","#ffffff","#8b5cf6","#c39bff"]},
 {id:"pink",d:60,c:["#d6125f","#ff5fa2","#ffc6df","#ff9ec8","#fff2f8","#ff3d8b","#ff7eb6"]},
 {id:"gold",d:100,c:["#a8740a","#ffc933","#fff3a3","#ffe066","#fffbe3","#ffc800","#ffd54a"]},
 {id:"cosmic",d:200,c:["#1e3a8a","#7c3aed","#22d3ee","#a5b4fc","#ecfeff","#6366f1","#8fa2ff"]},
 {id:"galaxy",d:365,c:["#3b1d8f","#9d4edd","#4cc9f0","#c8b6ff","#ffffff","#a855f7","#c58bff"]}];
const EFFECTS=[{id:"sparks",d:0},{id:"halo",d:0},{id:"aura",d:21},{id:"embers",d:45},{id:"glow",d:100}];
const BGS=[{id:"normal",d:0},{id:"embers",d:7},{id:"night",d:30},{id:"fireflies",d:90},{id:"galaxy",d:365}];
const MILES=[7,30,100,365];
const OUT="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z",
      INN="M33 38c2 8 12 13 14 24 2 11-6 19-15 19s-16-8-13-18c2-6 7-8 8-14 3 3 4 6 4 9 3-5 2-12 2-20z";
const STARS=[[8,14],[22,60],[35,25],[48,80],[60,18],[74,52],[88,28],[16,86],[92,76],[54,45],[30,8],[68,90],[4,48],[82,10],[42,62],[96,50],[12,30],[58,70],[25,40],[76,72]];
let built=false,lastKey="";

function days(){const P_=P();if(!P_)return 0;if(!P_.api()&&location.hash.includes("flame")){const m=location.hash.match(/flame(\d+)/);return m?+m[1]:35}
  const s=P_.sk()||{};return Math.max(+s.current||0,+s.best||0)}
const find=(list,id)=>list.find(x=>x.id===id)||list[0];
function sel(){const c=P().S().config,d=days(),ok=(list,id,def)=>{const x=find(list,id);return x.d<=d?x.id:def};
  return{color:ok(COLORS,c.flameColor,"classic"),effect:ok(EFFECTS,c.flameEffect,"sparks"),bg:ok(BGS,c.cardBg,"normal"),all:!!c.bgAll}}

/* ---------- dibujos ---------- */
function flameSVG(col,uid,locked){const c=col.c,g=col.id==="galaxy";
  const fill=locked?"#3a3a42":g?`url(#a${uid})`:`url(#o${uid})`,inner=locked?"#4a4a54":`url(#i${uid})`;
  return`<svg viewBox="0 0 64 84" aria-hidden="true"><defs><linearGradient id="o${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
  <linearGradient id="i${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[4]}"/></linearGradient>
  <linearGradient id="a${uid}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2a0f6b"/><stop offset=".4" stop-color="#7c3aed"/><stop offset=".7" stop-color="#ec4899"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>
  <clipPath id="c${uid}"><path d="${OUT}"/></clipPath></defs>
  <path d="${OUT}" fill="${fill}"/>${g&&!locked?`<g clip-path="url(#c${uid})" class="gstars">${[[20,20],[40,30],[30,55],[46,64],[22,70],[36,12],[50,46],[16,46]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i%3?1:1.5}" fill="#fff" style="animation-delay:${i*.35}s"/>`).join("")}</g>`:""}
  <path d="${INN}" fill="${inner}"/></svg>`}
function bgLayer(kind,n){if(kind==="normal")return"";const big=n>20;let h="";
  if(kind==="night"||kind==="galaxy")h=STARS.slice(0,big?20:9).map((p,i)=>`<b class="st" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${(i*.43)%4}s;${i%4===0?"width:3px;height:3px":""}"></b>`).join("");
  if(kind==="fireflies")h=Array.from({length:big?14:6},(_,i)=>`<b class="ff" style="left:${(i*37+11)%92}%;top:${(i*53+17)%86}%;animation-delay:${-i*1.3}s;animation-duration:${7+i%5*1.6}s"></b>`).join("");
  if(kind==="embers")h=Array.from({length:big?12:5},(_,i)=>`<b class="eb" style="left:${(i*29+9)%94}%;animation-delay:${-i*.9}s;animation-duration:${5+i%4*1.5}s"></b>`).join("");
  return`<div class="bgl bgl-${kind}">${h}</div>`}
function fxHTML(e){
  if(e==="sparks")return Array.from({length:9},(_,i)=>`<s style="left:${28+(i*17)%46}%;animation-delay:${-i*.37}s;animation-duration:${2.2+i%3*.6}s"></s>`).join("");
  if(e==="halo")return'<u class="halo"></u>';
  if(e==="aura")return'<u class="ring"></u><u class="ring r2"></u><u class="ring r3"></u>';
  if(e==="glow")return'<u class="glow"></u>';return""}
function embersHTML(){return Array.from({length:16},(_,i)=>`<b style="left:${(i*23+7)%96}%;animation-delay:${-i*.55}s;animation-duration:${4.5+i%5*1.1}s"></b>`).join("")}

/* ---------- aplicar al Inicio y a toda la app ---------- */
function setVars(el,col){const c=col.c;["--f0","--f1","--f2","--i0","--i1","--fg","--acc"].forEach((k,i)=>el.style.setProperty(k,c[i]))}
function ensureAppBg(){if(built)return;const box=$("#appBg");if(!box)return;built=true;box.innerHTML=BGS.filter(b=>b.id!=="normal").map(b=>bgLayer(b.id,40).replace("bgl ","bgl app "))}
function apply(){const P_=P();if(!P_||!$("#streakCard"))return;const s=sel(),col=find(COLORS,s.color),card=$("#streakCard"),k=JSON.stringify(s)+days();
  setVars(card,col);card.dataset.flame=col.id;
  const fl=$("#skFlame");fl.classList.toggle("galaxy",col.id==="galaxy");
  if(k!==lastKey){lastKey=k;
    $("#skFx").innerHTML=fxHTML(s.effect==="embers"?"":s.effect);$("#skFx").dataset.fx=s.effect;
    $("#skFxCard").innerHTML=s.effect==="embers"?embersHTML():"";
    $("#skBg").innerHTML=bgLayer(s.bg,40);$("#skBg").dataset.bg=s.bg}
  ensureAppBg();const on=s.all&&s.bg!=="normal";document.documentElement.dataset.bgall=on?"1":"";
  $$("#appBg .bgl").forEach(l=>l.classList.toggle("on",on&&l.classList.contains("bgl-"+s.bg)));
  card.classList.toggle("noown",on)}

/* ---------- menú ---------- */
const T=(k,o)=>{let x=P().t(k);if(o)for(const a in o)x=x.replace("{"+a+"}",o[a]);return x};
function nextUnlock(d){const all=[...COLORS.map(c=>({n:T("fl_flame_of",{n:T("fl_c_"+c.id+"_f")}),d:c.d,svg:()=>flameSVG(c,"nx",true)})),
  ...EFFECTS.map(e=>({n:T("fl_e_"+e.id),d:e.d,svg:null})),...BGS.map(b=>({n:T("fl_b_"+b.id),d:b.d,svg:null}))].filter(x=>x.d>d).sort((a,b)=>a.d-b.d);return all[0]}
function menuHTML(){const s=sel(),d=days(),col=find(COLORS,s.color),best=(P().sk()||{}).best||d;
  const lock='<span class="lk">🔒</span>';
  const tiles=COLORS.map(c=>{const lk=c.d>d,on=c.id===s.color,pct=Math.min(100,Math.round(d/c.d*100));
    return`<button class="ft${on?" on":""}${lk?" lock":""}" data-kind="color" data-id="${c.id}">${lk?lock:""}<i class="fi">${flameSVG(c,"t"+c.id,lk)}</i><b>${T("fl_c_"+c.id)}</b><small>${T("fl_day",{n:c.d})}</small>
      ${lk?`<div class="pb"><i style="width:${pct}%;background:${c.c[1]}"></i></div><small>${T("fl_prog",{a:d,b:c.d})}</small>`:`<small class="us${on?" ok":""}">${on?T("fl_inuse"):T("fl_use")}</small>`}</button>`}).join("");
  const fx=EFFECTS.map(e=>{const lk=e.d>d,on=e.id===s.effect;
    return`<button class="fr${on?" on":""}${lk?" lock":""}" data-kind="effect" data-id="${e.id}"><span class="fe fe-${e.id}"></span><div><b>${T("fl_e_"+e.id)}</b><small>${T("fl_e_"+e.id+"_d")}</small></div>
      <em>${lk?`🔒 ${T("fl_day",{n:e.d})}`:on?T("fl_inuse"):T("fl_use")}</em></button>`}).join("");
  const bgs=BGS.map(b=>{const lk=b.d>d,on=b.id===s.bg;
    return`<button class="fb${on?" on":""}${lk?" lock":""}" data-kind="bg" data-id="${b.id}"><div class="th">${bgLayer(b.id,0)}${lk?lock:""}</div><b>${T("fl_b_"+b.id)}</b>
      <small>${b.d?T("fl_day",{n:b.d}):T("fl_free")}${on?" · "+T("fl_inuse"):""}</small></button>`}).join("");
  const nx=nextUnlock(d),next=nx?`<div class="fnext"><small>${T("fl_next")}</small><div class="nrow"><i class="nic">${nx.svg?nx.svg():"✦"}</i><div class="nm"><b>${P().esc(nx.n)}</b><div class="pb"><i style="width:${Math.min(100,Math.round(d/nx.d*100))}%"></i></div></div><span>${T("fl_left",{n:nx.d-d})}</span></div></div>`:`<div class="fnext"><small>${T("fl_next")}</small><b>${T("fl_all")}</b></div>`;
  const mil=MILES.map(m=>`<div class="mi${d>=m?" on":""}"><i>${d>=m?"🏅":"🔒"}</i><small>${T("fl_m"+m)}</small></div>`).join("");
  const prevCard=`<div class="fprev" data-bg="${s.bg}" style="${col.c.map((v,i)=>["--f0","--f1","--f2","--i0","--i1","--fg","--acc"][i]+":"+v).join(";")}">${bgLayer(s.bg,40)}<div class="fpl fl-${s.effect}"><div class="fx">${s.effect==="embers"?"":fxHTML(s.effect)}</div>${flameSVG(col,"pv")}</div>${s.effect==="embers"?`<div class="fxcard">${embersHTML()}</div>`:""}
    <h4>${T("fl_flame_of",{n:T("fl_c_"+col.id+"_f")})}</h4><small>${T("fl_e_"+s.effect)} · ${T("fl_b_"+s.bg)}</small></div>`;
  return`<div class="fhead"><div><h3>${T("fl_btn")}</h3><p>${T("fl_menu_d")} ${T("fl_best",{n:best})}</p></div><button class="ibtn" data-close aria-label="x">✕</button></div>
  <div class="fgrid"><div class="fleft">${prevCard}${next}<h5>${T("fl_hitos")}</h5><div class="mils">${mil}</div></div>
   <div class="fright"><h5>${T("fl_colors")}</h5><div class="ftiles">${tiles}</div>
    <div class="fbot"><div><h5>${T("fl_effects")}</h5><div class="fxl">${fx}</div></div>
     <div><h5>${T("fl_bgs")}</h5><div class="fbgs">${bgs}</div>
      <div class="row fall"><div class="l"><label>${T("fl_bgall")}</label><small>${T("fl_bgall_d")}</small></div><label class="switch"><input type="checkbox" id="flAll"${s.all?" checked":""}><i></i></label></div></div></div></div></div>`}
function render(){const b=$("#flBox");if(!b)return;const top=b.scrollTop;b.innerHTML=menuHTML();b.scrollTop=top;
  const x=b.querySelector("[data-close]");if(x)x.onclick=()=>$("#dFlame").classList.remove("on");
  b.querySelector("#flAll").onchange=async e=>{await save({bgAll:e.target.checked})}}
async function save(patch){const P_=P();Object.assign(P_.S().config,patch);apply();render();const r=await P_.call("set_config",patch);if(r)P_.S().config=r.config;apply();render()}
function pick(kind,id){const d=days(),list=kind==="color"?COLORS:kind==="effect"?EFFECTS:BGS,it=find(list,id);
  if(it.d>d){P().toast(T("fl_locked",{n:it.d}));return}
  save({[kind==="color"?"flameColor":kind==="effect"?"flameEffect":"cardBg"]:id})}
function open(){render();P().openD("#dFlame")}
function init(){const b=$("#skMenu");if(b)b.onclick=open;
  const box=$("#flBox");if(box)box.addEventListener("click",e=>{const t=e.target.closest("[data-kind]");if(t)pick(t.dataset.kind,t.dataset.id)});
  apply()}
window.FLAME={init,apply,open,render:()=>{apply();if($("#dFlame").classList.contains("on"))render()},days};
})();
