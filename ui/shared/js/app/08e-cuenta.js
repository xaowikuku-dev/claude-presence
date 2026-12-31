/* Cuenta de Discord: Tus PCs, Perfil público, historial por PC y resumen semanal */
let ACC=null,PROF=null,accAt=0,GPC="me";
const accLinked=()=>!!(S.config&&S.config.rankJoined&&S.config.rankName);
const account=(what,extra)=>call("account",what,extra||{});
const MOCK_ACC={linked:true,time:Math.floor(Date.now()/1000),pcs:[{n:1,me:false,last:Math.floor(Date.now()/1000)-86400,minutes:8200,games:[{name:"ROBLOX",seconds:194400,sessions:18},{name:"Fortnite",seconds:111600,sessions:9},{name:"Minecraft",seconds:39600,sessions:4}]},{n:2,me:true,last:Math.floor(Date.now()/1000),minutes:2140,games:null}]};
const MOCK_PROF={linked:true,slug:"mochi",pub:true,photo:true,rank:true,streak:true,badges:true,home:true};
async function loadAccount(force){if(!accLinked()){ACC=PROF=null;renderAccount();return}
  if(!force&&Date.now()-accAt<20000){renderAccount();return}accAt=Date.now();
  if(api){const[a,p]=await Promise.all([account("get"),account("profile")]);ACC=a;PROF=p;if(a&&a.off){S.config.rankJoined=false;S.config.rankName="";rkCard();bindFields()}}else{ACC=MOCK_ACC;PROF=MOCK_PROF}
  renderAccount();renderGameStats()}
function renderAccount(){const pc=$("#pcBody"),pp=$("#ppBody");if(!pc||!pp)return;
  const login=`<button class="btn rk-dc" data-login>${t("rk_login")}</button>`,linked=accLinked();
  $("#pcGames").hidden=!linked;$("#ppSwW").hidden=!(linked&&PROF&&PROF.linked);$("#pcSent").hidden=true;
  if(!linked){pc.innerHTML=`<p class="d">${t("pc_login_d")}</p>${login}<small class="hint">${t("pc_sent_d")}</small>`;pp.innerHTML=login}
  else{
    if(!ACC||!ACC.linked)pc.innerHTML=`<p class="d">${t(ACC?"pc_login_d":"rk_off")}</p>${ACC?login:""}`;
    else{const now=ACC.time||Date.now()/1000;
      pc.innerHTML=ACC.pcs.map(p=>{const on=p.me||now-p.last<900;return`<div class="pc-row"><div class="gt"><b>PC ${p.n}${p.me?` <span class="chip">${t("pc_this")}</span>`:""}</b><small class="${on?"on":""}">${on?"● "+t("pc_active"):t("pc_last").replace("{t}",fmtAgo(p.last))}</small></div><span class="mn">${rkMin(p.minutes)}</span>${p.me?"":`<button class="btn ghost sm" data-off="${p.n}">${t("pc_off")}</button>`}</div>`}).join("")}
    if(!PROF||!PROF.linked)pp.innerHTML=`<p class="d">${t(PROF?"pp_need":"rk_off")}</p>${PROF?login:""}`;
    else{$("#ppPub").checked=PROF.pub;
      const url="https://claude-presence.willig.workers.dev/u/"+PROF.slug,row=(k,l)=>`<div class="row"><label>${t(l)}</label><label class="switch"><input type="checkbox" data-pp="${k}"${PROF[k]?" checked":""}><i></i></label></div>`;
      pp.innerHTML=PROF.pub?`<div class="pp-link"><input readonly value="${esc(url.replace("https://",""))}"><button class="btn sm" data-copy="${esc(url)}">${t("pp_copy")}</button><button class="btn ghost sm" data-open="${esc(url)}">${t("pp_open")}</button></div>${row("photo","pp_photo")}${row("rank","pp_rank")}${row("streak","pp_streak")}${row("badges","pp_badges")}<div class="row"><div class="l"><label>${t("pp_app")}</label><small>${t("pp_app_d")}</small></div><label class="switch"><input type="checkbox" data-app${S.config.profileApp?" checked":""}><i></i></label></div><div class="row"><div class="l"><label>${t("pp_games")}</label><small>${t("pp_games_d")}</small></div><label class="switch"><input type="checkbox" data-games${S.config.profileGames?" checked":""}><i></i></label></div><div class="row"><div class="l"><label>${t("pp_artists")}</label><small>${t("pp_artists_d")}</small></div><label class="switch"><input type="checkbox" data-artists${S.config.profileArtists?" checked":""}><i></i></label></div>${row("home","pp_home")}<small class="hint">${t("pp_note")}</small>`:""}}
  $$("[data-login]").forEach(b=>b.onclick=rkLogin)}
