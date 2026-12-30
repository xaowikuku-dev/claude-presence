/* Tus insignias: resumen en Inicio y menú con todos los avances. Definiciones en badges-data.js */
let BDG=null,bdSel="streak";
const MOCK_BDG={nums:{minutes:5964,days:41,best:11,podium:5,champ:0,hours:212,topGame:64,games:2,songs:1340,artists:44,night:false,duo:true,first:1,founder:1,ny2027:0,pcs:0,ambassador:0},show:["streak","minutes"],
  earned:{"streak:1":1,"streak:2":1,"streak:3":1,"minutes:1":1,"days:1":1,"days:2":1,"podium:1":1,"podium:2":1,"gamer:1":1,"gamer:2":1,"gamer:3":1,"loyal:1":1,"loyal:2":1,"music:1":1,"music:2":1,"artists:1":1,"duo:1":1,"first:1":1,"founder:1":1},
  games:[{name:"Minecraft",hours:264,icon:""},{name:"ROBLOX",hours:71,icon:""},{name:"Counter-Strike 2",hours:6,icon:""}],
  artists:[{name:"IVE",hours:64,icon:""},{name:"aespa",hours:118,icon:""}]};
const bdLang=()=>lang==="en"?"en":"es";
const bdLevel=id=>{let n=0;for(const k in BDG.earned){const[i,l]=k.split(":");if(i===id)n=Math.max(n,+l)}return n};
const flameColorFor=d=>["classic","amber","blue","green","purple","pink","gold","cosmic","galaxy"][Math.max(0,[1,3,7,14,30,60,100,200,365].filter(x=>x<=d).length-1)];
const bdIcon=(b,l,size)=>b.id==="streak"?(window.FLAME?FLAME.svg(flameColorFor(b.steps[Math.max(0,l-1)]),"bd"+l+(size||"")):""):medal(b,Math.max(1,l),size||44);
const bdDate=ts=>ts>1e6?new Date(ts*1000).toLocaleDateString(LOC(),{day:"numeric",month:"short"}):"";
const bdColor=(b,l)=>b.id==="streak"?"var(--accent)":(b.color||METALS[Math.min(4,l)])[0];
/* cuánto lleva y cuánto falta para el siguiente nivel */
function bdProg(b){const l=bdLevel(b.id),next=b.steps[l],n=Number(BDG.nums[b.key]||0);return{l,next,n,left:next?Math.max(1,next-n):0,pct:next?Math.min(100,n/next*100):100}}
const bdLeft=(b,p)=>b.steps.length===1?t(p.l?"bd_won":"bd_pending"):p.next?t("bd_left").replace("{n}",p.left.toLocaleString(LOC())).replace("{u}",p.left===1?t("bd_u_"+b.id).replace(/(?<=^(día|semana|juego|artist|day|week|game|song))s$|(?<=^artista)s$|(?<=^canci)ones$/,m=>m==="ones"?"ón":""):t("bd_u_"+b.id)):t("bd_max");
async function loadBadges(){BDG=api?await call("get_badges"):MOCK_BDG;renderBadges()}
function renderBadges(){const box=$("#bdRow");if(!box||!BDG)return;const L=bdLang(),got=BADGES.filter(b=>bdLevel(b.id));
  $("#bdCount").textContent=t("bd_count").replace("{n}",got.length).replace("{m}",BADGES.length);
  box.innerHTML=got.slice(0,8).map(b=>`<span title="${esc(b[L])}">${bdIcon(b,bdLevel(b.id))}</span>`).join("");
  const near=BADGES.filter(b=>b.steps.length>1).map(b=>[b,bdProg(b)]).filter(x=>x[1].next&&x[1].n>0).sort((a,b)=>b[1].pct-a[1].pct)[0];
  $("#bdNear").textContent=near?near[0][L]+": "+bdLeft(near[0],near[1]):t("bd_d");
  if($("#dBadges").classList.contains("on"))renderMenu()}
