/* Amigos, chat temporal (solo mensajes ya hechos), perfil dentro de la app e invitaciones */
const SITE="https://claude-presence.willig.workers.dev";
let FR=null,frAt=0,frMenu="",CHAT=null,chatT=0,pendingCode="",IV=null;
Object.assign(I18N.es,{chat_ph:"Escribe un mensaje…",chat_go:"Enviar",chat_long:"Máximo 200 caracteres.",chat_oldver:"Tu amigo tiene una versión sin mensajes libres y no le llegó. Dile que actualice FreePresence."});
Object.assign(I18N.en,{chat_ph:"Write a message…",chat_go:"Send",chat_long:"200 characters max.",chat_oldver:"Your friend has a version without free messages, so it didn't arrive. Ask them to update FreePresence."});
const friends=(op,extra)=>call("friends",op,extra||{});
const MOCK_FR={ok:true,code:"7K3M-9QXD",share:true,sg:true,sm:false,st:true,requests:[{fid:"t",state:"in",name:"Teo",avatar:""}],friends:[{fid:"a",name:"Luna",avatar:"",share:true,online:true,now:{game:"Minecraft",since:Date.now()/1000-2500},slug:"luna",bg:"purple",unread:0},{fid:"b",name:"Nico",avatar:"",share:true,online:true,now:{song:"LOVE DIVE - IVE"},slug:"",bg:"blue",unread:1}]};
const frAv=(u,extra)=>`<span class="fr-av${u.online?" on":""}${extra||""}">${httpsUrl(u.avatar)?`<img src="${esc(u.avatar)}" alt="">`:esc((u.name||"?").charAt(0).toUpperCase())}</span>`;
const frDoing=f=>{if(!f.online)return t("fr_offline");const n=f.now;if(!n)return t("fr_idle");
  const what=n.game?t("fr_playing").replace("{g}",n.game):t("fr_listening").replace("{s}",n.song);return n.since&&n.game?what+" · "+fmtDur(Math.max(0,Date.now()/1000-n.since)):what};
const copyText=async v=>{try{await navigator.clipboard.writeText(v);toast(t("copied"))}catch(x){}};
async function loadSocial(force){if(!accLinked()){FR=IV=null;renderFriends();renderInvite();return}
  if(!force&&Date.now()-frAt<20000){renderFriends();return}frAt=Date.now();
  if(api){if(!FR){frLoading=true;renderFriends()}const[f,i]=await Promise.all([friends("sync"),call("invite","mine","")]);frLoading=false;FR=f&&f.ok?f:FR;IV=i&&i.ok?i:IV}else{FR=MOCK_FR;IV={ok:true,code:"mochi",people:[]}}
  renderFriends();renderInvite()}
function frSet(r){if(r&&r.ok&&r.friends){FR=r;renderFriends();return true}toast(t(r&&I18N.es["fr_e_"+r.err]?"fr_e_"+r.err:"rk_err"));return false}
/* el cuadro crece o encoge con la misma animación que el ranking, en vez de saltar */
function frAnim(box,draw){if(!box)return;const seen=box.offsetParent!==null,h0=box.offsetHeight;clearTimeout(box._tm);box.style.transition=box.style.height=box.style.overflow="";
  draw();const h1=box.offsetHeight;if(!seen||!h0||h0===h1)return;
  box.style.overflow="hidden";box.style.height=h0+"px";void box.offsetHeight;box.style.transition="height .45s cubic-bezier(.4,0,.2,1)";box.style.height=h1+"px";
  box._tm=setTimeout(()=>{box.style.transition=box.style.height=box.style.overflow=""},480)}
