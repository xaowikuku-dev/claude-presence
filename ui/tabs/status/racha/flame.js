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
 {id:"galaxy",d:365,c:["#3b0a6b","#a855f7","#5eead4","#f0abfc","#ffffff","#c084fc","#f472b6"]}];
const EFFECTS=[{id:"sparks",d:0},{id:"halo",d:0},{id:"aura",d:21},{id:"embers",d:45},{id:"glow",d:100}];
/* Cada fondo sale el mismo día que la llama de su color (pareja llama + fondo). */
const BGS=[{id:"normal",d:0},{id:"embers",d:3},{id:"night",d:7},{id:"fireflies",d:14},{id:"nebula",d:30},{id:"petals",d:60},{id:"golddust",d:100},{id:"aurora",d:200},{id:"galaxy",d:365}];
const MILES=[7,30,100,365];
const OUT="M33 2c3 13 17 20 22 36 5 17-4 40-23 44C15 86 5 70 9 54c2-8 8-12 9-21 6 5 8 11 8 16 6-9 3-25 7-47z",
      INN="M33 38c2 8 12 13 14 24 2 11-6 19-15 19s-16-8-13-18c2-6 7-8 8-14 3 3 4 6 4 9 3-5 2-12 2-20z";
let built="",lastKey="";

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
  <linearGradient id="a${uid}" class="gg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3b0a6b"/><stop offset=".4" stop-color="#a855f7"/><stop offset=".7" stop-color="#f472b6"/><stop offset="1" stop-color="#5eead4"/></linearGradient>
  <clipPath id="c${uid}"><path d="${OUT}"/></clipPath></defs>
  <path d="${OUT}" fill="${fill}"/>${g&&!locked?`<g clip-path="url(#c${uid})" class="gstars">${[[20,20],[40,30],[30,55],[46,64],[22,70],[36,12],[50,46],[16,46]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i%3?1:1.5}" fill="#fff" style="animation-delay:${i*.35}s"/>`).join("")}</g>`:""}
  <path d="${INN}" fill="${inner}"/></svg>`}
/* Fondos: muchas partículas (más en la app entera) y ritmo vivo. Posiciones repartidas con la proporción áurea. */
const gx=i=>(i*61.803+7)%97,gy=i=>(i*38.197+11)%95;
const stars=(n,cls)=>Array.from({length:n},(_,i)=>`<b class="st${cls||""}" style="left:${gx(i)}%;top:${gy(i)}%;animation-delay:${-(i*.37)%3}s;animation-duration:${1.8+i%4*.5}s;${i%5===0?"width:3px;height:3px":""}"></b>`).join("");
function bgLayer(kind,n){if(kind==="normal")return"";const big=n>20,N=k=>big?k*2:Math.ceil(k/2);  /* toda la app ×2; miniaturas del menú, la mitad (CPU) */let h="";
  if(kind==="night")h=stars(N(16));
  /* Galaxia: salto a alta velocidad por el espacio. Estrellas que salen del centro y se estiran en rayos (morado, rosa, verde). */
  if(kind==="galaxy")h=stars(N(8))+'<u class="hs-glow"></u>'+Array.from({length:N(22)},(_,i)=>`<b class="wp" style="--a:${Math.round(i*137.5)%360}deg;animation-delay:${-(i*.11)%1.6}s;animation-duration:${.9+i%5*.22}s;--c:${["#fff","#c084fc","#f472b6","#5eead4"][i%4]}"></b>`).join("");
  if(kind==="fireflies")h=Array.from({length:N(10)},(_,i)=>`<b class="ff" style="left:${gx(i)}%;top:${gy(i)}%;animation-delay:${-i*.7}s;animation-duration:${4+i%5*.9}s"></b>`).join("");
  if(kind==="nebula")h=stars(N(12))+'<u class="neb"></u><u class="neb n2"></u>';
  if(kind==="petals")h=Array.from({length:N(10)},(_,i)=>`<b class="pt" style="left:${gx(i)}%;animation-delay:${-i*.45}s;animation-duration:${4.5+i%4*1}s"></b>`).join("");
  if(kind==="golddust")h='<u class="gd-glow"></u>'+Array.from({length:N(22)},(_,i)=>`<b class="gd${i%4?"":" big"}" style="left:${gx(i)}%;animation-delay:${-i*.17}s;animation-duration:${1.4+i%5*.35}s"></b>`).join("")+Array.from({length:N(6)},(_,i)=>`<b class="glint" style="left:${gx(i+40)}%;top:${gy(i+40)}%;animation-delay:${-i*.4}s"></b>`).join("");
  if(kind==="aurora")h='<u class="au"></u><u class="au a2"></u><u class="au a3"></u><u class="au a4"></u>'+Array.from({length:N(7)},(_,i)=>`<b class="cur" style="left:${gx(i)}%;animation-delay:${-i*.31}s;animation-duration:${1.2+i%3*.4}s"></b>`).join("")+stars(N(8));
  if(kind==="embers")h=Array.from({length:N(10)},(_,i)=>`<b class="eb" style="left:${gx(i)}%;animation-delay:${-i*.35}s;animation-duration:${2.8+i%4*.8}s"></b>`).join("");
  return`<div class="bgl bgl-${kind}">${h}</div>`}
