/* Amigos, chat temporal (solo mensajes ya hechos), perfil dentro de la app e invitaciones */
const SITE="https://claude-presence.willig.workers.dev";
let FR=null,frAt=0,frMenu="",CHAT=null,chatT=0,pendingCode="",IV=null;
const friends=(op,extra)=>call("friends",op,extra||{});
const MOCK_FR={ok:true,code:"7K3M-9QXD",share:true,sg:true,sm:false,st:true,requests:[{fid:"t",state:"in",name:"Teo",avatar:""}],friends:[{fid:"a",name:"Luna",avatar:"",share:true,online:true,now:{game:"Minecraft",since:Date.now()/1000-2500},slug:"luna",bg:"purple",unread:0},{fid:"b",name:"Nico",avatar:"",share:true,online:true,now:{song:"LOVE DIVE - IVE"},slug:"",bg:"blue",unread:1}]};
const PF_BG={classic:["#141416","#1b1b1e"],amber:["#1b1513","#43200f"],blue:["#0a0f2e","#14275f"],green:["#0a171c","#123526"],purple:["#120a26","#2a1250"],pink:["#1f0d18","#4a1834"],gold:["#1a150a","#3a2a08"],cosmic:["#05101f","#14245c"],galaxy:["#07040f","#2b0f4d"]};
const frAv=(u,extra)=>`<span class="fr-av${u.online?" on":""}${extra||""}">${httpsUrl(u.avatar)?`<img src="${esc(u.avatar)}" alt="">`:esc((u.name||"?").charAt(0).toUpperCase())}</span>`;
const frDoing=f=>{if(!f.online)return t("fr_offline");const n=f.now;if(!n)return t("fr_idle");
  const what=n.game?t("fr_playing").replace("{g}",n.game):t("fr_listening").replace("{s}",n.song);return n.since&&n.game?what+" · "+fmtDur(Math.max(0,Date.now()/1000-n.since)):what};
const copyText=async v=>{try{await navigator.clipboard.writeText(v);toast(t("copied"))}catch(x){}};
async function loadSocial(force){if(!accLinked()){FR=IV=null;renderFriends();renderInvite();return}
  if(!force&&Date.now()-frAt<20000){renderFriends();return}frAt=Date.now();
  if(api){const[f,i]=await Promise.all([friends("sync"),call("invite","mine","")]);FR=f&&f.ok?f:FR;IV=i&&i.ok?i:IV}else{FR=MOCK_FR;IV={ok:true,code:"mochi",people:[]}}
  renderFriends();renderInvite()}
function frSet(r){if(r&&r.ok&&r.friends){FR=r;renderFriends();return true}toast(t(r&&I18N.es["fr_e_"+r.err]?"fr_e_"+r.err:"rk_err"));return false}
function frRow(f){const n=f.now;return`<div class="fr-row">${frAv(f)}<div class="gt"><b>${esc(f.name)} ${f.unread?`<span class="fr-dot">● ${f.unread}</span>`:""}</b><small>${esc(frDoing(f))}</small></div>
  ${n&&httpsUrl(n.icon)?`<img class="fr-gi" src="${esc(n.icon)}" alt="">`:"<span></span>"}<button class="btn ghost sm" data-menu="${f.fid}" aria-label="menu">···</button>
  ${frMenu===f.fid?`<div class="fr-menu">${f.online?`<button class="btn sm" data-chat="${f.fid}">${t("fr_msg")}</button>`:""}${f.slug?`<button class="btn ghost sm" data-pf="${esc(f.slug)}">${t("fr_profile")}</button>`:`<span class="chip">${t("fr_noprofile")}</span>`}<button class="btn ghost sm" data-fr="mute" data-fid="${f.fid}" data-on="${f.muted?"":"1"}">${t(f.muted?"fr_unmute":"fr_mute")}</button><button class="btn ghost sm" data-fr="remove" data-fid="${f.fid}">${t("fr_del")}</button><button class="btn ghost sm" data-fr="block" data-fid="${f.fid}">${t("fr_block")}</button></div>`:""}</div>`}
