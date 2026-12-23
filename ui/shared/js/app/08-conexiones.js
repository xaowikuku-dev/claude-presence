/* panel «Conexiones»: cada fuente como una capa de editor de vídeo, con su ojo */
const EYE_ON='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10c2.2 3 5.4 5 9 5s6.8-2 9-5"/><path d="M6.2 13.6 4.5 16M12 15v3M17.8 13.6l1.7 2.4"/></svg>';
const LAYER_IC={claude:'<img src="img/claude_logo.png" alt="">',
  game:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h10a5 5 0 0 1 4.6 7l-.4 1a2.6 2.6 0 0 1-4.4.6L15 15H9l-1.8 1.6a2.6 2.6 0 0 1-4.4-.6l-.4-1A5 5 0 0 1 7 8z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11" r=".6" fill="currentColor"/><circle cx="17" cy="13" r=".6" fill="currentColor"/></svg>',
  music:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>'};
window.__LIC=LAYER_IC;   /* si la foto no carga, vuelve el icono */
function hiddenL(){return{claude:false,game:false,music:false,...(S.config.hiddenLayers||{})}}
function renderConn(){const rt=S.runtime||{},hid=hiddenL(),det=rt.layers||{},active=rt.code==="active",shown=active?(rt.layersShown||[]):[];
  const html=["claude","game","music"].map(k=>{const off=!!hid[k],on=shown.includes(k),d=det[k];
    const cOff=k==="claude"&&S.config.claudeEnabled===false;
    let st=cOff?t("claude_off"):off?t("conn_hidden"):on?t("conn_shown"):d?t("conn_notnow"):t("conn_none");
    const nat=k==="game"&&d&&rt.gameNative?" · "+t("conn_native"):"";const sub=d&&!cOff?esc(d)+nat+" · "+st:st;
    const im=(rt.layerImg||{})[k],ok=d&&/^https:\/\//.test(im||"");
    return `<div class="layer${off?" off":""}${on&&!off?" shown":""}"><div class="ic${ok?" pic":""}">${ok?`<img src="${esc(im)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC['${k}']">`:LAYER_IC[k]}</div><div class="tx"><b>${t("conn_"+k)}</b><small><i class="dot"></i><span>${sub}</span></small></div>
      <button class="eye" data-layer="${k}" title="${t(off?"conn_eye_show":"conn_eye_hide")}" aria-pressed="${!off}">${off?EYE_OFF:EYE_ON}</button></div>`}).join("");
  const box=$("#connList");if(box._h!==html){box._h=html;box.innerHTML=html}   /* sin cambios no se redibuja (no se pierden clics) */
  if(hid.claude&&hid.game&&hid.music)$("#connSt").textContent=t("conn_all_hidden")}
async function setHidden(h){S.config.hiddenLayers=h;renderConn();const r=await call("set_config",{hiddenLayers:h});if(r)S.config=r.config;renderConn();schedulePreview();setTimeout(poll,700)}
function connOpen(on){$("#conn").classList.toggle("on",on);$("#live").setAttribute("aria-expanded",on);if(on)renderConn()}
