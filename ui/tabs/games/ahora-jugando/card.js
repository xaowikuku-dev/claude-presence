function renderGameNow(){const g=(S.runtime||{}).gameNow,off=S.config.freeGames===false;if(!$("#gNow"))return;
  $("#gNowIc").className="ic"+(g&&httpsUrl(g.icon)?" pic":"");$("#gNowIc").innerHTML=g&&httpsUrl(g.icon)?`<img src="${esc(g.icon)}" alt="" onerror="const p=this.parentNode;p.classList.remove('pic');p.innerHTML=window.__LIC.game">`:LAYER_IC.game;
  $("#gNow").classList.toggle("shown",!!g&&!off);$("#gNow").classList.toggle("off",!g);
  $("#gNowN").textContent=g?g.name:t("g_none");$("#gNowS").textContent=off?t("g_now_off"):g?t("g_now_on")+(g.exe?" · "+g.exe:""):"";
  skDone("#gNowN");const gk=g?g.name+"|"+g.icon:"";if(gk!==renderGameNow.k){renderGameNow.k=gk;if($("#card").parentNode.id==="pvGames")schedulePreview()}}
