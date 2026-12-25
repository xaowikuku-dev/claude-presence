/* Ventana de bienvenida: al abrir la app (con Windows o a mano), si «Iniciar minimizado» está apagado.
   Saluda con tu nombre de Discord y resume lo que se está mostrando; se actualiza sola mientras está abierta. */
let welT=null,welKind="";
let welStep=1,welCd=null;
function welBtn(txt,secs,fn){const b=$("#welGo");clearInterval(welCd);b.onclick=fn;b.disabled=secs>0;b.textContent=secs>0?txt+" ("+secs+")":txt;
  if(secs>0){let n=secs;welCd=setInterval(()=>{n--;b.textContent=n>0?txt+" ("+n+")":txt;if(n<=0){clearInterval(welCd);b.disabled=false}},1000)}}
function welStep1(){const first=!(S.config||{}).privacyAck;welStep=1;$("#welP1").hidden=false;$("#welP2").hidden=true;$("#dWel .box").classList.remove("two");$("#welPol").hidden=true;$("#welDots").hidden=!first;
  $("#welDots").children[0].className="on";$("#welDots").children[1].className="";
  if(first)welBtn(t("pv_ok"),7,welStep2);else welBtn(t("wl_go"),0,()=>$("#dWel").classList.remove("on"))}
function welStep2(){welStep=2;$("#welP1").hidden=true;$("#welP2").hidden=false;$("#dWel .box").classList.add("two");$("#welPol").hidden=false;
  $("#welDots").children[0].className="";$("#welDots").children[1].className="on";
  welBtn(t("pv_ok"),7,async()=>{$("#dWel").classList.remove("on");S.config.privacyAck=true;await call("set_config",{privacyAck:true})})}
function welcome(kind){welKind=kind;welStep1();welRender();openD("#dWel");clearInterval(welT);
  welT=setInterval(()=>{if(!$("#dWel").classList.contains("on")){clearInterval(welT);return}welRender()},1000)}
function welRender(){if(welStep!==1)return;const rt=S.runtime||{},c=S.config||{},h=new Date().getHours(),name=(rt.discordUser||"").trim();
  const g=t(h<12?"wl_morning":h<19?"wl_afternoon":"wl_evening");$("#welH").textContent=name?g+", "+name+"!":g+"!";
  $("#welD").textContent=t(welKind==="boot"?"wl_boot":"wl_start")+" "+t(rt.code==="active"?"wl_on":"wl_ready");
  const L=rt.layers||{},row=(dot,k,v)=>`<div><i class="${dot}"></i>${esc(t(k))}<span>${esc(v)}</span></div>`;
  const cl=c.claudeEnabled===false?t("claude_off"):(L.claude||t("wl_claude_idle"));
  const html=row(rt.discord?"":"bad","wl_discord",rt.discord?t("wl_conn"):t("wl_noconn"))+row(L.music?"":"off","wl_music",L.music||"—")+
    row(L.game?"":"off","wl_game",L.game||"—")+row(c.claudeEnabled!==false&&L.claude?"":"off","wl_claude",cl);
  const st=$("#welSt");if(st._h!==html){st._h=html;st.innerHTML=html}}
const policyUrl=()=>(S.repoUrl||"https://github.com/xaowikuku-dev/FreePresence")+"/blob/main/PRIVACIDAD.md";
function wireWelcome(){$("#welPol").onclick=e=>{e.preventDefault();call("open_url",policyUrl())}}
