/* Top Minutos: ranking por minutos con presence. Se entra como anónimo; el nombre y la foto salen al iniciar sesión con Discord. */
let rkRange="week",rkPoll=null;
const RK_FLAME='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5-1 5-2.5 7C8 11 7 12.5 7 15a5 5 0 0 0 10 0c0-2-1-3.5-2-4.5.2 1.5-.3 2.3-1 3 .5-3-.5-6-2-11.5z"/></svg>';
/* «Reinicio en»: semana = lunes 00:00 de Perú; mes = lunes tras el último domingo (el primero, 01-02-2027), igual que el servidor */
function rkReset(){const el=$("#rkReset");if(!el)return;
  /* en «Total» no hay reinicio: se guarda su hueco para que el cuadro no salte */
  el.hidden=false;el.style.visibility=rkRange==="total"?"hidden":"";if(rkRange==="total"){el.innerHTML="<b>&nbsp;</b><small>&nbsp;</small>";return}
  const lima=new Date(Date.now()-5*3600e3),day=Date.UTC(lima.getUTCFullYear(),lima.getUTCMonth(),lima.getUTCDate());let to;
  if(rkRange==="week")to=day+(7-(lima.getUTCDay()+6)%7)*864e5;
  else{const reset=(y,m)=>{const l=new Date(Date.UTC(y,m+1,0));return l.getTime()+(1-l.getUTCDay())*864e5},first=Date.UTC(2027,1,1);let m=lima.getUTCMonth()-1;
    do{to=reset(lima.getUTCFullYear(),m++)}while(to<=day);to=Math.max(to,first)}
  const h=Math.max(1,Math.ceil((to-lima.getTime())/36e5));
  el.innerHTML=`<b>⏳ ${t("rk_reset").replace("{t}",h>=24?Math.floor(h/24)+" d "+h%24+" h":h+" h")}</b><small>${t(rkRange==="week"?"rk_reset_w":"rk_reset_m")}</small>`}
function rkCard(){const d=$("#rkDesc"),b=$("#rkBtns");if(!d)return;const c=S.config||{};loadAccount();
  if(c.rankJoined){d.textContent=t(c.onlineCounter===false?"rk_paused":c.rankName&&!c.rankAnon?"rk_in_named":"rk_in_anon").replace("{n}",c.rankName||"");b.innerHTML=`<button class="btn" id="rkOpen">${t("rk_open")}</button>`+(c.rankName?"":`<button class="btn rk-dc" id="rkLogin">${t("rk_show")}</button>`)}
  else{d.textContent=t("rk_desc");b.innerHTML=`<button class="btn rk-dc" id="rkLogin">${t("rk_login")}</button><button class="btn ghost" id="rkAnon">${t("rk_anon")}</button><button class="btn ghost sm" id="rkOpen">${t("rk_view")}</button>`}
  const o=$("#rkOpen"),l=$("#rkLogin"),a=$("#rkAnon");if(o)o.onclick=()=>openRank();if(l)l.onclick=rkLogin;if(a)a.onclick=rkJoinAnon;rkPos()}
const RK_UP='<svg viewBox="0 0 10 8" fill="currentColor"><path d="M5 0l5 8H0z"/></svg>',RK_DN='<svg viewBox="0 0 10 8" fill="currentColor"><path d="M5 8L0 0h10z"/></svg>';
async function rkPos(){const el=$("#rkPos");if(!el)return;const c=S.config||{};if(!c.rankJoined||(!api&&!DEMO)){el.hidden=true;return}
  const r=api?await call("rank_get","week"):{me:{rank:2,prevRank:4,gap:340,minutes:1860,pct:21.4}},m=r&&r.me;if(!m){el.hidden=true;return}
  let d="";if(m.rank){if(m.prevRank==null)d=`<span class="rk-d nw">${t("rk_new")}</span>`;else{const x=m.prevRank-m.rank;d=x>0?`<span class="rk-d up">${RK_UP}${x}</span>`:x<0?`<span class="rk-d dn">${RK_DN}${-x}</span>`:`<span class="rk-d eq">=</span>`}}
  const g=m.rank===1?t("rk_first"):(m.gap?t("rk_gap").replace("{n}",rkMin(m.gap)).replace("{p}",m.rank-1):"");
  el.className="rk-pos"+(m.rank===1?" r1":"");
  el.innerHTML=`<small class="rk-t">${t("rk_pos_t")}</small><div class="rk-big">${m.rank?"#"+m.rank:"—"}${d}</div><small>${rkMin(m.minutes)} · ${m.pct} %</small>${g?`<div class="rk-gap">${g}</div>`:m.rank?"":`<div class="rk-gap">${t("rk_pos_none")}</div>`}`;el.hidden=false}