let frFresh="",frLoading=false,frShown=false;
const FR_SK=`<div class="fr-row fr-skr"><i class="sk-b" style="width:38px;height:38px;border-radius:50%"></i><div class="gt"><i class="sk-b" style="width:120px;height:12px;margin-bottom:6px"></i><i class="sk-b" style="width:170px;height:10px"></i></div><span></span><i class="sk-b" style="width:74px;height:28px;border-radius:9px"></i><i class="sk-b" style="width:34px;height:28px;border-radius:9px"></i></div>`.repeat(2);
function frRow(f){const n=f.now;return`<div class="fr-row">${frAv(f)}<div class="gt"><b>${esc(f.name)} ${f.unread?`<span class="fr-dot">● ${f.unread}</span>`:""}</b><small>${esc(frDoing(f))}</small></div>
  ${n&&httpsUrl(n.icon)?`<img class="fr-gi" src="${esc(n.icon)}" alt="">`:"<span></span>"}<button class="btn sm fr-msg" data-chat="${f.fid}"${f.online?"":" disabled"}>${t("fr_msg")}</button><button class="btn ghost sm" data-menu="${f.fid}" aria-label="menu">···</button>
  ${frMenu===f.fid?`<div class="fr-menu${frFresh===f.fid?" in":""}">${f.slug?`<button class="btn ghost sm" data-pf="${esc(f.slug)}">${t("fr_profile")}</button>`:`<span class="chip">${t("fr_noprofile")}</span>`}<button class="btn ghost sm" data-fr="mute" data-fid="${f.fid}" data-on="${f.muted?"":"1"}">${t(f.muted?"fr_unmute":"fr_mute")}</button><button class="btn ghost sm" data-fr="remove" data-fid="${f.fid}">${t("fr_del")}</button><button class="btn ghost sm" data-fr="block" data-fid="${f.fid}">${t("fr_block")}</button></div>`:""}</div>`}
function renderFriends(){frAnim($("#frBody"),drawFriends)}
function drawFriends(){const box=$("#frBody");if(!box)return;renderShare();const ok=accLinked()&&FR;$("#frBtns").hidden=!ok;$("#frCount").textContent="";
  if(!ok&&accLinked()&&frLoading){box.innerHTML=FR_SK;return}
  if(!ok){box.innerHTML=accLinked()?`<p class="d">${t("rk_off")}</p>`:`<p class="d">${t("fr_login_d")}</p><button class="btn rk-dc" data-login>${t("rk_login")}</button>`;const b=box.querySelector("[data-login]");if(b)b.onclick=rkLogin;return}
  const on=FR.friends.filter(f=>f.online),show=FR.friends.filter(f=>f.online||f.unread);
  $("#frCount").textContent=on.length?t("fr_active").replace("{n}",on.length):"";$("#frAll").textContent=t("fr_all").replace("{n}",FR.friends.length);$("#frAll").hidden=!FR.friends.length;
  const req=FR.requests.filter(r=>r.state==="in").length;$("#frAdd").textContent=t("fr_add")+(req?" ("+req+")":"");
  const ask=FR.friends.length&&!FR.share&&!S.config.shareAsked?`<div class="fr-ask"><p class="d">${t("fr_ask")}</p><button class="btn sm" data-askshare="1">${t("fr_ask_yes")}</button> <button class="btn ghost sm" data-askshare="">${t("fr_ask_no")}</button></div>`:"";
  box.innerHTML=ask+(!FR.friends.length?`<p class="d">${t("fr_empty")}</p><button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_copy")}</button> <button class="btn ghost sm" data-add>${t("fr_have")}</button>`
    :show.length?show.map(frRow).join(""):`<p class="d">${t("fr_none_on")}</p>`);
  if(!frShown){frShown=true;box.classList.add("fr-first");setTimeout(()=>box.classList.remove("fr-first"),700)}
  if($("#dFriends").classList.contains("on"))renderFriendsDlg()}
/* Ajustes → «Amigos y perfil»: lo que se comparte vive en el servidor */
function renderShare(){const ok=accLinked()&&FR;$$("#drawer [data-share]").forEach(i=>{const k=i.dataset.share;i.disabled=!ok||(k!=="share"&&!FR.share);i.checked=!!(ok&&FR[k])});const h=$("#shareHint");if(h)h.hidden=ok}
async function setShare(e){const k=e.target.dataset.share;if(!k)return;frSet(await friends("share",{[k]:e.target.checked}));renderShare()}
let frView="add";
function openFriends(view){if(!FR)return;frView=view;openD("#dFriends");renderFriendsDlg()}
function renderFriendsDlg(){frAnim($("#frDlg"),drawFriendsDlg)}
function drawFriendsDlg(){const box=$("#frDlg"),typed=($("#frTheir")||{}).value||pendingCode;
  if(frView==="all"){box.innerHTML=`<h3>${t("fr_mine")}</h3>${FR.friends.map(frRow).join("")}`;return}
  box.innerHTML=`<h3>${t("fr_dlg_t")}</h3><p>${t("fr_dlg_d")}</p><h4>${t("fr_code")}</h4><div class="fr-code">${esc(FR.code)}<button class="btn sm" data-copy="${SITE}/amigo/${FR.code}">${t("fr_link")}</button></div><button class="btn ghost sm" data-fr="newcode">${t("fr_newcode")}</button>
  <h4>${t("fr_their")}</h4><div class="fr-add"><input id="frTheir" maxlength="80" value="${esc(typed)}"><button class="btn" data-send>${t("fr_send")}</button></div>
  ${FR.requests.length?`<h4>${t("fr_req")}</h4>`+FR.requests.map(r=>`<div class="fr-row">${frAv(r)}<div class="gt"><b>${esc(r.name)}</b><small>${t(r.state==="in"?"fr_wants":"fr_waiting")}</small></div>${r.state==="in"?`<button class="btn sm" data-fr="accept" data-fid="${r.fid}">${t("fr_accept")}</button><button class="btn ghost sm" data-fr="reject" data-fid="${r.fid}">${t("fr_reject")}</button>`:`<span></span><button class="btn ghost sm" data-fr="cancel" data-fid="${r.fid}">${t("fr_cancel")}</button>`}</div>`).join(""):""}<small class="hint">${t("fr_see_set")}</small>`}