function renderMenu(){const L=bdLang(),got=BADGES.filter(b=>bdLevel(b.id)).length,games=BDG.games||[],arts=BDG.artists||[];
  const tile=b=>{const p=bdProg(b),many=b.steps.length>1;return`<button class="bd-t${p.l?"":" lock"}${bdSel===b.id?" on":""}" data-sel="${b.id}">${BDG.show.includes(b.id)?'<span class="star">★</span>':""}${bdIcon(b,p.l,48)}<b>${esc(b[L])}</b><small>${bdLeft(b,p)}</small>${many&&p.next?`<div class="bd-bar"><i style="width:${p.pct}%;background:${bdColor(b,p.l)}"></i></div>`:""}</button>`};
  /* k: "g" = juego, "a" = artista */
  const gtile=k=>(g,i)=>{const l=gameLevel(g.hours);return`<button class="bd-t${l?"":" lock"}${bdSel===k+i?" on":""}" data-sel="${k}${i}">${BDG.show.includes(k+":"+g.name)?'<span class="star">★</span>':""}${(k==="a"?fanMedal:gameMedal)(g.hours,esc(g.icon),48)}<b>${esc(k==="a"?fanName(g.name,L):g.name)}</b><small>${l?LEVELS[L][l-1]:t("bd_pending")} · ${g.hours} h</small></button>`};
  $("#bdGrid").innerHTML=`<h3>${t("bd_t")}</h3><small>${t("bd_count").replace("{n}",got).replace("{m}",BADGES.length)}. ${t("bd_forever")}</small><h4>${t("bd_levels")}</h4><div class="bd-tiles">${BADGES.filter(b=>b.steps.length>1).map(tile).join("")}</div><h4>${t("bd_special")}</h4><div class="bd-tiles">${BADGES.filter(b=>b.steps.length===1).map(tile).join("")}</div>${games.length?`<h4>${t("bd_games")}</h4><div class="bd-tiles">${games.map(gtile("g")).join("")}</div>`:""}${arts.length?`<h4>${t("bd_artists")}</h4><div class="bd-tiles">${arts.map(gtile("a")).join("")}</div>`:""}`;
  const x=`<button class="btn ghost sm" id="bdClose">✕</button>`,k=bdSel[0],g=(k==="g"?games:k==="a"?arts:[])[+bdSel.slice(1)],gm=k==="a"?fanMedal:gameMedal;
  const rows=(steps,have,icon,dates,unit)=>steps.map((s,i)=>`<div class="bd-lv${i<have?"":" lock"}">${icon(i+1)}<span>${steps.length>5?Number(s).toLocaleString(LOC())+" "+unit:steps.length>1?LEVELS[L][i]:t("bd_won")}</span>${i<have&&dates(i+1)?`<small>✓ ${dates(i+1)}</small>`:`<span>${steps.length>5?"":Number(s).toLocaleString(LOC())+" "+unit}</span>`}</div>`).join("");
  if(g){const l=gameLevel(g.hours),next=GAME_STEPS[l];
    $("#bdSide").innerHTML=x+gm(g.hours,esc(g.icon),104)+`<h3>${esc(k==="a"?fanName(g.name,L):g.name)}</h3><p>${l?LEVELS[L][l-1]:t("bd_pending")}</p>${next?`<b>${t("bd_next").replace("{a}",g.hours).replace("{b}",next).replace("{u}","h")}</b><div class="bd-bar"><i style="width:${Math.min(100,g.hours/next*100)}%;background:${METALS[l][0]}"></i></div>`:""}${rows(GAME_STEPS,l,i=>gm(GAME_STEPS[i-1],esc(g.icon),28),()=>"","h")}${l?`<div class="row"><div class="l"><label>${t("bd_show")}</label><small>${t("bd_chosen").replace("{n}",BDG.show.length)}</small></div><label class="switch"><input type="checkbox" data-bd="${k}:${esc(g.name)}"${BDG.show.includes(k+":"+g.name)?" checked":""}><i></i></label></div>`:""}<small class="hint">${t(k==="a"?"bd_artists_hint":"bd_games_hint")}</small>`;return}
  const b=BADGES.find(y=>y.id===bdSel)||BADGES[0],p=bdProg(b),many=b.steps.length>1,unit=many?t("bd_u_"+b.id):"";
  $("#bdSide").innerHTML=x+bdIcon(b,p.l,104)+`<h3>${esc(b[L])}</h3><p>${needText(b.id,L,p.next||b.steps[b.steps.length-1])}</p>${many&&p.next?`<b>${t("bd_next").replace("{a}",Math.min(p.n,p.next).toLocaleString(LOC())).replace("{b}",p.next.toLocaleString(LOC())).replace("{u}",unit)}</b><div class="bd-bar"><i style="width:${p.pct}%;background:${bdColor(b,p.l)}"></i></div>`:""}${many?rows(b.steps,p.l,i=>bdIcon(b,i,28),i=>bdDate(BDG.earned[b.id+":"+i]),unit):p.l?`<small class="hint">✓ ${bdDate(BDG.earned[b.id+":1"])}</small>`:""}${p.l?`<div class="row"><div class="l"><label>${t("bd_show")}</label><small>${t("bd_chosen").replace("{n}",BDG.show.length)}</small></div><label class="switch"><input type="checkbox" data-bd="${b.id}"${BDG.show.includes(b.id)?" checked":""}><i></i></label></div>`:""}`}
function openBadges(){$("#dBadges").classList.add("on");renderMenu();loadBadges()}
function bdWire(){$("#bdMore").onclick=openBadges;const d=$("#dBadges");
  d.addEventListener("click",e=>{const s=e.target.closest("[data-sel]");if(s){bdSel=s.dataset.sel;renderMenu()}if(e.target===d||e.target.id==="bdClose")d.classList.remove("on")});
  d.addEventListener("change",e=>{const id=e.target.dataset.bd;if(!id)return;
    if(e.target.checked&&BDG.show.length>=6){e.target.checked=false;toast(t("bd_full"));return}
    BDG.show=e.target.checked?[...BDG.show,id]:BDG.show.filter(x=>x!==id);call("badge_show",BDG.show);renderMenu()})}