/* Llama 365 (galaxia): rayos que salen disparados desde la llama, como el fondo de hiperespacio. */
function warpHTML(){return`<div class="gwarp">${Array.from({length:18},(_,i)=>`<b style="--a:${Math.round(i*137.5)%360}deg;animation-delay:${-(i*.09)%1.2}s;animation-duration:${.8+i%4*.18}s;--c:${["#fff","#c084fc","#f472b6","#5eead4"][i%4]}"></b>`).join("")}</div>`}
/* Llama 200 (cósmica): anillos de aurora que giran y chispas en órbita. Llama 100 (dorada): estallido de destellos de oro. */
function orbitHTML(){return`<div class="gorbit"><u></u><u class="o2"></u><u class="o3"></u>${Array.from({length:10},(_,i)=>`<b style="--a:${i*36}deg;animation-delay:${-i*.13}s;--c:${["#22d3ee","#818cf8","#2dd4bf","#e0f2fe"][i%4]}"></b>`).join("")}</div>`}
function burstHTML(){return`<div class="gburst">${Array.from({length:18},(_,i)=>`<b class="${i%3?"":"sx"}" style="--a:${-80+(i*47)%160}deg;animation-delay:${-(i*.083)%1.5}s;animation-duration:${.9+i%4*.2}s"></b>`).join("")}</div>`}
const SPECIAL={galaxy:warpHTML,cosmic:orbitHTML,gold:burstHTML};
function fxHTML(e){
  if(e==="sparks")return Array.from({length:9},(_,i)=>`<s style="left:${28+(i*17)%46}%;animation-delay:${-i*.37}s;animation-duration:${2.2+i%3*.6}s"></s>`).join("");
  if(e==="halo")return'<u class="halo"></u>';
  if(e==="aura")return'<u class="ring"></u><u class="ring r2"></u><u class="ring r3"></u>';
  if(e==="glow")return'<u class="glow"></u>';return""}
function embersHTML(){return Array.from({length:16},(_,i)=>`<b style="left:${(i*23+7)%96}%;animation-delay:${-i*.55}s;animation-duration:${4.5+i%5*1.1}s"></b>`).join("")}

/* ---------- aplicar al Inicio y a toda la app ---------- */
function setVars(el,col){const c=col.c;["--f0","--f1","--f2","--i0","--i1","--fg","--acc"].forEach((k,i)=>el.style.setProperty(k,c[i]))}
/* Fondo de toda la app: solo existe la capa elegida (antes se creaban las 8 a la vez, cientos de partículas
   ocultas ocupando memoria de la tarjeta gráfica, y la ventana se podía congelar). Al cambiar, la vieja se desvanece y se quita. */
function setAppBg(id){const box=$("#appBg");if(!box||built===id)return;built=id;
  box.querySelectorAll(".bgl").forEach(l=>{l.classList.remove("on");setTimeout(()=>l.parentNode&&l.parentNode.removeChild(l),1200)});
  if(!id)return;box.insertAdjacentHTML("beforeend",bgLayer(id,40).replace("bgl ","bgl app "));const l=box.lastElementChild;
  requestAnimationFrame(()=>requestAnimationFrame(()=>l.classList.add("on")))}
function apply(){const P_=P();if(!P_||!$("#streakCard"))return;const s=sel(),col=find(COLORS,s.color),card=$("#streakCard"),k=JSON.stringify(s)+days();
  setVars(card,col);card.dataset.flame=col.id;
  const fl=$("#skFlame");Object.keys(SPECIAL).forEach(k=>fl.classList.toggle(k,col.id===k));if(fl.dataset.sp!==col.id){fl.querySelectorAll(".gwarp,.gorbit,.gburst").forEach(x=>x.remove());if(SPECIAL[col.id])fl.insertAdjacentHTML("afterbegin",SPECIAL[col.id]());fl.dataset.sp=col.id}
  if(k!==lastKey){lastKey=k;
    $("#skFx").innerHTML=fxHTML(s.effect==="embers"?"":s.effect);$("#skFx").dataset.fx=s.effect;
    $("#skFxCard").innerHTML=s.effect==="embers"?embersHTML():"";
    $("#skBg").innerHTML=bgLayer(s.bg,40);$("#skBg").dataset.bg=s.bg}
  const on=s.all&&s.bg!=="normal";document.documentElement.dataset.bgall=on?"1":"";setAppBg(on?s.bg:"");
  card.classList.toggle("noown",on)}

/* ---------- menú ---------- */
const T=(k,o)=>{let x=P().t(k);if(o)for(const a in o)x=x.replace("{"+a+"}",o[a]);return x};
function nextUnlock(d){const ds=[...COLORS,...EFFECTS,...BGS].map(x=>x.d).filter(x=>x>d).sort((a,b)=>a-b);if(!ds.length)return null;const n=ds[0];
  const c=COLORS.find(x=>x.d===n),b=BGS.find(x=>x.d===n),e=EFFECTS.find(x=>x.d===n);
  const parts=[c&&T("fl_flame_of",{n:T("fl_c_"+c.id+"_f")}),b&&T("fl_bg_of",{n:T("fl_b_"+b.id)}),e&&T("fl_e_"+e.id)].filter(Boolean);
  return{n:parts.join(" + "),d:n,svg:c?()=>flameSVG(c,"nx",false):null}}
function menuHTML(){const s=sel(),d=days(),col=find(COLORS,s.color),best=(P().sk()||{}).best||d;
  const lock='<span class="lk">🔒</span>';
  const tiles=COLORS.map(c=>{const lk=c.d>d,on=c.id===s.color,pct=Math.min(100,Math.round(d/c.d*100));
    return`<button class="ft${on?" on":""}${lk?" lock":""}" data-kind="color" data-id="${c.id}">${lk?lock:""}<i class="fi">${flameSVG(c,"t"+c.id,false)}</i><b>${T("fl_c_"+c.id)}</b><small>${T("fl_day",{n:c.d})}</small>
      ${lk?`<div class="pb"><i style="width:${pct}%;background:${c.c[1]}"></i></div><small>${T("fl_prog",{a:d,b:c.d})}</small>`:`<small class="us${on?" ok":""}">${on?T("fl_inuse"):T("fl_use")}</small>`}</button>`}).join("");
  const fx=EFFECTS.map(e=>{const lk=e.d>d,on=e.id===s.effect;
    return`<button class="fr${on?" on":""}${lk?" lock":""}" data-kind="effect" data-id="${e.id}"><span class="fe fe-${e.id}"></span><div><b>${T("fl_e_"+e.id)}</b><small>${T("fl_e_"+e.id+"_d")}</small></div>
      <em>${lk?`🔒 ${T("fl_day",{n:e.d})}`:on?T("fl_inuse"):T("fl_use")}</em></button>`}).join("");
  const bgs=BGS.map(b=>{const lk=b.d>d,on=b.id===s.bg;
    return`<button class="fb${on?" on":""}${lk?" lock":""}" data-kind="bg" data-id="${b.id}"><div class="th">${bgLayer(b.id,0)}${lk?lock:""}</div><b>${T("fl_b_"+b.id)}</b>
      <small>${b.d?T("fl_day",{n:b.d}):T("fl_free")}${on?" · "+T("fl_inuse"):""}</small></button>`}).join("");
  const nx=nextUnlock(d),next=nx?`<div class="fnext"><small>${T("fl_next")}</small><div class="nrow"><i class="nic">${nx.svg?nx.svg():"✦"}</i><div class="nm"><b>${P().esc(nx.n)}</b><div class="pb"><i style="width:${Math.min(100,Math.round(d/nx.d*100))}%"></i></div></div><span>${T("fl_left",{n:nx.d-d})}</span></div></div>`:`<div class="fnext"><small>${T("fl_next")}</small><b>${T("fl_all")}</b></div>`;
  const mil=MILES.map(m=>`<div class="mi${d>=m?" on":""}"><i>${d>=m?"🏅":"🔒"}</i><small>${T("fl_m"+m)}</small></div>`).join("");
  const prevCard=`<div class="fprev" data-bg="${s.bg}" style="${col.c.map((v,i)=>["--f0","--f1","--f2","--i0","--i1","--fg","--acc"][i]+":"+v).join(";")}">${bgLayer(s.bg,40)}<div class="fpl fl-${s.effect}${SPECIAL[col.id]?" "+col.id:""}">${SPECIAL[col.id]?SPECIAL[col.id]():""}<div class="fx">${s.effect==="embers"?"":fxHTML(s.effect)}</div>${flameSVG(col,"pv")}</div>${s.effect==="embers"?`<div class="fxcard">${embersHTML()}</div>`:""}
    <h4>${T("fl_flame_of",{n:T("fl_c_"+col.id+"_f")})}</h4><small>${T("fl_e_"+s.effect)} · ${T("fl_b_"+s.bg)}</small></div>`;
  return`<div class="fhead"><div><h3>${T("fl_btn")}</h3><p>${T("fl_menu_d")} ${T("fl_best",{n:best})}</p></div><button class="ibtn" data-close aria-label="x">✕</button></div>
  <div class="fgrid"><div class="fleft">${prevCard}${next}<h5>${T("fl_hitos")}</h5><div class="mils">${mil}</div></div>
   <div class="fright"><h5>${T("fl_colors")}</h5><div class="ftiles">${tiles}</div>
    <div class="fbot"><div><h5>${T("fl_effects")}</h5><div class="fxl">${fx}</div></div>
     <div><h5>${T("fl_bgs")}</h5><div class="fbgs">${bgs}</div>
      <div class="row fall"><div class="l"><label>${T("fl_bgall")}</label><small>${T("fl_bgall_d")}</small></div><label class="switch"><input type="checkbox" id="flAll"${s.all?" checked":""}><i></i></label></div></div></div></div></div>`}
/* Solo se reconstruye si algo cambió: rehacerlo reinicia todas las animaciones y la GPU repinta todo (CPU). */
function render(){const b=$("#flBox");if(!b)return;const h=menuHTML();if(h===b._h&&b.firstChild)return;b._h=h;const top=b.scrollTop;b.innerHTML=h;b.scrollTop=top;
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