/* chat temporal: solo mensajes ya hechos; vive en la memoria del servidor */
const myTheme=()=>S.config.flameColor||"classic";
/* Mi tema; si no tengo, el de la otra persona; si ninguno, gris. */
function chatSkin(f){const id=myTheme()!=="classic"?myTheme():f.bg||"classic",th=window.FLAME?FLAME.theme(id):null,el=$("#chat");let bg=$("#chatBg");
  const plain=!th||th.id==="classic";el.classList.toggle("th",!plain);
  if(!plain){el.style.setProperty("--hi",th.c[2]);el.style.setProperty("--acc",th.c[6])}
  if(bg.dataset.th!==id){bg.dataset.th=id;bg.innerHTML=plain?"":FLAME.bg(id)}}
function chatHead(){const f=CHAT.f;$("#chatHead").innerHTML=`${frAv(f)}<div class="gt"><b>${esc(f.name)}</b><small>${esc(frDoing(f))}</small></div><button class="btn ghost sm" id="chatX">✕</button>`;
  const game=f.now&&f.now.game;$("#chatKeys").innerHTML=[0,1,2,3,4,5].map(i=>{const x=chatText({m:i,g:i?"":game});return`<button class="btn ghost sm${i?"":" hot"}" data-q="${i}" title="${esc(x)}">${esc(x)}</button>`}).join("")}
const chatText=m=>m.x?String(m.x).slice(0,200):(m.m|0)===0&&m.g?t("chat_play").replace("{g}",m.g):t("chat_q"+(m.m|0));
function openChat(fid){const f=FR&&FR.friends.find(x=>x.fid===fid);if(!f||!f.online)return;CHAT={f:{...f},msgs:[],seen:false};frMenu="";$("#dFriends").classList.remove("on");$("#dProfile").classList.remove("on");
  chatSkin(f);chatHead();$("#chat").classList.add("on");renderChat();chatPoll();chatFocus();clearInterval(chatT);chatT=setInterval(chatPoll,3000)}
/* todo texto del chat (también el que escribe otra persona) se pinta con textContent: nunca como HTML ni como enlace */
function renderChat(){const log=$("#chatLog"),key=JSON.stringify([CHAT.msgs,CHAT.seen,CHAT.online,CHAT.note,lang]);if(log._h===key)return;log._h=key;log.textContent="";
  const add=(tag,txt,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;log.appendChild(e)};
  add("p",t("chat_note"));CHAT.msgs.forEach(m=>add("div",chatText(m),m.mine?"me":""));
  if(CHAT.seen&&CHAT.msgs.length&&CHAT.msgs[CHAT.msgs.length-1].mine)add("small",t("chat_seen"));
  if(CHAT.online===false)add("p",t("chat_off"));if(CHAT.note)add("p",CHAT.note);log.scrollTop=log.scrollHeight}
