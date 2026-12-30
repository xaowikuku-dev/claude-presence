/* Música y Juegos: mientras una portada o un logo no ha bajado, su hueco brilla como los esqueletos */
function imgSkeleton(root){if(!root)return;const watch=i=>{if(i.complete)return;const box=i.parentElement;box.classList.add("img-sk");
    const done=()=>box.classList.remove("img-sk");i.addEventListener("load",done,{once:true});i.addEventListener("error",done,{once:true})};
  new MutationObserver(list=>list.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG")watch(n);else n.querySelectorAll("img").forEach(watch)}))).observe(root,{childList:true,subtree:true})}
/* rueda del mouse fluida: el desplazamiento se acerca poco a poco al destino (sin saltos de una vez) */
function smoothScroll(el){if(!el)return;let target=el.scrollTop,raf=0,ext=false;
  const max=()=>el.scrollHeight-el.clientHeight;
  el.addEventListener("scroll",()=>{if(!raf)target=el.scrollTop});
  el.addEventListener("wheel",e=>{if(e.ctrlKey||e.shiftKey||e.altKey||document.documentElement.dataset.motion==="reduced")return;
    const inner=e.target.closest("pre,textarea,.hcard ul,.conn-list,select");if(inner&&inner!==el&&inner.scrollHeight>inner.clientHeight+1)return;
    if(max()<=0)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*el.clientHeight:e.deltaY;
    target=Math.max(0,Math.min(max(),(raf?target:el.scrollTop)+dy));if(!raf)raf=requestAnimationFrame(step)},{passive:false});
  /* volver arriba de golpe, cortando la inercia que estuviera en marcha */
  el.toTop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;target=0;el.scrollTop=0};
  function step(){const d=target-el.scrollTop;if(Math.abs(d)<.6){el.scrollTop=target;raf=0;return}el.scrollTop+=d*.2;raf=requestAnimationFrame(step)}}
