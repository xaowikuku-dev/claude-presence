/* Novedades: se abre al pulsar «Versión X» y sola tras actualizar. Solo anima transform y opacity. */
let newsCur=null,newsY=8;
const NEWS_K={nuevo:["nw_new","n"],mejora:["nw_imp","m"],cambio:["nw_chg","c"],arreglo:["nw_fix","a"],seguridad:["nw_sec","s"],privacidad:["nw_prv","s"],aviso:["nw_warn","v"]};
const newsIsOpen=()=>!$("#VN").hidden;
const newsAn=(el,f,ms,delay=0,easing="cubic-bezier(.2,.8,.2,1)")=>{if(el&&el.animate&&document.documentElement.dataset.motion!=="reduced")el.animate(f,{duration:ms,delay,easing,fill:"backwards"})};
const newsDate=s=>{const[y,m,d]=s.split("-");return new Date(y,m-1,d).toLocaleDateString(LOC(),{day:"numeric",month:"short",year:"numeric"})};
const newsImg=(v,k)=>`img/novedades/${v}_${k}.webp`;
function newsBodyOf(x){const L=lang==="en"?"en":"es";let last="";
  $("#newsBody").innerHTML=`<div class="bt"><h3>${esc(x.titulo[L])}</h3><span class="chip">v${x.version}</span>${x.version===S.version?`<span class="chip on">${t("news_inst")}</span>`:""}<span class="d">${newsDate(x.fecha)}</span></div><div class="nl">`
    +x.cambios[L].map(c=>{const k=NEWS_K[c[0]]||NEWS_K.cambio,first=c[0]!==last;last=c[0];return(first?`<span class="tg ${k[1]}">${t(k[0])}</span>`:"<span></span>")+`<div>${esc(c[1])}</div>`}).join("")+"</div>";$("#newsBody").scrollTop=0}
function newsPick(v,first){const x=NEWS.find(n=>n.version===v);if(!x||x===newsCur)return;const it=$(`.vi[data-v="${v}"]`),y=it.offsetTop,L=lang==="en"?"en":"es",sel=$(".vsel"),hw=$("#newsImg");
  const old=hw.lastElementChild,im=new Image();im.alt="";im.onerror=()=>{im.src="img/logo.png";im.style.objectFit="contain"};im.src=newsImg(v,L);hw.appendChild(im);
  sel.style.transform=`translateY(${y}px)`;
  if(first){newsAn(im,[{opacity:0,transform:"scale(1.07)"},{opacity:1,transform:"none"}],850,130)}
  else{newsAn(im,[{opacity:0,transform:"scale(1.05)"},{opacity:1,transform:"none"}],420,90);newsAn(sel,[{transform:`translateY(${newsY}px)`},{transform:`translateY(${y}px)`}],340)}
  if(old)setTimeout(()=>{while(hw.firstElementChild!==hw.lastElementChild)hw.firstElementChild.remove()},560);
  newsY=y;newsCur=x;newsBodyOf(x);
  [...$("#newsBody").querySelectorAll(".bt,.nl>*")].forEach((e,i)=>newsAn(e,[{opacity:0,transform:`translateY(${first?12:8}px)`},{opacity:1,transform:"none"}],first?380:300,(first?330:40)+(first?45:35)*(i>>1)))}
function openNews(){const N=$("#VN");if(!N.hidden)return;N.style.setProperty("--newstop",$("header").getBoundingClientRect().bottom+"px");
  drawer(false);ntfOpen(false);$$(".dialog.on").forEach(d=>d.classList.remove("on"));N.hidden=false;newsCur=null;$("#newsImg").innerHTML="";
  const L=lang==="en"?"en":"es";
  $("#newsList").innerHTML='<div class="vsel"></div>'+NEWS.map(d=>`<button class="vi${d.version===S.version?" inst":""}" data-v="${d.version}"><span class="th"><img src="${newsImg(d.version,"mini")}" alt="" onerror="this.src='img/logo.png'"></span><div class="t"><b>${esc(d.titulo[L])}</b><small><em>${d.version}</em> · ${newsDate(d.fecha)}</small></div>${d.version===S.version?`<span class="itag">${t("news_inst")}</span>`:""}</button>`).join("");
  $$("#VN .card").forEach((e,i)=>newsAn(e,[{opacity:0,transform:"translateY(26px) scale(.975)"},{opacity:1,transform:"none"}],500,90+i*70));
  newsAn($("#VN .nh"),[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],360,90);
  $$(".vi").slice(0,9).forEach((e,i)=>newsAn(e,[{opacity:0,transform:"translateX(-16px)"},{opacity:1,transform:"none"}],400,200+i*38));
  $("#newsList").scrollTop=0;newsPick((NEWS.find(n=>n.version===S.version)||NEWS[0]).version,true)}
function closeNews(){const N=$("#VN");if(N.hidden)return;if(!N.animate||document.documentElement.dataset.motion==="reduced"){N.hidden=true;return}
  const a=N.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(14px)"}],{duration:190,easing:"ease-in"});a.onfinish=()=>{N.hidden=true}}
function newsWire(){$("#newsList").onclick=e=>{const b=e.target.closest(".vi");if(b)newsPick(b.dataset.v)};
  $("#newsClose").onclick=closeNews;
  $("#newsCheck").onclick=()=>{closeNews();versionClick()};
  addEventListener("keydown",e=>{if(e.key==="Escape")closeNews()})}
/* tras actualizar se abre sola una vez; en una instalación nueva solo se anota la versión */
async function newsAuto(){const c=S.config||{};if(!S.version||c.newsSeen===S.version)return;
  if(!c.tutorialDone){const r=await call("set_config",{newsSeen:S.version});if(r)S.config=r.config;return}
  if(document.hidden||document.querySelector(".dialog.on")||$("#tut").classList.contains("on")){setTimeout(newsAuto,3000);return}
  const r=await call("set_config",{newsSeen:S.version});if(r)S.config=r.config;openNews()}