function chatApply(r,fid){if(!CHAT||CHAT.f.fid!==fid||!r)return;if(r.ok){CHAT.note="";CHAT.msgs=r.msgs;CHAT.seen=r.seen;CHAT.online=r.online;if(r.now!==undefined&&JSON.stringify(r.now)!==JSON.stringify(CHAT.f.now)){CHAT.f.now=r.now;chatHead()}renderChat()}else {if(r.err==="oldver"){CHAT.note=t("chat_oldver");renderChat()}else toast(t(r.err==="slow"?"chat_slow":r.err==="offline"?"chat_off":r.err==="long"?"chat_long":"rk_err"))}}
async function chatPoll(){if(!CHAT||document.hidden||!api)return;const fid=CHAT.f.fid;chatApply(await friends("chat",{fid,tx:1}),fid)}
async function chatSend(m){if(!CHAT)return;const fid=CHAT.f.fid;if(!api){CHAT.msgs.push({mine:true,m,g:m?"":CHAT.f.now&&CHAT.f.now.game});renderChat();return}chatApply(await friends("send",{fid,m,tx:1}),fid)}
/* mensaje libre: hasta 200 caracteres; el servidor vuelve a comprobarlo */
async function chatSendText(){if(!CHAT)return;const el=$("#chatIn"),x=el.value.replace(/\s+/g," ").trim().slice(0,200);if(!x)return;const fid=CHAT.f.fid;
  if(!api){CHAT.msgs.push({mine:true,m:-1,x});el.value="";renderChat();return}
  const r=await friends("send",{fid,t:x,tx:1});chatApply(r,fid);if(r&&r.ok)el.value=""}
/* el chat abierto y a la vista no hace sonar el mensaje nuevo */
const chatFocus=()=>{if(api)call("chat_focus",CHAT&&!document.hidden?CHAT.f.fid:"")};
/* Perfiles (el tuyo y los de otros) como el banner de compartir */
let PF=null,PFD=null;
const pfClose=`<button class="btn ghost sm pf-x" data-pfx>✕</button>`;
const pfImg=(u,name)=>httpsUrl(u)||/^img\//.test(u||"")?`<img src="${esc(u)}" alt="">`:`<span class="fr-av">${esc((name||"?").charAt(0).toUpperCase())}</span>`;
const pfAvatar=(p,theme,frame)=>`<span class="pf-avx"><span class="pf-ph">${httpsUrl(p.avatar)?`<img src="${esc(p.avatar)}" alt="">`:esc((p.name||"?").charAt(0).toUpperCase())}</span>${frame?MARCO(theme):""}</span>`;
let pfN=0;
const pfMedal=(b,l,size)=>bdIcon(b,l,size).replace(/md-/g,`pf${++pfN}-`);
/* insignias por juego: en la lista de elegidas van como «g:Nombre del juego» */
const pfGameMedal=(g,size)=>(g.fan?fanMedal:gameMedal)(g.h,esc(httpsUrl(g.i)||/^(img\/|data:image\/)/.test(g.i||"")?g.i:""),size).replace(/md-/g,`pf${++pfN}-`);
const pfGame=(p,id)=>id.startsWith("g:")?(p.games||[]).find(g=>g.n===id.slice(2)&&gameLevel(g.h)):id.startsWith("a:")?pfFans(p).find(a=>a.n===id.slice(2)):null;
/* insignias por artista: «a:Nombre» */
const pfFans=p=>(p.artists||[]).filter(a=>gameLevel(a.h)).map(a=>({...a,fan:true}));
const pfGameName=g=>g.fan?fanName(g.n,bdLang()):g.n;
const MOCK_PF={ok:true,name:"Luna",avatar:"",streak:34,flame:"purple",places:{week:{rank:2,minutes:3120},month:{rank:4,minutes:9860},total:{rank:3,minutes:21400}},badges:{minutes:{lvl:2},gamer:{lvl:3},founder:{lvl:1}},show:[],games:[{n:"Minecraft",h:264}],now:{game:"Minecraft"}};
/* mi perfil: lo local manda (se ve al momento); del servidor salen nombre, foto y puesto */
async function myProfile(){const[srv]=await Promise.all([api&&accLinked()?call("profile_view","-me"):null,BDG?null:loadBadges()]),o=srv&&srv.ok?srv:api?{}:{...MOCK_PF,name:"mochi"};
  const badges={};BADGES.forEach(b=>{const l=BDG?bdLevel(b.id):0;if(l)badges[b.id]={lvl:l,ts:Math.max(0,+BDG.earned[b.id+":"+l]||0)}});
  const rt=S.runtime||{},g=rt.game&&!rt.game.anon?rt.game:null,mu=rt.music,top=BDG&&(BDG.games||[])[0];
  return{ok:true,mine:true,name:o.name||S.config.rankName||t("pf_me"),avatar:o.avatar||"",streak:SK?SK.current:o.streak,places:o.places||null,badges,show:BDG?BDG.show:[],
    games:top?BDG.games.map(g=>({n:g.name,h:g.hours,i:g.icon})):o.games||[],artists:BDG&&BDG.artists?BDG.artists.map(a=>({n:a.name,h:a.hours,i:a.icon})):o.artists||[],now:g?{game:g.name,icon:g.icon}:mu&&mu.title?{song:mu.title,art:rt.cover}:null}}
