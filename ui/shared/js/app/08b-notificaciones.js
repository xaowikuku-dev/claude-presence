/* campana: historial que guarda la app; aquí solo se pinta y se marca como leído */
let NTF=[],ntfRev=-1;
const NTF_SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const NTF_UP=NTF_SVG('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),NTF_CLOCK=NTF_SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
function ntfCount(n){const b=$("#bellN");b.hidden=!n;b.textContent=n>9?"9+":n}
async function ntfSync(s){if(!s||!api)return;ntfCount(s.unread);if(s.rev===ntfRev)return;const r=await call("get_notifications");if(r){NTF=r.items;ntfRev=r.rev;ntfRender();ntfShield()}}
/* al volver tras un día salvado se dice también en pantalla, una vez */
let ntfSh="";
function ntfShield(){const x=NTF.find(y=>y.kind==="shield"&&!y.read);if(!x||x.id===ntfSh||document.hidden)return;ntfSh=x.id;const v=ntfView(x);toast(v.h+". "+v.p,6000)}
function ntfAgo(ts){const m=Math.floor((Date.now()/1000-ts)/60);return m<1?t("ntf_now"):m<60?t("ntf_ago_m").replace("{n}",m):m<1440?t("ntf_ago_h").replace("{n}",Math.floor(m/60)):t("ntf_ago_d").replace("{n}",Math.floor(m/1440))}
function ntfView(x){const d=x.data||{},img=u=>httpsUrl(u)||/^img\//.test(u||"")?`<img src="${esc(u)}" alt="" onerror="this.remove()">`:"";
  if(x.kind==="streak")return{ic:window.FLAME?FLAME.svg(d.color,"ntf"+x.t+d.days):"",h:d.days===1?t("ntf_streak1"):t("ntf_streak").replace("{n}",d.days),p:t("ntf_streak_d")};
  if(x.kind==="shield")return{ic:SHIELD(true,"n"+x.t),h:t("ntf_shield"),p:(d.ago===1?t("ntf_shield_y"):t("ntf_shield_d").replace("{d}",dayName((new Date(d.day+"T00:00Z").getUTCDay()+6)%7)))+" "+t(d.days===1?"ntf_shield_1":"ntf_shield_n").replace("{n}",d.days)};
  if(x.kind==="rank"){const n=d.name||t("ntf_rank_anon");return{cls:" round",ic:`<span style="grid-area:1/1">${esc(d.name?d.name.charAt(0).toUpperCase():"?")}</span>${img(d.avatar)}`,h:t("ntf_rank").replace("{n}",n),p:t("ntf_rank_d").replace("{p}",d.rank)}}
  if(x.kind==="week")return{ic:NTF_SVG('<path d="M6 20V11M12 20V4M18 20v-6"/>'),h:t("ntf_week"),p:t(d.rank?"ntf_week_r":"ntf_week_d").replace("{t}",fmtDur(d.seconds)).replace("{p}",d.rank)};
  if(x.kind==="minutes")return{ic:NTF_CLOCK,h:t("ntf_min").replace("{n}",Number(d.minutes).toLocaleString(LOC())),p:t("ntf_min_d")};
  if(x.kind==="badge"){const b=BADGES.find(y=>y.id===d.badge);if(b){const L=bdLang(),name=b[L]+(b.id!=="streak"&&b.steps.length>1?" · "+LEVELS[L][d.lvl-1]:b.id==="streak"?" · "+b.steps[d.lvl-1]+" "+t("bd_u_streak"):"");
    return{ic:b.id==="streak"?(window.FLAME?FLAME.svg(flameColorFor(b.steps[d.lvl-1]),"ntfb"+x.t+d.lvl):""):medal(b,d.lvl,34),h:t("ntf_badge").replace("{n}",name),p:t("ntf_badge_d")}}}
  if(x.kind==="game")return{ic:`<span style="grid-area:1/1">${esc((d.game||"?").charAt(0))}</span>${img(d.icon)}`,h:t("ntf_game").replace("{n}",d.hours).replace("{g}",d.game),p:t("ntf_game_d")};
  if(x.kind==="chat")return{cls:" round",ic:`<span style="grid-area:1/1">${esc((d.name||"?").charAt(0).toUpperCase())}</span>`,h:t("ntf_chat").replace("{n}",d.name),p:t("ntf_chat_d")};
  return{ic:NTF_UP,h:t(x.kind==="updated"?"ntf_updated":"ntf_update").replace("{v}",d.version),p:t(x.kind==="updated"?"ntf_updated_d":"ntf_update_d")}}
function ntfRender(){const box=$("#ntfList");if(!box)return;
  box.innerHTML=NTF.length?NTF.map((x,i)=>{const v=ntfView(x);return`<button class="ntf-row${x.read?"":" new"}" data-i="${i}"><span class="ntf-ic${v.cls||""}">${v.ic}</span><span class="ntf-tx"><b>${esc(v.h)}</b><small>${esc(v.p)}</small><small>${ntfAgo(x.t)}</small></span><i></i></button>`}).join(""):`<p>${t("ntf_empty")}</p>`;
  $("#ntfAll").hidden=!NTF.some(x=>!x.read)}
function ntfOpen(on){$("#ntf").classList.toggle("on",on);$("#btnBell").setAttribute("aria-expanded",on);if(on){connOpen(false);ntfRender()}}
function ntfRead(id){NTF.forEach(x=>{if(id===null||x.id===id)x.read=true});ntfCount(NTF.filter(x=>!x.read).length);ntfRender();call("read_notifications",id)}
function ntfWire(){
  $("#btnBell").onclick=e=>{e.stopPropagation();$("#ghPop").classList.remove("on");ntfOpen(!$("#ntf").classList.contains("on"))};
  $("#ntf").addEventListener("click",e=>{e.stopPropagation();const r=e.target.closest("[data-i]");if(!r)return;const x=NTF[+r.dataset.i];ntfRead(x.id);
    if(x.kind==="chat"){ntfOpen(false);go("status");loadSocial(true).then(()=>openChat((x.data||{}).fid))}if(x.kind==="update"){ntfOpen(false);versionClick()}if(x.kind==="updated"){ntfOpen(false);openNews()}if(x.kind==="week"){ntfOpen(false);openWeek()}if(x.kind==="badge"){ntfOpen(false);go("status");setTimeout(()=>$("#bdCard").scrollIntoView({behavior:"smooth",block:"nearest"}),300)}});
  $("#ntfAll").onclick=()=>ntfRead(null);
  document.addEventListener("click",()=>ntfOpen(false));$("#live").addEventListener("click",()=>ntfOpen(false));$("#ghours").addEventListener("click",()=>ntfOpen(false));
  addEventListener("keydown",e=>{if(e.key==="Escape")ntfOpen(false)})}
/* solo copia de desarrollo (#demo,notif) */
function ntfDemo(){const n=Math.floor(Date.now()/1000);NTF=[
  {id:"1",kind:"streak",t:n-120,read:false,data:{days:12,color:"blue"}},{id:"2",kind:"rank",t:n-3600,read:false,data:{rank:3,name:"kaito",avatar:""}},
  {id:"6",kind:"shield",t:n-5000,read:false,data:{day:"2027-01-06",ago:1,days:11}},
  {id:"3",kind:"update",t:n-7200,read:false,data:{version:"2.1.0"}},{id:"4",kind:"minutes",t:n-90000,read:true,data:{minutes:600}},
  {id:"5",kind:"game",t:n-200000,read:true,data:{game:"Minecraft",icon:"img/demo/minecraft.png",hours:5}}];ntfCount(4);ntfRender()}
