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

/* ---------- estadísticas ---------- */
function lineChart(u,rng,mx,n){const W=100,H=100,top=14,pts=u.series.map((p,i)=>[n>1?i/(n-1)*W:W/2,H-(p.seconds/mx)*(H-top)]);
  const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join(" ");
  const dots=pts.map((p,i)=>{const s=u.series[i],pk=i===u.peak;return (pk||n<=14)?`<i class="ld${pk?" pk":""}${s.today?" td":""}" style="left:${p[0]}%;top:${p[1]}%" title="${P().esc(cap(pointName(s,rng)))} · ${dur(s.seconds)}"></i>`:""}).join("");
  const pk=pts[u.peak],ps=u.series[u.peak];
  const tip=ps&&ps.seconds?`<span class="ltip" style="left:${pk[0]}%;top:${pk[1]}%">${P().esc(cap(pointName(ps,rng)))} · ${dur(ps.seconds)}</span>`:"";
  const labs=u.series.map((p,i)=>`<small style="left:${pts[i][0]}%">${label(p,rng,i,n)}</small>`).join("");
  return `<div class="lplot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#lg)"/><path d="${d}" fill="none" stroke="#f4f4f5" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>${dots}${tip}</div><div class="llabs">${labs}</div>`}
function renderStats(){if(!$("#uRange"))return;const u=U,rng=(u&&u.range)||P().S().config.usageRange||"week";
  $$("#uRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng));
  if(!u){return}
  ["#uTiles","#uChart","#uGames","#uArtists"].forEach(x=>window.FPSK&&FPSK.skDone(x));
  const pct=u.prevSeconds>0?Math.round((u.presenceSeconds-u.prevSeconds)/u.prevSeconds*100):null;
  const lead=u.artists[0];
  $("#uTiles").innerHTML=`<div class="ut"><small>${T("us_presence")}</small><b class="g">${u.presenceSeconds?dur(u.presenceSeconds):"0 min"}</b>${pct===null?"":`<em>${T("us_vs_prev",{p:(pct>0?"+":"")+pct+"%"})}</em>`}</div>
   <div class="ut"><small>${T("us_games")}</small><b>${u.gamesCount}</b><em>${u.gamesCount?dur(u.gamesTotal):""}</em></div>
   <div class="ut"><small>${T("us_songs")}</small><b class="p">${u.plays}</b><em>${lead?T("us_plays_lead",{a:P().esc(lead.name)}):""}</em></div>
   <div class="ut"><small>${T("us_streak")}</small><b class="y">${u.streak.current===1?T("us_day1"):T("us_days",{n:u.streak.current})}</b><em>${T("us_streak_d")}</em></div>`;
  $("#uChartT").textContent=T("us_chart")+" "+T(rng==="year"||rng==="total"?"us_chart_month":"us_chart_day");
  const mx=Math.max(1,...u.series.map(p=>p.seconds)),n=u.series.length;
  $("#uChart").className="uchart line";
  $("#uChart").innerHTML=u.presenceSeconds?lineChart(u,rng,mx,n):`<p class="gempty">${T("us_empty_chart")}</p>`;
  const gi=(url,name)=>/^(https:\/\/|data:image\/|img\/demo\/)/.test(url||"")?`<img src="${P().esc(url)}" alt="" onerror="this.remove()">`:P().esc((name||"?").trim().charAt(0).toUpperCase());
  $("#uGames").innerHTML=u.games.length?u.games.slice(0,5).map(g=>`<div class="glist big"><div class="gi">${gi(g.icon,g.name)}</div><div class="gt"><b>${P().esc(g.name)}</b><small>${g.sessions} ${T(g.sessions===1?"g_session":"g_sessions")}</small></div><div class="gr"><span class="gh2">${dur(g.seconds)}</span></div></div>`).join(""):`<p class="gempty">${T("us_empty_g")}</p>`;
  $("#uArtists").innerHTML=u.artists.length?u.artists.slice(0,5).map(a=>`<div class="glist big"><div class="gi round">${a.img&&/^data:image\//.test(a.img)?`<img src="${P().esc(a.img)}" alt="">`:P().esc((a.name||"?").charAt(0).toUpperCase())}</div><div class="gt"><b>${P().esc(a.name)}</b><small>${a.plays===1?P().t("mus_play"):T("us_plays_n",{n:a.plays})}</small></div><div class="gr"><span class="gh2 pk">${dur(a.seconds)}</span></div></div>`).join(""):`<p class="gempty">${T("us_empty_a")}</p>`;
  $$("#shRange [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===rng))}
async function load(rng){const k=++rangeBusy,api=P().api(),r=api?await P().call("get_usage",rng):mockUsage(rng||P().S().config.usageRange||"week");
  if(k!==rangeBusy||!r)return;U=r;P().S().config.usageRange=r.range;renderStats();if($("#dShare").classList.contains("on"))drawShare()}
function mockUsage(rng){const n=rng==="month"?30:rng==="year"?12:rng==="total"?14:7,now=new Date(),s=[];
  for(let i=n-1;i>=0;i--){const d=new Date(now);if(n===12||n===14)d.setMonth(d.getMonth()-i,15);else d.setDate(d.getDate()-i);
    const k=(n===12||n===14)?d.toISOString().slice(0,7):d.toISOString().slice(0,10);s.push({key:k,seconds:Math.round(3600*(1.5+((i*37)%7)*1.1)),today:i===0})}
  const pk=s.reduce((a,p,i)=>p.seconds>s[a].seconds?i:a,0),tot=s.reduce((a,p)=>a+p.seconds,0);
  const art=(n,h)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="hsl(${h},65%,52%)"/><text x="32" y="43" text-anchor="middle" font-family="Segoe UI" font-weight="700" font-size="30" fill="#fff">${n}</text></svg>`);
  return{range:rng,start:s[0].key,end:s[n-1].key,presenceSeconds:tot,prevSeconds:Math.round(tot*.89),series:s,peak:pk,
   games:[["Counter-Strike 2",11,50700,30],["Hollow Knight: Silksong",5,24000,350],["ROBLOX",2,7800,210]].map(g=>({name:g[0],sessions:g[1],seconds:g[2],icon:art(g[0][0],g[3])})),gamesTotal:82500,gamesCount:6,
   artists:[["IVE",171,39720,200],["aespa",149,35280,270],["NewJeans",40,9060,160]].map(a=>({name:a[0],plays:a[1],seconds:a[2],img:art(a[0][0],a[3])})),musicTotal:84000,plays:412,streak:{current:9,best:12}}}

/* ---------- Compartir resumen (imagen dibujada en el PC con canvas) ---------- */
const loadImg=u=>new Promise(res=>{if(!u||!/^(https:\/\/|data:image\/|img\/)/.test(u))return res(null);const i=new Image();let done=false;const f=v=>{if(!done){done=true;res(v)}};
  i.crossOrigin="anonymous";i.onload=()=>f(i);i.onerror=()=>f(null);setTimeout(()=>f(null),2500);i.src=u});
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const hue=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return h};
function niceMax(sec){const u=sec<3600*1.5?60:3600,v=sec/u,steps=[1,2,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100,150,200,300,500],m=steps.find(x=>x>=v)||Math.ceil(v);return{unit:u,max:m*u}}
let drawTok=0;
async function drawShare(){const u=U;if(!u)return;const tok=++drawTok,cfg=P().S().config,hideG=!!cfg.shareHideGames,hideA=!!cfg.shareHideArtists,showSk=cfg.shareStreak!==false;
  const games=u.games.slice(0,3),arts=u.artists.slice(0,3);
  const [gi,ai,logo]=await Promise.all([Promise.all(games.map(g=>hideG?null:loadImg(g.icon))),Promise.all(arts.map(a=>hideA?null:loadImg(a.img))),loadImg("img/logo.png")]);
  if(tok!==drawTok)return;
  const W=750,M=24,pad=40,row=84,empty=!u.presenceSeconds&&!games.length&&!arts.length;
  const H=pad+84+26+96+34+200+(games.length?58+games.length*row:0)+(arts.length?58+arts.length*row:0)+70;
  const cv=$("#shCanvas"),S=2;cv.width=(W+M*2)*S;cv.height=(H+M*2)*S;const c=cv.getContext("2d");c.scale(S,S);
  const F=(w,sz)=>`${w} ${sz}px "Segoe UI",system-ui,sans-serif`;
  c.fillStyle="#0f0f11";c.fillRect(0,0,W+M*2,H+M*2);rr(c,M,M,W,H,36);c.fillStyle="#1b1b1e";c.fill();c.lineWidth=1.5;c.strokeStyle="#2d2d32";c.stroke();
  c.save();c.translate(M,M);let y=pad;
  /* cabecera */
  if(logo){c.save();rr(c,pad,y,56,56,13);c.clip();c.drawImage(logo,pad,y,56,56);c.restore()}
  const rng=u.range,d1=dayOf(u.start),d2=dayOf(u.end),L=loc();
  const opt={day:"numeric",month:"short"};let sub;
  if(rng==="today")sub=d2.toLocaleDateString(L,{...opt,year:"numeric"});
  else if(rng==="total")sub=cap(d1.toLocaleDateString(L,{month:"short",year:"numeric"}))+" – "+cap(d2.toLocaleDateString(L,{month:"short",year:"numeric"}));
  else sub=d1.toLocaleDateString(L,d1.getFullYear()===d2.getFullYear()&&d1.getMonth()===d2.getMonth()?{day:"numeric"}:opt)+" – "+d2.toLocaleDateString(L,{...opt,year:"numeric"});
  c.fillStyle="#ececef";c.font=F("700",26);c.textBaseline="alphabetic";c.fillText(T("sh_title_"+rng),pad+72,y+25);c.fillStyle="#8c8c95";c.font=F("400",17);c.fillText(sub.replace(/\./g,""),pad+72,y+52);
  y+=84+26;
  /* cifras */
  c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("us_presence"),pad,y);c.fillStyle="#6fcf97";c.font=F("800",50);c.fillText(u.presenceSeconds?dur(u.presenceSeconds):"0 min",pad,y+54);
  if(showSk){c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("us_streak"),W*.62,y);c.fillStyle="#e8b35a";c.font=F("800",50);c.fillText(u.streak.current===1?T("us_day1"):T("us_days",{n:u.streak.current}),W*.62,y+54)}
  y+=96+34;
  /* gráfica lineal con etiqueta fija en el pico y escala de horas */
  const gx=pad+38,gw=W-pad*2-38-10,gy=y+34,gh=118,pts=u.series,n=pts.length,{unit,max}=niceMax(Math.max(...pts.map(p=>p.seconds),1));
  c.font=F("400",14);c.textAlign="left";
  [0,.5,1].forEach(f=>{const yy=gy+gh-f*gh;c.setLineDash([4,5]);c.strokeStyle="#2d2d32";c.lineWidth=1;c.beginPath();c.moveTo(gx,yy);c.lineTo(gx+gw,yy);c.stroke();c.setLineDash([]);
    const v=max*f/unit;c.fillStyle="#8c8c95";c.fillText((Number.isInteger(v)?v:Math.round(v*10)/10)+(unit===60?"m":"h"),pad,yy+5)});
  if(n>0){const px=i=>gx+(n===1?gw/2:i*gw/(n-1)),py=s=>gy+gh-s/max*gh;
    const g=c.createLinearGradient(0,gy,0,gy+gh);g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(1,"rgba(255,255,255,0)");
    c.beginPath();c.moveTo(px(0),gy+gh);pts.forEach((p,i)=>c.lineTo(px(i),py(p.seconds)));c.lineTo(px(n-1),gy+gh);c.closePath();c.fillStyle=g;c.fill();
    c.beginPath();pts.forEach((p,i)=>i?c.lineTo(px(i),py(p.seconds)):c.moveTo(px(i),py(p.seconds)));c.strokeStyle="#f4f4f5";c.lineWidth=3;c.lineJoin="round";c.stroke();
    if(n<=14)pts.forEach((p,i)=>{if(i===u.peak)return;c.beginPath();c.arc(px(i),py(p.seconds),5,0,7);c.fillStyle="#1b1b1e";c.fill();c.lineWidth=2.5;c.strokeStyle="#f4f4f5";c.stroke()});
    c.textAlign="center";c.fillStyle="#8c8c95";c.font=F("400",14);pts.forEach((p,i)=>{const t=label(p,rng,i,n);if(t)c.fillText(t,px(i),gy+gh+26)});
    if(u.peak>=0){const p=pts[u.peak],x=px(u.peak),yy=py(p.seconds);c.strokeStyle="#9a9aa3";c.lineWidth=1.5;c.beginPath();c.moveTo(x,yy);c.lineTo(x,gy+gh);c.stroke();
      c.beginPath();c.arc(x,yy,8,0,7);c.fillStyle="#e4e4e7";c.fill();
      const tx=cap(pointName(p,rng))+" · "+dur(p.seconds);c.font=F("600",16);const tw=c.measureText(tx).width+26;let bx=Math.max(gx-4,Math.min(gx+gw-tw+4,x-tw/2));
      rr(c,bx,yy-50,tw,32,16);c.fillStyle="#f4f4f5";c.fill();c.fillStyle="#18181b";c.textAlign="left";c.fillText(tx,bx+13,yy-28)}}
  c.textAlign="left";y+=200;
  const list=(title,items,imgs,hide,kind)=>{if(!items.length)return;c.fillStyle="#8c8c95";c.font=F("500",15);c.save();c.letterSpacing="2px";c.fillText(title,pad,y);c.restore();y+=22;
    items.forEach((it,i)=>{const cy=y+i*row,nm=hide?T(kind==="g"?"sh_game_n":"sh_artist_n",{n:i+1}):it.name,img=imgs[i],ax=pad,s=60;
      c.save();kind==="g"?rr(c,ax,cy,s,s,14):(c.beginPath(),c.arc(ax+s/2,cy+s/2,s/2,0,7));c.clip();
      if(img)c.drawImage(img,ax,cy,s,s);else{const gr=c.createLinearGradient(ax,cy,ax+s,cy+s),h=hue(nm);gr.addColorStop(0,`hsl(${h},68%,58%)`);gr.addColorStop(1,`hsl(${(h+50)%360},62%,36%)`);c.fillStyle=gr;c.fillRect(ax,cy,s,s);
        c.fillStyle="rgba(255,255,255,.92)";c.font=F("700",28);c.textAlign="center";c.fillText((hide?String(i+1):nm.trim().charAt(0).toUpperCase()),ax+s/2,cy+s/2+10)}c.restore();c.textAlign="left";
      c.fillStyle="#ececef";c.font=F("700",22);c.fillText(nm,pad+76,cy+26);c.fillStyle="#8c8c95";c.font=F("400",17);
      c.fillText(kind==="g"?`${it.sessions} ${P().t(it.sessions===1?"g_session":"g_sessions")}`:(it.plays===1?P().t("mus_play"):T("us_plays_n",{n:it.plays})),pad+76,cy+52);
      c.textAlign="right";c.fillStyle=kind==="g"?"#8fb4ff":"#ff7b93";c.font=F("700",22);c.fillText(dur(it.seconds),W-pad,cy+38);c.textAlign="left"});
    y+=items.length*row+36};
  list(T("sh_top_games"),games,gi,hideG,"g");list(T("sh_top_artists"),arts,ai,hideA,"a");
  if(empty){c.fillStyle="#8c8c95";c.font=F("400",18);c.textAlign="center";c.fillText(T("sh_empty"),W/2,y-10);c.textAlign="left"}
  c.textAlign="center";c.fillStyle="#8c8c95";c.font=F("400",16);c.fillText(T("sh_made"),W/2,H-30);c.restore()}
function openShare(){P().openD("#dShare");drawShare()}
const dataUrl=()=>$("#shCanvas").toDataURL("image/png");
function fileName(){const u=U||{};return`FreePresence-${u.range||"resumen"}-${(u.end||"").replace(/-/g,"")}.png`}
async function shCopy(){const api=P().api();if(!api){try{const b=await new Promise(r=>$("#shCanvas").toBlob(r));await navigator.clipboard.write([new ClipboardItem({"image/png":b})]);P().toast(T("sh_copied"))}catch(e){P().toast(T("sh_copy_fail"))}return}
  const r=await P().call("copy_png",dataUrl());P().toast(r&&r.ok?T("sh_copied"):T("sh_copy_fail"))}
async function shSave(){if(!P().api()){const a=document.createElement("a");a.href=dataUrl();a.download=fileName();a.click();return}
  const r=await P().call("save_png",dataUrl(),fileName());if(r&&r.ok)P().toast(T("sh_saved"));else if(r&&!r.cancelled)P().toast(T("sh_copy_fail"))}

/* ---------- privacidad por juego ---------- */
async function loadPriv(){const api=P().api(),r=api?await P().call("get_game_names"):[{name:"Counter-Strike 2",icon:""},{name:"Hollow Knight: Silksong",icon:""},{name:"ROBLOX",icon:""}];if(r){PRIV=r;renderPriv()}}
function renderPriv(){const box=$("#prGames");if(!box)return;const map=P().S().config.gamePrivacy||{},seen=new Set(),names=[];
  (PRIV||[]).forEach(g=>{const k=g.name.toLowerCase();if(!seen.has(k)){seen.add(k);names.push(g)}});
  Object.keys(map).forEach(k=>{if(!seen.has(k)){seen.add(k);names.push({name:k,icon:""})}});
  names.sort((a,b)=>(map[b.name.toLowerCase()]?1:0)-(map[a.name.toLowerCase()]?1:0));
  box.innerHTML=names.length?names.map(g=>{const v=map[g.name.toLowerCase()]||"",ic=/^https:\/\//.test(g.icon||"")?`<img src="${P().esc(g.icon)}" alt="" onerror="this.remove()">`:P().esc(g.name.trim().charAt(0).toUpperCase());
    return`<div class="prow"><div class="gi">${ic}</div><b>${P().esc(g.name)}</b><select data-pg="${P().esc(g.name)}"><option value=""${v?"":" selected"}>${T("pr_g_normal")}</option><option value="anon"${v==="anon"?" selected":""}>${T("pr_g_anon")}</option><option value="hide"${v==="hide"?" selected":""}>${T("pr_g_hide")}</option></select></div>`}).join(""):`<p class="gempty">${T("pr_g_empty")}</p>`}
async function setPriv(name,v){const cfg=P().S().config,map={...(cfg.gamePrivacy||{})},k=name.toLowerCase();if(v)map[k]=v;else delete map[k];cfg.gamePrivacy=map;renderPriv();
  const r=await P().call("set_config",{gamePrivacy:map});if(r)P().S().config=r.config;P().schedulePreview()}

/* ---------- rendimiento y datos ---------- */
function renderPerf(){const sec=+P().S().config.updateSeconds||5;$$("#pfOpts [data-sec]").forEach(b=>b.classList.toggle("on",+b.dataset.sec===sec))}
async function dataAction(kind){const api=P().api();if(!api){P().toast(T("dt_export_ok"));return}
  if(kind==="export"){const r=await P().call("export_backup");if(!r||r.cancelled)return;P().toast(r.ok?T("dt_export_ok"):r.error==="nodata"?T("dt_export_nodata"):T("dt_export_fail"))}
  if(kind==="import")P().confirmBox(T("dt_import_q"),async()=>{const r=await P().call("import_backup");if(!r||r.cancelled)return;
    if(r.ok){P().S().config=r.config;P().applyAll();P().toast(T("dt_import_ok"));load();loadPriv()}
    else P().toast(r.error==="corrupt"?T("dt_import_corrupt"):r.error==="notbackup"||r.error==="notzip"?T("dt_import_bad"):T("dt_import_fail"))});
  if(kind==="report"){const t=await P().call("diagnostics");try{await navigator.clipboard.writeText(t||"");P().toast(T("dt_report_ok"))}catch(e){P().toast(T("sh_copy_fail"))}}
  if(kind==="folder")P().call("open_logs_folder")}

function wire(){
  $("#uRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#shRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#btnShare").onclick=openShare;$("#shCopy").onclick=shCopy;$("#shSave").onclick=shSave;
  ["shareHideGames","shareHideArtists","shareStreak"].forEach(k=>$(`[data-k="${k}"]`).addEventListener("change",()=>setTimeout(drawShare,420)));
  $("#prGames")&&$("#prGames").addEventListener("change",e=>{const s=e.target.closest("[data-pg]");if(s)setPriv(s.dataset.pg,s.value)});
  $("#prAdd")&&$("#prAdd").addEventListener("keydown",e=>{if(e.key==="Enter"){const v=e.target.value.trim();if(v){e.target.value="";setPriv(v,"anon")}}});
  $("#pfOpts").onclick=async e=>{const b=e.target.closest("[data-sec]");if(!b)return;P().S().config.updateSeconds=+b.dataset.sec;renderPerf();const r=await P().call("set_config",{updateSeconds:+b.dataset.sec});if(r)P().S().config=r.config;renderPerf()};
  $$("[data-act]").forEach(b=>b.onclick=()=>dataAction(b.dataset.act))}
let wired=false;
function show(){if(!wired){wired=true;wire()}renderPerf();load(P().S().config.usageRange);loadPriv()}
window.ADV={show,render:()=>{renderStats();renderPriv();renderPerf();if($("#dShare")&&$("#dShare").classList.contains("on"))drawShare()}};
})();