async function rkLogin(){if(!api){toast(t("rk_dev"));return}const r=await call("rank_login");if(!r||!r.nonce){toast(t("rk_err"));return}
  if(r.code){$("#codeNum").textContent=r.code;openD("#dCode")}else toast(t("rk_wait"),5000);let n=0;clearInterval(rkPoll);
  rkPoll=setInterval(async()=>{n++;if(n>150){clearInterval(rkPoll);return}const s=await call("rank_status",r.nonce);if(!s||!s.done)return;clearInterval(rkPoll);$("#dCode").classList.remove("on");
    if(s.ok){S.config.rankJoined=true;S.config.rankAnon=false;S.config.rankName=s.name;S.config.rankAvatar=s.avatar;S.config.onlineCounter=true;bindFields();rkCard();toast(t("rk_joined"));openRank()}
    else toast(t("rk_err"))},2000)}
async function rkJoinAnon(){if(!api){toast(t("rk_dev"));return}const r=await call("rank_join_anon");
  if(!r||!r.ok){toast(t("rk_err"));return}S.config.rankJoined=true;S.config.rankAnon=true;S.config.rankName="";S.config.onlineCounter=true;bindFields();rkCard();toast(t("rk_joined"));openRank()}
function rkAv(u,sz){const s=`width:${sz}px;height:${sz}px;font-size:${Math.round(sz/2.6)}px`;
  return`<div class="rk-av" style="${s}">${u.name?(httpsUrl(u.avatar)?`<img src="${esc(u.avatar)}" alt="" onerror="this.remove()">`:esc(u.name.charAt(0).toUpperCase())):"?"}</div>`}
const rkMin=n=>Number(n||0).toLocaleString(LOC())+" min",rkFl=n=>n>0?`<span class="rk-fl">${RK_FLAME}${n}</span>`:"";
const RK_SK=`<div class="rk-pod rk-sk">${[2,1,3].map(k=>`<div class="rk-p"><i class="sk c" style="width:${k===1?64:52}px;height:${k===1?64:52}px"></i><i class="sk l" style="width:70px"></i><i class="sk l" style="width:46px;height:9px"></i><div class="rk-step sk" style="height:${k===1?96:k===2?70:54}px"></div></div>`).join("")}</div><div class="rk-row rk-sk"><i class="sk l" style="width:100%;height:30px"></i></div>`;
let rkTm=0,rkSeq=0;
/* Cargando: el cuadro conserva su tamaño y el esqueleto va centrado. Al llegar los datos, la altura se anima y el contenido
   se funde por encima del esqueleto. */
function rkSet(html,loading){const bd=$("#rkBody"),h0=bd.offsetHeight,sk=bd.querySelector(".rk-load");clearTimeout(rkTm);bd.style.height=h0?h0+"px":"";
  bd.innerHTML=`<div class="${loading?"rk-load":"rk-in"}"><div>${html}</div></div>`;
  if(!loading&&sk){sk.classList.add("rk-out");bd.append(sk)}
  if(!h0)return;const h1=bd.firstElementChild.firstElementChild.offsetHeight+8;
  void bd.offsetHeight;bd.style.height=(loading?Math.max(h0,h1):h1)+"px";
  if(!loading)rkTm=setTimeout(()=>{bd.style.height="";const out=bd.querySelector(".rk-out");if(out)out.remove()},700)}