/* mientras llegan los datos: la misma forma del perfil, en gris */
const sk=(w,h,r)=>`<i class="sk-b" style="width:${w};height:${h}px${r?";border-radius:"+r:""}"></i>`;
const pfSkeleton=()=>`<div class="pf-card"><div class="pf-in">${pfClose}<div class="pf-top"><span class="pf-avx">${sk("88px",88,"50%")}</span><div class="pf-skl">${sk("180px",28)}${sk("130px",13)}</div></div>
  <div class="pf-mid">${sk("62px",82,"30px")}<div class="pf-skl">${sk("120px",44)}${sk("130px",12)}</div><div class="pf-m pf-skl">${sk("110px",30)}${sk("110px",12)}</div></div>
  <div class="pf-glass pf-meds">${`<span>${sk("52px",52,"50%")}${sk("48px",10)}</span>`.repeat(6)}</div><div class="pf-glass pf-now">${`<div class="pf-g">${sk("40px",40,"9px")}<div class="pf-skl">${sk("70px",10)}${sk("110px",13)}</div></div>`.repeat(2)}</div>
  <div class="pf-bt">${sk("112px",38,"10px")}${sk("112px",38,"10px")}</div></div></div>`;
const preload=u=>httpsUrl(u)?Promise.race([new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=u}),new Promise(ok=>setTimeout(ok,1500))]):null;
async function openProfile(slug){pfPopClose();$("#dProfile").classList.remove("edit");$("#pfView").innerHTML=pfSkeleton();PFD=null;openD("#dProfile");
  const me=PF={slug};
  /* el esqueleto se ve siempre 2 s; el perfil entra desvaneciéndose por encima de él */
  const[p]=await Promise.all([(async()=>{const r=slug?(api?await call("profile_view",slug):MOCK_PF):await myProfile();if(r&&r.ok)await preload(r.avatar);return r})(),new Promise(ok=>setTimeout(ok,2000))]);
  if(PF!==me||!$("#dProfile").classList.contains("on"))return;
  if(!p||!p.ok){$("#pfView").innerHTML=`<div class="pf-in">${pfClose}<p>${t("pf_gone")}</p></div>`;return}
  const under=$("#pfView .pf-card");PF.p=p;renderProfile();
  const card=$("#pfView .pf-card");card.classList.add("pf-fade","pf-cascade");pfCount(card);under.classList.add("pf-under");$("#pfView").prepend(under);
  card.addEventListener("animationend",e=>{if(e.target===card){under.remove();card.classList.remove("pf-fade")}});setTimeout(()=>under.remove(),1300)}
const pfShine=(svg,l)=>`<span class="pf-ic${l>=3?" shine":""}">${svg}</span>`;
/* los días y los minutos suben desde 0 al abrir (no, si «Movimiento» está reducido) */
function pfCount(card){if(document.documentElement.dataset.motion==="reduced")return;
  [card.querySelector(".pf-d"),card.querySelector(".pf-m b")].forEach(el=>{if(!el)return;const node=el.firstChild,end=+node.textContent.replace(/\D/g,"");if(!end)return;
    const fmt=v=>el.tagName==="B"?v.toLocaleString(LOC()):v+" ",t0=Date.now()+300;node.textContent=fmt(0);
    /* con temporizador, no con requestAnimationFrame: así llega al valor final aunque la ventana no se esté dibujando */
    const step=()=>{const k=Math.min(1,Math.max(0,(Date.now()-t0)/1100));node.textContent=fmt(Math.round(end*(1-Math.pow(1-k,3))));if(k<1&&el.isConnected)setTimeout(step,30)};setTimeout(step,30)})}
