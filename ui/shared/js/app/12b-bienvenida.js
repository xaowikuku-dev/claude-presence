/* Ventana de bienvenida: al abrir la app (con Windows o a mano), si «Iniciar minimizado» está apagado.
   Saluda con tu nombre de Discord y resume lo que se está mostrando; se actualiza sola mientras está abierta. */
let welT=null,welKind="";
function welcome(kind){welKind=kind;welRender();openD("#dWel");clearInterval(welT);
  welT=setInterval(()=>{if(!$("#dWel").classList.contains("on")){clearInterval(welT);return}welRender()},1000)}
function welRender(){const rt=S.runtime||{},c=S.config||{},h=new Date().getHours(),name=(rt.discordUser||"").trim();
  const g=t(h<12?"wl_morning":h<19?"wl_afternoon":"wl_evening");$("#welH").textContent=name?g+", "+name+"!":g+"!";
  $("#welD").textContent=t(welKind==="boot"?"wl_boot":"wl_start")+" "+t(rt.code==="active"?"wl_on":"wl_ready");
  const L=rt.layers||{},row=(dot,k,v)=>`<div><i class="${dot}"></i>${esc(t(k))}<span>${esc(v)}</span></div>`;
  const cl=c.claudeEnabled===false?t("claude_off"):(L.claude||t("wl_claude_idle"));
  const html=row(rt.discord?"":"bad","wl_discord",rt.discord?t("wl_conn"):t("wl_noconn"))+row(L.music?"":"off","wl_music",L.music||"—")+
    row(L.game?"":"off","wl_game",L.game||"—")+row(c.claudeEnabled!==false&&L.claude?"":"off","wl_claude",cl);
  const st=$("#welSt");if(st._h!==html){st._h=html;st.innerHTML=html}}
function wireWelcome(){$("#welGo").onclick=()=>$("#dWel").classList.remove("on")}
