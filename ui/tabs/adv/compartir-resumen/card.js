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