async function setProfile(patch){const r=api?await account("setProfile",patch):Object.assign(MOCK_PROF,patch);if(!r||!r.linked){toast(t("rk_err"));renderAccount();return}PROF=r;renderAccount();const s=api&&await call("get_state");if(s)S.config=s.config}
/* historial de juegos: «Todas», PC 1, PC 2… La PC activa usa sus datos locales */
function pcView(local){const el=$("#gPc");if(!el)return null;const pcs=ACC&&ACC.linked?ACC.pcs:[];
  el.hidden=pcs.length<2;if(el.hidden){GPC="me";return null}
  const me=pcs.find(p=>p.me),cur=GPC==="me"&&me?String(me.n):GPC;
  el.innerHTML=[["all",t("pc_all")],...pcs.map(p=>[String(p.n),(p.me?"● ":"")+"PC "+p.n])].map(x=>`<button class="opt${x[0]===cur?" on":""}" data-pc="${x[0]}">${x[1]}</button>`).join("");
  if(GPC==="me"||(me&&cur===String(me.n))||!local)return null;
  const mine=local.top.map(x=>({name:x.name,icon:x.icon,totalSeconds:x.totalSeconds,sessions:x.sessions})),sum=new Map();
  const add=list=>(list||[]).forEach(g=>{const k=g.name.toLowerCase(),o=sum.get(k),sec=g.totalSeconds??g.seconds;if(o){o.totalSeconds+=sec;o.sessions+=g.sessions;o.icon=o.icon||g.icon}else sum.set(k,{name:g.name,icon:g.icon||"",totalSeconds:sec,sessions:g.sessions})});
  if(GPC==="all"){add(mine);pcs.filter(p=>!p.me).forEach(p=>add(p.games))}else add((pcs.find(p=>String(p.n)===GPC)||{}).games);
  const top=[...sum.values()].sort((a,b)=>b.totalSeconds-a.totalSeconds).map(x=>({...x,periodSeconds:x.totalSeconds,icon:x.icon||(mine.find(m=>m.name.toLowerCase()===x.name.toLowerCase())||{}).icon||""}));
  return{top,recent:top,total:top.reduce((a,x)=>a+x.totalSeconds,0)}}
