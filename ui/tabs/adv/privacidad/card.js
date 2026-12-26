/* ---------- privacidad por juego ---------- */
async function loadPriv(){const api=P().api(),r=api?await P().call("get_game_names"):[{name:"Counter-Strike 2",icon:""},{name:"Hollow Knight: Silksong",icon:""},{name:"ROBLOX",icon:""}];if(r){PRIV=r;renderPriv()}}
function renderPriv(){const box=$("#prGames");if(!box)return;const map=P().S().config.gamePrivacy||{},seen=new Set(),names=[];
  (PRIV||[]).forEach(g=>{const k=g.name.toLowerCase();if(!seen.has(k)){seen.add(k);names.push(g)}});
  Object.keys(map).forEach(k=>{if(!seen.has(k)){seen.add(k);names.push({name:k,icon:""})}});
  names.sort((a,b)=>(map[b.name.toLowerCase()]?1:0)-(map[a.name.toLowerCase()]?1:0));
  box.innerHTML=names.length?names.map(g=>{const v=map[g.name.toLowerCase()]||"",ic=/^(https:\/\/|data:image\/)/.test(g.icon||"")?`<img src="${P().esc(g.icon)}" alt="" onerror="this.remove()">`:P().esc(g.name.trim().charAt(0).toUpperCase());
    return`<div class="prow"><div class="gi">${ic}</div><b>${P().esc(g.name)}</b><select data-pg="${P().esc(g.name)}"><option value=""${v?"":" selected"}>${T("pr_g_normal")}</option><option value="anon"${v==="anon"?" selected":""}>${T("pr_g_anon")}</option><option value="hide"${v==="hide"?" selected":""}>${T("pr_g_hide")}</option></select></div>`}).join(""):`<p class="gempty">${T("pr_g_empty")}</p>`}
async function setPriv(name,v){const cfg=P().S().config,map={...(cfg.gamePrivacy||{})},k=name.toLowerCase();if(v)map[k]=v;else delete map[k];cfg.gamePrivacy=map;renderPriv();
  const r=await P().call("set_config",{gamePrivacy:map});if(r)P().S().config=r.config;P().schedulePreview()}


/* ---------- tarjeta Privacidad: estado de las fuentes y acciones ---------- */
function renderPv(){const box=$("#pvList");if(!box)return;const S=P().S(),c=S.config||{},rt=S.runtime||{};
  const rows=[["pv_s_games",T("pv_on"),1],["pv_s_steam",c.steamConnected?T("wl_conn"):T("pv_off"),c.steamConnected],["pv_s_epic",T("pv_local"),1],["pv_s_music",T("pv_on"),1],["pv_s_dc",rt.discord?T("wl_conn"):T("wl_noconn"),rt.discord]];
  box.innerHTML=rows.map(r=>`<div class="pv-row"><span>${T(r[0])}</span><span class="chip${r[2]?" on":""}">${r[1]}</span></div>`).join("")}
function privAction(k){if(k==="policy")P().call("open_url",(P().S().repoUrl||"https://github.com/xaowikuku-dev/FreePresence")+"/blob/main/PRIVACIDAD.md");
  if(k==="folder")P().call("open_data_folder");
  if(k==="wipe")P().confirmBox(T("pv_wipe_q"),async()=>{{const c=P().S().config;if(c.rankJoined||c.onlineCounter)await P().call("rank_set","delete")};await P().call("clear_game_stats");await P().call("clear_music_stats");await P().call("clear_lyrics");
    const r=await P().call("reset_config");if(r){P().S().config=r.config;P().applyAll()}P().toast(T("pv_wipe_ok"));load()})}