function pfCard(p,look){const L=bdLang(),num=n=>Number(n).toLocaleString(LOC()),theme=look.theme;
  const have=BADGES.filter(b=>p.badges[b.id]),chosen=(look.show||[]).map(id=>have.find(b=>b.id===id)||(pfGame(p,id)&&{id,game:pfGame(p,id)})).filter(Boolean),list=(chosen.length?chosen:[...have].sort((a,b)=>p.badges[b.id].lvl-p.badges[a.id].lvl)).slice(0,6);
  const game=(x,k)=>`<div class="pf-g${k==="pf_listen"?" pf-music":""}">${pfImg(x.icon,x.name)}<div><small>${t(k)}${k==="pf_listen"?' <span class="pf-eq"><i></i><i></i><i></i><i></i></span>':""}</small><b>${esc(x.name)}</b></div></div>`,top=p.games&&p.games[0];
  const now=p.now?game({name:p.now.game||p.now.song,icon:p.now.game?p.now.icon:p.now.art},p.now.game?"pf_now":"pf_listen"):"",most=top?game({name:top.n+" · "+(top.h|0)+" h",icon:top.i},"pf_top1"):"";
  const rank=p.places&&p.places.week.rank,mins=p.places&&p.places.total.minutes,th=window.FLAME?FLAME.theme(theme):null;
  return`<div class="pf-card" style="--acc:${th?th.c[6]:"#ffae42"}">${window.FLAME?FLAME.bg(theme):""}<div class="pf-in">
  <div class="pf-top">${pfAvatar(p,theme,look.frame)}<div class="pf-n"><b>${esc(p.name)}</b>${rank?`<small>${t("pf_rank").replace("{n}",rank)}</small>`:""}</div></div>
  <div class="pf-mid">${p.streak!=null&&window.FLAME?`<span class="pf-fl">${FLAME.svg(theme,"pfc"+(++pfN))}</span><div><div class="pf-d">${p.streak} <em>${t("pf_dayw")}</em></div><small>${t("pf_streak")}</small></div>`:""}${mins?`<div class="pf-m"><b>${num(mins)}</b><small>${t("pf_mins")}</small></div>`:""}</div>
  ${list.length?`<div class="pf-glass pf-meds">${list.map(b=>b.game?`<button data-bd="${esc(b.id)}" title="${esc(pfGameName(b.game))}">${pfShine(pfGameMedal(b.game,54),gameLevel(b.game.h))}<b>${esc(pfGameName(b.game))}</b></button>`:`<button data-bd="${b.id}">${pfShine(pfMedal(b,p.badges[b.id].lvl,54),b.id!=="streak"&&b.steps.length>1?p.badges[b.id].lvl:0)}<b>${esc(b[L])}</b></button>`).join("")}</div>`:""}
  ${now||most?`<div class="pf-glass pf-now">${now}${most}</div>`:""}
  <div class="pf-bt"></div></div></div>`}
const pfLook=p=>({theme:p.mine?myTheme():p.theme||p.flame||flameColorFor(p.streak||1),frame:p.mine?S.config.profileFrame!==false:p.frame!==false,show:p.show});
function renderProfile(){const p=PF.p;PFD=null;pfPopClose();$("#dProfile").classList.remove("edit");$("#pfView").innerHTML=pfCard(p,pfLook(p));
  const mine=p.mine,url=mine?(PROF&&PROF.pub&&PROF.slug?SITE+"/u/"+PROF.slug:""):SITE+"/u/"+PF.slug,fr=!mine&&FR&&FR.friends.find(f=>f.slug===PF.slug);
  $("#pfView .pf-in").insertAdjacentHTML("afterbegin",pfClose);
  $("#pfView .pf-bt").innerHTML=(mine?`<button class="btn" data-pfedit>${t("pf_edit")}</button>`:fr&&fr.online?`<button class="btn" data-chat="${fr.fid}">${t("fr_msg")}</button>`:"")+(url?`<button class="btn ghost" data-copy="${esc(url)}">${t("pp_copy")}</button>`:"")}