function renderFriends(){const box=$("#frBody");if(!box)return;const ok=accLinked()&&FR;$("#frBtns").hidden=!ok;$("#frCount").textContent="";
  if(!ok){box.innerHTML=accLinked()?`<p class="d">${t("rk_off")}</p>`:`<p class="d">${t("fr_login_d")}</p><button class="btn rk-dc" data-login>${t("rk_login")}</button>`;const b=box.querySelector("[data-login]");if(b)b.onclick=rkLogin;return}
  const on=FR.friends.filter(f=>f.online),show=FR.friends.filter(f=>f.online||f.unread);
  $("#frCount").textContent=on.length?t("fr_active").replace("{n}",on.length):"";$("#frAll").textContent=t("fr_all").replace("{n}",FR.friends.length);$("#frAll").hidden=!FR.friends.length;
  const req=FR.requests.filter(r=>r.state==="in").length;$("#frAdd").textContent=t("fr_add")+(req?" ("+req+")":"");
  box.innerHTML=!FR.friends.length?`<p class="d">${t("fr_empty")}</p><button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_copy")}</button> <button class="btn ghost sm" data-add>${t("fr_have")}</button>`
    :show.length?show.map(frRow).join(""):`<p class="d">${t("fr_none_on")}</p>`;
  if($("#dFriends").classList.contains("on"))renderFriendsDlg()}
let frView="add";
function openFriends(view){if(!FR)return;frView=view;openD("#dFriends");renderFriendsDlg()}
function renderFriendsDlg(){const box=$("#frDlg"),typed=($("#frTheir")||{}).value||pendingCode;
  const sw=(k,l,on)=>`<div class="row"><label>${t(l)}</label><label class="switch"><input type="checkbox" data-share="${k}"${on?" checked":""}><i></i></label></div>`;
  if(frView==="all"){box.innerHTML=`<h3>${t("fr_mine")}</h3>${FR.friends.map(frRow).join("")}`;return}
  box.innerHTML=`<h3>${t("fr_dlg_t")}</h3><p>${t("fr_dlg_d")}</p><h4>${t("fr_code")}</h4><div class="fr-code">${esc(FR.code)}<button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_link")}</button></div><button class="btn ghost sm" data-fr="newcode">${t("fr_newcode")}</button>
  <h4>${t("fr_their")}</h4><div class="fr-add"><input id="frTheir" maxlength="80" value="${esc(typed)}"><button class="btn" data-send>${t("fr_send")}</button></div>
  ${FR.requests.length?`<h4>${t("fr_req")}</h4>`+FR.requests.map(r=>`<div class="fr-row">${frAv(r)}<div class="gt"><b>${esc(r.name)}</b><small>${t(r.state==="in"?"fr_wants":"fr_waiting")}</small></div>${r.state==="in"?`<button class="btn sm" data-fr="accept" data-fid="${r.fid}">${t("fr_accept")}</button><button class="btn ghost sm" data-fr="reject" data-fid="${r.fid}">${t("fr_reject")}</button>`:`<span></span><button class="btn ghost sm" data-fr="cancel" data-fid="${r.fid}">${t("fr_cancel")}</button>`}</div>`).join(""):""}
  <h4>${t("fr_see_t")}</h4><p>${t("fr_see_d")}</p>${sw("share","fr_share",FR.share)}${sw("sg","fr_sg",FR.sg)}${sw("sm","fr_sm",FR.sm)}${sw("st","fr_st",FR.st)}<small class="hint">${t("fr_note")}</small>`}
/* chat temporal: solo mensajes ya hechos; vive en la memoria del servidor */
function openChat(fid){const f=FR&&FR.friends.find(x=>x.fid===fid);if(!f)return;CHAT={f,msgs:[],seen:false};frMenu="";$("#dFriends").classList.remove("on");
  const bg=(S.config.flameColor&&S.config.flameColor!=="classic"?S.config.flameColor:f.bg)||"classic",c=PF_BG[bg]||PF_BG.classic;
  $("#chatLog").style.setProperty("--ca",c[0]);$("#chatLog").style.setProperty("--cb",c[1]);
  $("#chatHead").innerHTML=`${frAv(f)}<div class="gt"><b>${esc(f.name)}</b><small>${esc(frDoing(f))}</small></div><button class="btn ghost sm" id="chatX">✕</button>`;
  $("#chatKeys").innerHTML=[0,1,2,3,4,5].map(i=>`<button class="btn ghost sm" data-q="${i}">${t("chat_q"+i)}</button>`).join("");
  $("#chat").classList.add("on");renderChat();chatPoll();clearInterval(chatT);chatT=setInterval(chatPoll,3000)}
