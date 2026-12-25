/* Anuncio de la 2.0 (Rust): una sola vez, 10 s, sin poder saltarlo (ni Esc ni clic fuera) */
function showIntro(done){
  const en=(S.config.ui&&S.config.ui.lang)==="en",box=$("#dIntro");if(!box){done&&done();return}
  const R=en?[["Memory in use",500,37,"MB","−93%","180–500","20–37"],["Installer size",25.2,6.9,"MB","−73%"],["Idle CPU",2,0.85,"%","−58%"]]
            :[["Memoria en uso",500,37,"MB","−93%","180–500","20–37"],["Tamaño del instalador",25.2,6.9,"MB","−73%"],["CPU en reposo",2,0.85,"%","−58%"]];
  $("#inTitle").textContent=en?"FreePresence 2.0 · Now in Rust":"FreePresence 2.0 · Ahora en Rust";
  $("#inSub").textContent=en?"Same app, rebuilt: lighter and faster.":"La misma app, reconstruida: más ligera y más rápida.";
  $("#inCmp").innerHTML=R.map(r=>`<div class="crow"><b>${r[0]}<em>${r[4]}</em></b><div class="bar2 py"><i data-w="100"></i></div><small>Python · ${r[5]||r[1]} ${r[3]}</small><div class="bar2 rs"><i data-w="${(r[2]/r[1]*100).toFixed(1)}"></i></div><small>Rust · ${r[6]||r[2]} ${r[3]}</small></div>`).join("");
  box.classList.add("on");
  setTimeout(()=>{$$("#dIntro .bar2 i").forEach(i=>i.style.width=i.dataset.w+"%");$("#inBar").style.transform="scaleX(0)"},60);
  let n=10;const tx=$("#inTxt"),tick=()=>{tx.textContent=en?`Closing in ${n} s`:`Se cierra en ${n} s`};tick();
  const iv=setInterval(()=>{n--;if(n<=0){clearInterval(iv);box.classList.remove("on");call("intro_seen");done&&done()}else tick()},1000)}