async function openRank(range){if(range)rkRange=range;const dlg=$("#dRank");if(!dlg.classList.contains("on")){$("#rkBody").innerHTML="";$("#rkBody").style.height="";openD("#dRank")}$$("#rkRange .opt").forEach(b=>b.classList.toggle("on",b.dataset.v===rkRange));
  rkReset();rkSet(RK_SK,true);
  const seq=++rkSeq,wait=new Promise(ok=>setTimeout(ok,700));
  const r=api?await call("rank_get",rkRange):{people:5,top:[{rank:1,name:"kaito",minutes:2200,streak:96},{rank:2,name:"mochi",minutes:1860,streak:12,me:DEMO},{rank:3,name:null,minutes:1420,streak:23},{rank:4,name:"nyxie",minutes:980,streak:41},{rank:5,name:"dante",minutes:610,streak:7}],me:DEMO?{rank:2,name:"mochi",avatar:"",anon:false,streak:12,minutes:1860,pct:21.4}:null};
  await wait;if(seq!==rkSeq)return;
  if(!r||!r.top){rkSet(`<p class="rk-empty">${t("rk_off")}</p>`);return}
  $("#rkSub").textContent=t("rk_sub").replace("{p}",Number(r.people||0).toLocaleString(LOC()));
  const nm=u=>u.name||t("rk_anon_name"),pod=[2,1,3].map(k=>{const u=r.top[k-1],h=k===1?96:k===2?70:54;
    if(!u)return`<div class="rk-p free r${k}">${rkAv({name:""},k===1?64:52)}<b>${t("rk_free")}</b><small>&nbsp;</small><div class="rk-step" style="height:${h}px">${k}</div></div>`;
    return`<div class="rk-p r${k}${u.slug?" rk-go":""}"${u.slug?` data-pf="${esc(u.slug)}"`:""}>${rkAv(u,k===1?64:52)}<b>${esc(nm(u))}</b><small>${rkMin(u.minutes)} ${rkFl(u.streak)}</small><div class="rk-step" style="height:${h}px">${k}</div></div>`}).join("");
  const rows=r.top.slice(3).map(u=>`<div class="rk-row${u.me?" rk-me":""}${u.slug?" rk-go":""}"${u.slug?` data-pf="${esc(u.slug)}"`:""}><span class="n">${u.rank}</span>${rkAv(u,28)}<span class="nm">${esc(nm(u))} ${rkFl(u.streak)}</span><span class="mn">${rkMin(u.minutes)}</span></div>`).join("");
  const me=r.me?`<div class="rk-row rk-me"><span class="n">${r.me.rank?"#"+r.me.rank:"—"}</span>${rkAv(r.me.anon?{name:""}:{name:r.me.name,avatar:r.me.avatar},28)}<span class="nm">${esc(r.me.anon?t("rk_anon_name"):(r.me.name||t("rk_anon_name")))} <i class="chip">${t("rk_you")}</i> ${rkFl(r.me.streak)}</span><span class="mn">${rkMin(r.me.minutes)} · ${r.me.pct} %</span></div>`:"";
  rkSet((r.top.length?`<div class="rk-pod">${pod}</div><div class="rk-list">${rows}</div>`:`<p class="rk-empty">${t("rk_none")}</p>`)+me);
  const c=S.config||{};$("#rkFoot").innerHTML=c.rankJoined
    ?`<span>${c.onlineCounter===false?t("rk_paused"):c.rankName&&!c.rankAnon?t("rk_as").replace("{n}",esc(c.rankName)):r.me&&r.me.rank?t("rk_as_anon_n").replace("{r}",r.me.rank):t("rk_as_anon")}</span><div class="r">${c.rankName?`<span>${t("rk_hide")}</span><label class="switch"><input type="checkbox" id="rkAnonSw"${c.rankAnon?" checked":""}><i></i></label>`:`<button class="btn rk-dc sm" id="rkShow">${t("rk_show")}</button>`}</div>`
    :`<span>${t("rk_not_in")}</span>`;
  const sw=$("#rkAnonSw");if(sw)sw.onchange=async()=>{const x=await call("rank_set",sw.checked?"anon":"named");if(x&&x.ok){S.config=x.config;rkCard();openRank()}else{sw.checked=!sw.checked;toast(t("rk_err"))}};
  const sh=$("#rkShow");if(sh)sh.onclick=rkLogin}
/* Aviso único para quien ya usaba la app cuando empezó a entrarse solo. Espera a que no haya otra ventana abierta.
   A quien estrena la app se lo dice «Tu privacidad» en la bienvenida. */
function rkTell(){let n=0;const tm=setInterval(async()=>{if(++n>60){clearInterval(tm);return}
  if(document.hidden||document.querySelector(".dialog.on,#VN:not([hidden])"))return;
  const s=api?await call("get_state"):null,c=s?s.config:S.config;if(!c||!c.privacyAck)return;
  if(c.rankTold||(c.rankAuto&&!c.rankJoined)||(c.rankJoined&&!c.rankAuto)||c.rankName){clearInterval(tm);return}
  if(!c.rankJoined)return;
  clearInterval(tm);S.config=c;rkCard();openD("#dTopIn");await call("set_config",{rankTold:true})},5000)}
function wireRank(){$("#rkBody").addEventListener("click",e=>{const p=e.target.closest("[data-pf]");if(p)openProfile(p.dataset.pf)});setInterval(()=>{if(!document.hidden)rkPos()},600000);$("#rkClose").onclick=()=>$("#dRank").classList.remove("on");$("#rkRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b)openRank(b.dataset.v)};$("#topShow").onclick=()=>{$("#dTopIn").classList.remove("on");rkLogin()};if(api)rkTell();rkCard()}