function renderChat(){const log=$("#chatLog"),html=`<p>${t("chat_note")}</p>`+CHAT.msgs.map(m=>`<div class="${m.mine?"me":""}">${t("chat_q"+(m.m|0))}</div>`).join("")+(CHAT.seen&&CHAT.msgs.length&&CHAT.msgs[CHAT.msgs.length-1].mine?`<small>${t("chat_seen")}</small>`:"")+(CHAT.online===false?`<p>${t("chat_off")}</p>`:"");
  if(log._h!==html){log._h=html;log.innerHTML=html;log.scrollTop=log.scrollHeight}}
function chatApply(r,fid){if(!CHAT||CHAT.f.fid!==fid||!r)return;if(r.ok){CHAT.msgs=r.msgs;CHAT.seen=r.seen;CHAT.online=r.online;renderChat()}else toast(t(r.err==="slow"?"chat_slow":r.err==="offline"?"chat_off":"rk_err"))}
async function chatPoll(){if(!CHAT||document.hidden||!api)return;const fid=CHAT.f.fid;chatApply(await friends("chat",{fid}),fid)}
async function chatSend(m){if(!CHAT)return;const fid=CHAT.f.fid;if(!api){CHAT.msgs.push({mine:true,m});renderChat();return}chatApply(await friends("send",{fid,m}),fid)}
/* perfil de otra persona dentro de la app: cada bloque sale solo si hay dato */
async function openProfile(slug){$("#pfView").innerHTML=`<div class="pf-r">…</div>`;openD("#dProfile");
  const p=api?await call("profile_view",slug):{ok:true,name:"Luna",avatar:"",streak:34,flame:"purple",places:{week:{rank:2,minutes:3120},month:{rank:4,minutes:9860},total:{rank:3,minutes:21400}},badges:{"minutes:":{},minutes:{lvl:2},gamer:{lvl:3},founder:{lvl:1}},show:[],games:[{n:"Minecraft",h:264},{n:"Roblox",h:71}],now:{game:"Minecraft"}};
  const close=`<button class="btn ghost sm" data-pfx style="float:right">✕</button>`;
  if(!p||!p.ok){$("#pfView").innerHTML=`<div class="pf-r">${close}<p>${t("pf_gone")}</p></div>`;return}
  const L=bdLang(),flame=p.flame||flameColorFor(p.streak||1),c=PF_BG[p.streak?flame:"classic"]||PF_BG.classic,num=n=>Number(n).toLocaleString(LOC());
  const have=BADGES.filter(b=>p.badges[b.id]),chosen=(p.show||[]).map(id=>have.find(b=>b.id===id)).filter(Boolean),list=(chosen.length?chosen:have.sort((a,b)=>p.badges[b.id].lvl-p.badges[a.id].lvl)).slice(0,6);
  const cell=(k,x)=>`<div><small>${t(k)}</small><b>${x.rank?"#"+x.rank:"—"}</b><small>${num(x.minutes)} min</small></div>`;
  const icon=(u,name)=>httpsUrl(u)?`<img src="${esc(u)}" alt="">`:`<span class="fr-av">${esc(name.charAt(0).toUpperCase())}</span>`;
  $("#pfView").innerHTML=`<div class="pf-l" style="--pa:${c[0]};--pb:${c[1]}">${frAv(p)}<h3>${esc(p.name)}</h3>${p.places&&p.places.week.rank?`<small>${t("pf_rank").replace("{n}",p.places.week.rank)}</small>`:""}${p.streak!=null?`${window.FLAME?FLAME.svg(flame,"pf"):""}<div class="big">${t("pf_days").replace("{n}",p.streak)}</div><small>${t("pf_streak")}</small>`:""}<button class="btn ghost sm" data-copy="${SITE}/u/${esc(slug)}">${t("pp_copy")}</button></div>
  <div class="pf-r">${close}${p.now?`<h4>${t("pf_now")}</h4><div class="pf-now">${icon(p.now.icon,p.now.game||p.now.song)}<div><b>${esc(p.now.game||p.now.song)}</b>${p.now.game&&p.now.song?`<small>♪ ${esc(p.now.song)}</small>`:""}</div></div>`:""}
  ${p.places?`<h4>${t("pf_top")}</h4><div class="pf-g3">${cell("pf_week",p.places.week)}${cell("pf_month",p.places.month)}${cell("pf_total",p.places.total)}</div>`:""}
  ${list.length?`<h4>${t("pf_badges")}</h4><div class="pf-med">${list.map(b=>`<span>${bdIcon(b,p.badges[b.id].lvl,46)}${esc(b[L])}</span>`).join("")}</div>`:""}
  ${p.games.length?`<h4>${t("pf_most")}</h4><div class="pf-games">${p.games.slice(0,3).map(g=>`<div>${icon(g.i,g.n)}<div><b>${esc(g.n)}</b><small>${g.h|0} h</small></div></div>`).join("")}</div>`:""}</div>`}
