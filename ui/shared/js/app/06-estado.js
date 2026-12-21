function renderState(){const rt=S.runtime||{},code=rt.code||"starting";
  const live=$("#live"),lt={active:"live_on",paused:"live_paused",nothing:"live_none",discord_off:"live_dc",starting:"live_start",dnd:"live_dnd"}[code]||"live_start";
  live.className="live "+(code==="active"?"ok":code==="paused"||code==="starting"||code==="dnd"?"":"warn");$("#liveT").textContent=t("conn_n");
  const shownL=code==="active"?(rt.layersShown||[]):[];$("#liveN").textContent=shownL.length;fitHeader();live.title=t(lt);$("#connSt").textContent=t(lt);renderConn();
  const hk={active:"on",paused:"paused",nothing:"none",discord_off:"dc",starting:"none",dnd:"dnd"}[code]||"none";
  $("#heroT").textContent=t("hero_"+hk);$("#heroD").textContent=t("hero_"+hk+"_d");
  $("#heroImg").src="img/"+({active:MOOD_IMG[rt.mood]||"clawd_vebien",paused:"clawd_haro",nothing:"clawd_quinandoojo",discord_off:"clawd_miradaabajo",dnd:"clawd_durmiendo"}[code]||"clawd_vebien")+".png";
  renderGameNow();renderKv();renderNow()}
