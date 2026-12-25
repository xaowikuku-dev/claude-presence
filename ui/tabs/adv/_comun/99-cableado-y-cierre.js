function wire(){
  $("#uRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#shRange").onclick=e=>{const b=e.target.closest("[data-v]");if(b){P().S().config.usageRange=b.dataset.v;load(b.dataset.v)}};
  $("#btnShare").onclick=openShare;$("#shCopy").onclick=shCopy;$("#shSave").onclick=shSave;
  ["shareHideGames","shareHideArtists","shareStreak"].forEach(k=>$(`[data-k="${k}"]`).addEventListener("change",()=>setTimeout(drawShare,420)));
  $("#prGames")&&$("#prGames").addEventListener("change",e=>{const s=e.target.closest("[data-pg]");if(s)setPriv(s.dataset.pg,s.value)});
  $("#prAdd")&&$("#prAdd").addEventListener("keydown",e=>{if(e.key==="Enter"){const v=e.target.value.trim();if(v){e.target.value="";setPriv(v,"anon")}}});
  $("#pfOpts").onclick=async e=>{const b=e.target.closest("[data-sec]");if(!b)return;P().S().config.updateSeconds=+b.dataset.sec;renderPerf();const r=await P().call("set_config",{updateSeconds:+b.dataset.sec});if(r)P().S().config=r.config;renderPerf()};
  $$("[data-pv]").forEach(b=>b.onclick=()=>privAction(b.dataset.pv));
  $$("[data-act]").forEach(b=>b.onclick=()=>dataAction(b.dataset.act))}
let wired=false;
function show(){if(!wired){wired=true;wire()}renderPerf();renderPv();load(P().S().config.usageRange);loadPriv()}
window.ADV={show,render:()=>{renderStats();renderPriv();renderPv();renderPerf();if($("#dShare")&&$("#dShare").classList.contains("on"))drawShare()}};
})();
