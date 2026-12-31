function applyI18n(){document.documentElement.lang=lang;renderBadges();
  $$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$("[data-ph]").forEach(e=>e.placeholder=t(e.dataset.ph));
  $("#vars").innerHTML=(VARS_L[lang]||VARS_L.es).map(v=>`<tr><td>${v[0]}</td><td>${v[1]}</td></tr>`).join("");
  $("#gVars").innerHTML=(VARS_G[lang]||VARS_G.es).map(v=>`<tr data-var="${v[0]}" title="${esc(t("g_var_add"))}"><td>${v[0]}</td><td>${esc(v[1])}</td></tr>`).join("");
  $("#btnSettings").title=t("settings");$("#btnSupport").title=t("support");$("#btnBell").title=t("ntf_title");ntfRender();$("#btnHelp").title=t("help");$("#ghours").title=t("gh_tip");setVersionLabel();if($("#plats")&&S.config)renderPlats();renderGameStats();renderMusicStats();renderStreak();fitHeader();movePill(false);renderState();renderHours();if(window.ADV)ADV.render();if(window.FLAME)FLAME.render();if(window.UIMG)UIMG.render()}
function applyUi(){const u=S.config.ui||{};lang=u.lang||"es";
  document.documentElement.dataset.theme=u.theme||"gray";document.documentElement.dataset.motion=u.motion||"full";
  document.documentElement.style.setProperty("--z",u.scale||"1");fitHeader();
  const mark=(id,v)=>$$(id+" [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==String(v)));
  mark("#oLang",lang);mark("#oScale",u.scale||"1");mark("#oTheme",u.theme||"gray");mark("#oMotion",u.motion||"full")}
function bindFields(){$$("[data-k]").forEach(el=>{const k=el.dataset.k,v=S.config[k];if(document.activeElement===el)return;
  if(el.type==="checkbox")el.checked=!!v;else el.value=v??""});if(window.UIMG)UIMG.render()}
function formValues(){const o={};$$("[data-k]").forEach(el=>{const k=el.dataset.k;
  o[k]=el.type==="checkbox"?el.checked:(el.dataset.num?Number(el.value):el.value)});return o}
/* Los ajustes de sonido no cambian lo que muestra Discord: no rehacen la vista previa (que elige ejemplos al azar). */
function onEdit(e){const k0=e&&e.target&&e.target.dataset.k,hk=k0==="onlineCounter",gt=k0==="showGameTotal",pv=!/^sound/.test(k0||"");
  /* el mismo ajuste puede estar en dos sitios (contador): se mueven juntos, o ganaría el último */
  if(k0)$$(`[data-k="${k0}"]`).forEach(x=>{if(x!==e.target){if(x.type==="checkbox")x.checked=e.target.checked;else x.value=e.target.value}});
  clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{const r=await call("set_config",formValues());if(r)S.config=r.config;if(pv)schedulePreview();if(hk){loadHours();rkCard()};if(gt)loadGameStats(true)},350);if(pv)schedulePreview()}
function schedulePreview(){clearTimeout(pvTimer);pvTimer=setTimeout(renderPreview,120)}
