function renderNow(){const rt=S.runtime||{};
  const np=rt.music;$("#npT").textContent=np?np.title:t("mus_none");$("#npA").textContent=np?[np.artist,np.album].filter(Boolean).join(" · "):"";
  const pk=np&&np.platform;$("#npLogo").innerHTML=pk?platLogo(pk):"";$("#npP").textContent=pk?t("mus_on")+" "+platName(pk):"";skDone("#npT");skDone("#npA")}
