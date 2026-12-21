/* ---------- rendimiento y datos ---------- */
function renderPerf(){const sec=+P().S().config.updateSeconds||5;$$("#pfOpts [data-sec]").forEach(b=>b.classList.toggle("on",+b.dataset.sec===sec))}