/* menú de una insignia, como en la página web */
function pfPopClose(){const open=$("#dProfile .pf-pop");$$("#dProfile .pf-pop").forEach(x=>x.remove());$$("#pfView .pf-meds button").forEach(x=>x.classList.remove("sel"));return open}
function pfPop(btn){const id=btn.dataset.bd,old=pfPopClose();if(old&&old.dataset.id===id)return;
  const L=bdLang(),p=PF.p,g=pfGame(p,id),b=BADGES.find(x=>x.id===id),l=g?gameLevel(g.h):p.badges[id].lvl,ts=g?0:p.badges[id].ts,d=document.createElement("div");
  d.className="pf-pop";d.dataset.id=id;btn.classList.add("sel");
  d.innerHTML=g?`${pfGameMedal(g,64)}<b>${esc(pfGameName(g))}</b><small>${LEVELS[L][l-1]}</small><p>${g.h|0} h</p>`:`${pfMedal(b,l,64)}<b>${esc(b[L])}</b>${b.id!=="streak"&&b.steps.length>1?`<small>${LEVELS[L][l-1]||""}</small>`:""}<p>${needText(b.id,L,b.steps[l-1]||b.steps[b.steps.length-1])}</p>${ts>1e6?`<small>${t("pf_won").replace("{d}",bdDate(ts))}</small>`:""}`;
  $("#dProfile").appendChild(d);const r=btn.getBoundingClientRect(),box=$("#dProfile").getBoundingClientRect(),z=box.width/$("#dProfile").offsetWidth||1,w=d.offsetWidth,h=d.offsetHeight;
  d.style.left=Math.max(8,Math.min($("#dProfile").offsetWidth-w-8,(r.left+r.width/2-box.left)/z-w/2))+"px";
  d.style.top=Math.max(8,Math.min($("#dProfile").offsetHeight-h-8,(r.bottom-box.top)/z+8))+"px"}
/* personalizar: tema (fondo + llama + marco) e insignias, con vista previa */
function pfEdit(){PFD={theme:myTheme(),frame:S.config.profileFrame!==false,show:[...(BDG?BDG.show:[])]};$("#dProfile").classList.add("edit");renderEdit()}
function renderEdit(){const L=bdLang(),p=PF.p,days=window.FLAME?FLAME.days():0,keep=($("#pfView .pf-edr")||{}).scrollTop||0;
  const tiles=(window.FLAME?FLAME.themes():[]).map(x=>{const lk=x.d>days,on=x.id===PFD.theme;return`<button class="pf-tt${on?" on":""}${lk?" lk":""}" data-pfth="${x.id}"${lk?" disabled":""}><span class="th">${FLAME.bg(x.id,0)}${pfAvatar(p,x.id,true)}${lk?'<i>🔒</i>':""}</span><b>${t("th_"+x.id)}</b><small>${on?t("pf_inuse"):lk?t("pf_day").replace("{n}",x.d):t("pf_use")}</small></button>`}).join("");
  const own=BADGES.filter(b=>p.badges[b.id]).map(b=>{const i=PFD.show.indexOf(b.id);return`<button class="pf-bs${i<0?"":" on"}" data-pick="${b.id}">${pfMedal(b,p.badges[b.id].lvl,40)}<small>${esc(b[L])}</small>${i<0?"":`<i>${i+1}</i>`}</button>`}).join("");
  const picks=list=>list.map(g=>{const id=(g.fan?"a:":"g:")+g.n,i=PFD.show.indexOf(id);return`<button class="pf-bs${i<0?"":" on"}" data-pick="${esc(id)}" title="${esc(pfGameName(g))}">${pfGameMedal(g,40)}<small>${esc(g.n)}</small>${i<0?"":`<i>${i+1}</i>`}</button>`}).join(""),games=picks((p.games||[]).filter(g=>gameLevel(g.h))),fans=picks(pfFans(p));
  $("#pfView").innerHTML=`<div class="pf-edl"><h5>${t("pf_see")}</h5>${pfCard(p,PFD)}<div class="pf-edb"><button class="btn" data-pfsave>${t("pf_save")}</button><button class="btn ghost" data-pfcancel>${t("pf_cancel")}</button></div></div>
  <div class="pf-edr">${pfClose}<h5>${t("pf_theme")}</h5><div class="pf-tts">${tiles}</div>
  <div class="row"><div class="l"><label>${t("pf_frame")}</label><small>${t("pf_frame_d")}</small></div><label class="switch"><input type="checkbox" data-pfframe${PFD.frame?" checked":""}><i></i></label></div>
  <h5>${t("pf_pick")} <em>${PFD.show.length} / 6</em></h5><div class="pf-bss">${own||`<p class="d">${t("bd_d")}</p>`}</div>${games?`<h5 class="pf-gh">${t("bd_games")}</h5><div class="pf-bss">${games}</div>`:""}${fans?`<h5 class="pf-gh">${t("bd_artists")}</h5><div class="pf-bss">${fans}</div>`:""}</div>`;
  $("#pfView .pf-edr").scrollTop=keep}
