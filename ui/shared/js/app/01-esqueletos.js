/* skeletons: se pintan al abrir y se funden (200 ms) cuando llega el primer dato real */
const SKR=n=>Array(n).fill('<div class="skr"><i class="sk-b c"></i><div><i class="sk-b l"></i><i class="sk-b s"></i></div><i class="sk-b r"></i></div>').join("");
function skFill(sel,h){const e=$(sel);if(e&&!e.children.length){e.dataset.sk="1";e.innerHTML=h}}
const SK_T0=performance.now();/* al abrir la app el esqueleto dura 1 s fijo; luego se funde apenas llegan los datos */
function skWait(fn){const r=1000-(performance.now()-SK_T0);if(r>0){setTimeout(fn,r);return true}return false}
function skDone(sel){if(skWait(()=>skDone(sel)))return;const e=typeof sel==="string"?$(sel):sel;if(!e)return;e.classList.remove("skt");if(!e.dataset.sk)return;delete e.dataset.sk;e.classList.remove("rv");void e.offsetWidth;e.classList.add("rv")}
function skInit(){skFill("#kv",'<div class="sk-kv">'+Array(8).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#mArtists",SKR(5));skFill("#mRecent",SKR(5));skFill("#gHist",SKR(5));
  skFill("#uTiles",'<div class="sk-tiles">'+Array(4).fill('<i class="sk-b"></i>').join("")+'</div>');skFill("#uChart",'<i class="sk-b sk-chart"></i>');skFill("#uGames",SKR(3));skFill("#uArtists",SKR(3));
  const dc=$("#card .dc");if(dc&&!dc.querySelector(".skpv"))dc.insertAdjacentHTML("beforeend",'<div class="skpv"><i class="sk-b a"></i><div><i class="sk-b l"></i><i class="sk-b m"></i><i class="sk-b s"></i></div></div>')}
function pvDone(){if(skWait(pvDone))return;const c=$("#card");if(!c||!c.classList.contains("skl"))return;c.classList.remove("skl");const p=c.querySelector(".skpv");if(p)p.remove();const dc=c.querySelector(".dc");if(dc){dc.classList.remove("rv");void dc.offsetWidth;dc.classList.add("rv")}}
window.FPSK={skDone,skInit};