/* invitar y ganar */
function renderInvite(){const card=$("#ivCard");if(!card)return;card.hidden=!(accLinked()&&IV&&IV.code);if(card.hidden)return;
  $("#ivMedal").innerHTML=medal(BADGES.find(b=>b.id==="ambassador"),1,48);$("#ivLink").value=SITE.replace("https://","")+"/invitar/"+IV.code;
  const n=IV.people.length;$("#ivN").textContent=n?t("iv_n").replace("{n}",n):t("iv_none");$("#ivSee").hidden=!n}
async function inviteJoin(code){const err=$("#welErr");code=(code||"").trim();if(!code){err.textContent=t("iv_e_empty");return}err.textContent="";
  const use=async()=>{const r=await call("invite","use",code);if(r&&r.ok){$("#dWel").classList.remove("on");toast(t("iv_ok"),5000);loadSocial(true)}else err.textContent=t(r&&I18N.es["iv_e_"+r.err]?"iv_e_"+r.err:"rk_err")};
  if(accLinked()){use();return}
  await rkLogin();let n=0;const wait=setInterval(()=>{if(++n>150||!$("#dWel").classList.contains("on"))clearInterval(wait);else if(accLinked()){clearInterval(wait);use()}},2000)}
function socWire(){
  $("#frAll").onclick=()=>openFriends("all");$("#frAdd").onclick=()=>openFriends("add");
  $("#ivCopy").onclick=()=>copyText(SITE+"/invitar/"+IV.code);
  $("#ivSee").onclick=()=>{$("#ivPeople").innerHTML=IV.people.map(p=>`<div class="fr-row">${frAv(p)}<div class="gt"><b>${esc(p.name)}</b></div><span></span><small>${fmtAgo(p.ts)}</small></div>`).join("");openD("#dInvited")};
  const act=async e=>{const el=s=>e.target.closest(s);let x;
    if((x=el("[data-copy]")))return copyText(x.dataset.copy);
    if(el("[data-add]"))return openFriends("add");
    if((x=el("[data-menu]"))){frMenu=frMenu===x.dataset.menu?"":x.dataset.menu;return renderFriends()}
    if((x=el("[data-chat]")))return openChat(x.dataset.chat);
    if((x=el("[data-pf]"))){$("#dFriends").classList.remove("on");return openProfile(x.dataset.pf)}
    if(el("[data-send]")){const code=$("#frTheir").value.trim();if(code&&frSet(await friends("add",{code}))){pendingCode="";$("#frTheir").value="";toast(t("fr_sent"))}return}
    if((x=el("[data-fr]"))){const op=x.dataset.fr,fid=x.dataset.fid,f=FR.friends.find(y=>y.fid===fid),go=async()=>{frSet(await friends(op,{fid,on:!!x.dataset.on}))};
      if((op==="remove"||op==="block")&&f)return confirmBox(t(op==="block"?"fr_block_q":"fr_del_q").replace("{n}",f.name),go);return go()}};
  $("#frCard").addEventListener("click",act);$("#frDlg").addEventListener("click",act);
  $("#frDlg").addEventListener("change",async e=>{const k=e.target.dataset.share;if(k)frSet(await friends("share",{[k]:e.target.checked}))});
  $("#pfView").addEventListener("click",e=>{const c=e.target.closest("[data-copy]");if(c)copyText(c.dataset.copy);if(e.target.closest("[data-pfx]"))$("#dProfile").classList.remove("on")});
  $("#dProfile").addEventListener("click",e=>{if(e.target.id==="dProfile")$("#dProfile").classList.remove("on")});
  $("#chat").addEventListener("click",e=>{const q=e.target.closest("[data-q]");if(q)chatSend(+q.dataset.q);if(e.target.closest("#chatX")){$("#chat").classList.remove("on");clearInterval(chatT);CHAT=null}});
  setInterval(()=>{if(!document.hidden&&$("#frCard").offsetParent)loadSocial(true)},30000)}