async function pfSave(){const bg=window.FLAME?FLAME.theme(PFD.theme).bg:"normal",patch={flameColor:PFD.theme,cardBg:bg,profileFrame:PFD.frame};
  Object.assign(S.config,patch);if(BDG)BDG.show=PFD.show;PF.p.show=PFD.show;
  if(api){await call("set_config",patch);await call("badge_show",PFD.show)}if(window.FLAME)FLAME.render();renderBadges();toast(t("done"));renderProfile()}
function pfClick(e){const el=s=>e.target.closest(s);let x;
  if((x=el("[data-bd]"))&&!PFD)return pfPop(x);
  if(!el(".pf-pop"))pfPopClose();
  if(el("[data-pfx]")||e.target.id==="dProfile")return $("#dProfile").classList.remove("on");
  if((x=el("[data-copy]")))return copyText(x.dataset.copy);
  if((x=el("[data-chat]")))return openChat(x.dataset.chat);
  if(el("[data-pfedit]"))return pfEdit();
  if(el("[data-pfcancel]"))return renderProfile();
  if(el("[data-pfsave]"))return pfSave();
  if((x=el("[data-pfth]"))){PFD.theme=x.dataset.pfth;return renderEdit()}
  if((x=el("[data-pick]"))){const id=x.dataset.pick;if(PFD.show.includes(id))PFD.show=PFD.show.filter(v=>v!==id);else if(PFD.show.length>=6)return toast(t("bd_full"));else PFD.show.push(id);return renderEdit()}}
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
    if((x=el("[data-askshare]"))){S.config.shareAsked=true;call("set_config",{shareAsked:true});if(x.dataset.askshare)frSet(await friends("share",{share:true,sg:true,sm:true,st:true}));return renderFriends()}
    if((x=el("[data-copy]")))return copyText(x.dataset.copy);
    if(el("[data-add]"))return openFriends("add");
    if((x=el("[data-menu]"))){const id=x.dataset.menu,open=frMenu!==id,old=$$(".fr-menu");frMenu=open?id:"";
      const paint=()=>{frFresh=frMenu;renderFriends();frFresh=""};
      if(!open&&old.length){old.forEach(m=>m.classList.add("out"));return void setTimeout(paint,180)}return paint()}
    if((x=el("[data-chat]")))return openChat(x.dataset.chat);
    if((x=el("[data-pf]"))){$("#dFriends").classList.remove("on");return openProfile(x.dataset.pf)}
    if(el("[data-send]")){const code=$("#frTheir").value.trim();if(code&&frSet(await friends("add",{code}))){pendingCode="";$("#frTheir").value="";toast(t("fr_sent"))}return}
    if((x=el("[data-fr]"))){const op=x.dataset.fr,fid=x.dataset.fid,f=FR.friends.find(y=>y.fid===fid),go=async()=>{frSet(await friends(op,{fid,on:!!x.dataset.on}))};
      if((op==="remove"||op==="block")&&f)return confirmBox(t(op==="block"?"fr_block_q":"fr_del_q").replace("{n}",f.name),go);return go()}};
  $("#frCard").addEventListener("click",act);$("#frDlg").addEventListener("click",act);
  $("#drawer").addEventListener("change",setShare);$("#btnSettings").addEventListener("click",()=>loadSocial().then(renderShare));
  $("#dProfile").addEventListener("click",pfClick);
  /* Esc cierra primero el menú de la insignia; otro Esc, el perfil (atajo general) */
  addEventListener("keydown",e=>{if(e.key==="Escape"&&pfPopClose())e.stopImmediatePropagation()},true);
  $("#dProfile").addEventListener("change",e=>{if(e.target.dataset.pfframe!==undefined){PFD.frame=e.target.checked;renderEdit()}});
  const me=$("#bdProfile");if(me)me.onclick=()=>openProfile("");
  $("#chat").addEventListener("click",e=>{const q=e.target.closest("[data-q]");if(q)chatSend(+q.dataset.q);if(e.target.closest("#chatX")){$("#chat").classList.remove("on");clearInterval(chatT);CHAT=null;chatFocus()}if(e.target.closest("#chatSend"))chatSendText()});
  $("#chatIn").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();chatSendText()}});document.addEventListener("visibilitychange",chatFocus);
  setInterval(()=>{if(!document.hidden&&$("#frCard").offsetParent)loadSocial(true)},30000)}
