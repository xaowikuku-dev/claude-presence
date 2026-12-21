/* ---------- privacidad por juego ---------- */
async function loadPriv(){const api=P().api(),r=api?await P().call("get_game_names"):[{name:"Counter-Strike 2",icon:""},{name:"Hollow Knight: Silksong",icon:""},{name:"ROBLOX",icon:""}];if(r){PRIV=r;renderPriv()}}
function renderPriv(){const box=$("#prGames");if(!box)return;const map=P().S().config.gamePrivacy||{},seen=new Set(),names=[];
  (PRIV||[]).forEach(g=>{const k=g.name.toLowerCase();if(!seen.has(k)){seen.add(k);names.push(g)}});
  Object.keys(map).forEach(k=>{if(!seen.has(k)){seen.add(k);names.push({name:k,icon:""})}});
  names.sort((a,b)=>(map[b.name.toLowerCase()]?1:0)-(map[a.name.toLowerCase()]?1:0));
  box.innerHTML=names.length?names.map(g=>{const v=map[g.name.toLowerCase()]||"",ic=/^https:\/\//.test(g.icon||"")?`<img src="${P().esc(g.icon)}" alt="" onerror="this.remove()">`:P().esc(g.name.trim().charAt(0).toUpperCase());
    return`<div class="prow"><div class="gi">${ic}</div><b>${P().esc(g.name)}</b><select data-pg="${P().esc(g.name)}"><option value=""${v?"":" selected"}>${T("pr_g_normal")}</option><option value="anon"${v==="anon"?" selected":""}>${T("pr_g_anon")}</option><option value="hide"${v==="hide"?" selected":""}>${T("pr_g_hide")}</option></select></div>`}).join(""):`<p class="gempty">${T("pr_g_empty")}</p>`}
async function setPriv(name,v){const cfg=P().S().config,map={...(cfg.gamePrivacy||{})},k=name.toLowerCase();if(v)map[k]=v;else delete map[k];cfg.gamePrivacy=map;renderPriv();
  const r=await P().call("set_config",{gamePrivacy:map});if(r)P().S().config=r.config;P().schedulePreview()}

