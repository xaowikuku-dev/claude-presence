/* ---------- estadísticas ---------- */
function lineChart(u,rng,mx,n){const W=100,H=100,top=14,pts=u.series.map((p,i)=>[n>1?i/(n-1)*W:W/2,H-(p.seconds/mx)*(H-top)]);
  const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join(" ");
  const dots=pts.map((p,i)=>{const s=u.series[i],pk=i===u.peak;return (pk||n<=14)?`<i class="ld${pk?" pk":""}${s.today?" td":""}" style="left:${p[0]}%;top:${p[1]}%" title="${P().esc(cap(pointName(s,rng)))} · ${dur(s.seconds)}"></i>`:""}).join("");
  const pk=pts[u.peak],ps=u.series[u.peak];
  const tip=ps&&ps.seconds?`<span class="ltip" style="left:${pk[0]}%;top:${pk[1]}%">${P().esc(cap(pointName(ps,rng)))} · ${dur(ps.seconds)}</span>`:"";
  const labs=u.series.map((p,i)=>`<small style="left:${pts[i][0]}%">${label(p,rng,i,n)}</small>`).join("");
  return `<div class="lplot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#lg)"/><path d="${d}" fill="none" stroke="#f4f4f5" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>${dots}${tip}</div><div class="llabs">${labs}</div>`}
function renderStats(){renderCal();if(!$("#uRange"))return;const u=U,rng=(u&&u.range)||P().S().config.usageRange||"week";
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