/* resumen de la semana pasada */
async function openWeek(){const w=api?await call("get_week"):{from:"2026-12-21",to:"2026-12-27",days:[7200,5400,10800,4500,9000,17400,11700],total:66000,prev:58200,game:{name:"Minecraft",seconds:24300,icon:"img/demo/minecraft.png"},streak:12,shield:true};if(!w)return;
  const r=accLinked()?(api?await account("week"):{rank:2,prevRank:3,toFirst:140}):null,day=s=>{const[y,m,d]=s.split("-");return new Date(y,m-1,d).toLocaleDateString(LOC(),{day:"numeric",month:"long"})};
  const max=Math.max(1,...w.days),diff=w.total-w.prev,rank=r&&r.rank;
  $("#wkRange").textContent=t("wk_range").replace("{a}",day(w.from)).replace("{b}",day(w.to));
  $("#wkBody").innerHTML=`<div class="wk-top"><div><small>${t("wk_time")}</small><b class="wk-total">${fmtDur(w.total)}</b><small>${t(diff>=0?"wk_more":"wk_less").replace("{t}",fmtDur(Math.abs(diff)))}</small></div><div class="wk-bars">${w.days.map((s,i)=>`<div class="${s===max?"top":""}" title="${fmtDur(s)}"><i style="height:${Math.max(4,Math.round(s/max*84))}px"></i>${t("wk_days").split(",")[i]}</div>`).join("")}</div></div>
  <div class="wk-cards"><div><small>${t("wk_game")}</small>${w.game?`<div class="wk-game"><span class="gi">${gIcon(w.game.icon,w.game.name)}</span><span><b>${esc(w.game.name)}</b><small>${fmtDur(w.game.seconds)}</small></span></div>`:`<b>—</b>`}</div>
  <div>${rank?`<small>Top Minutos</small><b>#${rank}${r.prevRank&&r.prevRank!==rank?` <span class="chip">${r.prevRank>rank?"▲ "+(r.prevRank-rank):"▼ "+(rank-r.prevRank)}</span>`:""}</b><small>${rank===1?t("rk_first"):t("wk_gap").replace("{n}",rkMin(r.toFirst))}</small>`:`<small>${t("wk_streak")}</small><b>🔥 ${w.streak}</b><small>${t("wk_streak_d")}</small>`}</div></div>
  ${w.shield?`<div class="sk-sh on" style="margin:0 0 16px">${SHIELD(true,"Wk")}<div><b>${t("sh_week")}</b><small>${t("sh_ready_d")}</small></div></div>`:""}
  <div class="btns"><button class="btn" id="wkShare">${t("wk_share")}</button><button class="btn ghost" id="wkTop">${t("rk_open")}</button></div>`;
  $("#wkShare").onclick=()=>{$("#dWeek").classList.remove("on");go("adv");setTimeout(()=>$("#btnShare").click(),900)};
  $("#wkTop").onclick=()=>{$("#dWeek").classList.remove("on");openRank("week")};
  openD("#dWeek")}
function accWire(){$("#gPc").onclick=e=>{const b=e.target.closest("[data-pc]");if(!b)return;const me=ACC.pcs.find(p=>p.me);GPC=me&&b.dataset.pc===String(me.n)?"me":b.dataset.pc;renderGameStats()};
  $("#ppPub").onchange=e=>setProfile({pub:e.target.checked});
  $("#ppBody").addEventListener("change",e=>{const k=e.target.dataset.pp;if(k)setProfile({[k]:e.target.checked});if(e.target.dataset.app!==undefined){S.config.profileApp=e.target.checked;call("set_config",{profileApp:e.target.checked})}if(e.target.dataset.games!==undefined){S.config.profileGames=e.target.checked;call("set_config",{profileGames:e.target.checked})}if(e.target.dataset.artists!==undefined){S.config.profileArtists=e.target.checked;call("set_config",{profileArtists:e.target.checked})}});
  $("#ppBody").addEventListener("click",async e=>{const c=e.target.closest("[data-copy]"),o=e.target.closest("[data-open]");if(c){try{await navigator.clipboard.writeText(c.dataset.copy);toast(t("copied"))}catch(x){}}if(o)call("open_url",o.dataset.open)});
  $("#pcBody").addEventListener("click",e=>{const b=e.target.closest("[data-off]");if(b)confirmBox(t("pc_off_q").replace("{n}",b.dataset.off),async()=>{const r=await account("disconnect",{n:Number(b.dataset.off)});if(r&&r.ok){toast(t("done"));loadAccount(true)}else toast(t("rk_err"))})});
  $('[data-k="syncGames"]').addEventListener("change",()=>setTimeout(()=>call("sync_games"),900))}
