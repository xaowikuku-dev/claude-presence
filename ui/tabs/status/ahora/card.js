function renderKv(){const rt=S.runtime||{},d=rt.detected,ly=rt.layers||{},cOn=S.config.claudeEnabled!==false;
  if(EXMETA&&$("#card").parentNode.id==="pvStatus"){const m=EXMETA,rows=[[t("now_ex"),esc(m.name||"—")+` <span class="chip">${t("pv_ex_tag")}</span>`]];
    if(m.game)rows.push([t("now_ex_game"),esc(m.game)]);if(m.music)rows.push([t("now_ex_music"),esc(m.music)]);if(m.platform)rows.push([t("now_ex_plat"),esc(platName(m.platform))]);
    $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");$$("#kv span:nth-child(even)").forEach(e=>e.title=e.textContent);skDone("#kv");return}
  const rows=[[t("discord"),`<span class="dot ${rt.discord?"ok":"bad"}"></span>${rt.discord?t("yes")+(rt.discordUser?" · "+rt.discordUser:""):t("no")}`],
    [t("conn_game"),esc(ly.game||"—")],[t("conn_music"),esc(ly.music||"—")],[t("conn_claude"),cOn?esc(ly.claude||"—"):t("claude_off")]];
  if(cOn&&d)rows.push([t("model"),esc(d.model||"—")],[t("project"),esc(d.project||"—")],[t("status"),esc(d.status)],[t("subs"),d.subagents||0]);
  $("#kv").innerHTML=rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join("");$$("#kv span:nth-child(even)").forEach(e=>e.title=e.textContent);skDone("#kv")}
