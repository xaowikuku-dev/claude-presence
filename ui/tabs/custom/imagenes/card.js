/* imagen propia del presence: hasta 3 imágenes por cuenta. Se recortan cuadradas y se convierten aquí (512×512, WebP, sin metadatos); el servidor las vuelve a revisar */
Object.assign(I18N.es,{img_d2:"La imagen que verán en tu perfil de Discord. Sube la tuya, elige una de FreePresence o pega un enlace.",img_change:"Cambiar imagen",
img_m_t:"Imagen de tu presence",img_m_d:"Elige la que verán en tu perfil de Discord.",img_mine:"Tus imágenes",img_fp:"De FreePresence",
img_hide:"Tu imagen no se verá si no hay nada que mostrar.",img_hide_btn:"Mostrar siempre",img_upload:"Subir imagen",img_upload_sub:"PNG, JPG o WebP",img_link:"Pegar un enlace",img_link_ph:"https://… o clave de imagen",img_use:"Usar",img_done:"Listo",
img_c_t:"Ajusta tu imagen",img_c_d:"Mueve y acerca. Se guardará cuadrada, a 512 × 512.",img_zoom:"Zoom",img_cancel:"Cancelar",img_upload_go:"Subir",img_uploading:"Subiendo…",
img_yours:"Tu imagen",img_fpname:"Imagen de FreePresence",img_linkname:"Enlace o clave",img_count:"{n} de {m} imágenes subidas",img_del:"Borrar",img_del_ask:"¿Borrar esta imagen?",
img_full:"Ya tienes 3 imágenes. Borra una para subir otra.",img_ok:"Imagen subida.",
img_e_rejected:"No se subió: la imagen no cumple las normas. Prueba con otra.",img_e_busy:"No se pudo revisar la imagen ahora. Inténtalo más tarde.",img_e_offline:"Sin conexión. Revisa tu internet e inténtalo otra vez.",
img_e_full:"Ya tienes 3 imágenes. Borra una para subir otra.",img_e_cap:"Por ahora no se aceptan más imágenes. Inténtalo más adelante.",img_e_rate:"Subiste muchas imágenes hoy. Prueba mañana.",
img_e_big:"La imagen pesa demasiado.",img_e_bad:"Ese archivo no es una imagen válida (PNG, JPG o WebP).",img_e_login:"No se reconoció tu instalación. Activa el contador online en Avanzado y vuelve a intentarlo."});
Object.assign(I18N.en,{img_d2:"The image shown on your Discord profile. Upload your own, pick one from FreePresence or paste a link.",img_change:"Change image",
img_m_t:"Your presence image",img_m_d:"Choose the one shown on your Discord profile.",img_mine:"Your images",img_fp:"From FreePresence",
img_hide:"Your image won't show when there is nothing to show.",img_hide_btn:"Always show",img_upload:"Upload image",img_upload_sub:"PNG, JPG or WebP",img_link:"Paste a link",img_link_ph:"https://… or image key",img_use:"Use",img_done:"Done",
img_c_t:"Adjust your image",img_c_d:"Move and zoom. It is saved square, at 512 × 512.",img_zoom:"Zoom",img_cancel:"Cancel",img_upload_go:"Upload",img_uploading:"Uploading…",
img_yours:"Your image",img_fpname:"FreePresence image",img_linkname:"Link or key",img_count:"{n} of {m} images uploaded",img_del:"Delete",img_del_ask:"Delete this image?",
img_full:"You already have 3 images. Delete one to upload another.",img_ok:"Image uploaded.",
img_e_rejected:"Not uploaded: the image doesn't meet the rules. Try another one.",img_e_busy:"The image couldn't be checked right now. Try again later.",img_e_offline:"No connection. Check your internet and try again.",
img_e_full:"You already have 3 images. Delete one to upload another.",img_e_cap:"No more images are accepted for now. Try again later.",img_e_rate:"You uploaded many images today. Try tomorrow.",
img_e_big:"The image is too large.",img_e_bad:"That file isn't a valid image (PNG, JPG or WebP).",img_e_login:"Your installation wasn't recognized. Turn on the online counter in Advanced and try again."});
const IM={items:[],max:3,loaded:false,up:false,bmp:null,z:100,ox:0,oy:0,asking:null};
const IM_DEF="https://claude-presence.willig.workers.dev/img/sin_actividad.png";
const IM_LIB=["sin_actividad.png","freepresence.png","claude.png","icono.png"].map(n=>"https://claude-presence.willig.workers.dev/img/"+n);
const imCur=()=>($('[data-k="largeImage"]')||{}).value||"";
const imSet=v=>{const i=$('[data-k="largeImage"]');if(!i)return;i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));imRender()};
const imThumb=(u,cls)=>`<span class="im-a ${cls||""}">${/^https?:\/\//.test(u)?`<img src="${esc(u)}" alt="">`:"·"}</span>`;
function imNote(msg,bad){const n=$("#imNote");if(!n)return;n.hidden=!msg;n.textContent=msg||"";n.classList.toggle("bad",!!bad)}
function imRender(){const th=$("#imThumb");if(!th)return;const cur=imCur(),mine=IM.items.find(x=>x.url===cur);
  th.innerHTML=imThumb(cur).replace('class="im-a "','class="im-a" style="width:100%;height:100%"');
  $("#imName").textContent=mine?t("img_yours"):IM_LIB.includes(cur)||cur===IM_DEF?t("img_fpname"):t("img_linkname");
  $("#imSub").textContent=IM.loaded?t("img_count").replace("{n}",IM.items.length).replace("{m}",IM.max):"";
  const g=$("#imGrid");if(!g)return;
  $("#imCount").textContent=IM.items.length+" / "+IM.max;
  g.innerHTML=IM.items.map(x=>`<div class="im-sl${x.url===cur?" on":""}" data-u="${esc(x.url)}">${imThumb(x.url)}${x.url===cur?'<span class="im-ck">✓</span>':""}<button class="im-rm" data-d="${esc(x.token)}" title="${esc(t("img_del"))}">🗑</button></div>`).join("")
   +(IM.up?`<div class="im-sl ld"><span class="im-a"></span><div class="im-pr">${t("img_uploading")}</div></div>`:"")
   +(IM.items.length+(IM.up?1:0)<IM.max?`<div class="im-sl add" id="imAdd"><b>⬆</b><span>${t("img_upload")}</span><small>${t("img_upload_sub")}</small></div>`:"");
  $("#imLib").innerHTML=IM_LIB.map(u=>imThumb(u,u===cur?"on":"").replace("<span",`<span data-u="${u}"`)).join("");
  $("#imLinkBtn").textContent="🔗 "+t("img_link");imHideNote(cur)}
/* con «Ocultar si no hay nada que mostrar», una imagen propia no se ve cuando no hay juego, música ni Claude: se avisa (las de FreePresence no) */
function imHideNote(cur){const h=$("#imHide"),c=$('[data-k="hideWhenNothing"]');if(!h)return;const own=/^https?:\/\//.test(cur)&&!cur.startsWith("https://claude-presence.willig.workers.dev/img/");
  h.hidden=!(own&&c&&c.checked);$("#imHideT").textContent=t("img_hide");$("#imHideBtn").textContent=t("img_hide_btn")}
async function imLoad(){const r=await call("uimg_list");if(r&&r.ok){IM.items=r.items||[];IM.max=r.max||3;IM.loaded=true}else if(!IM.loaded)imNote(t("img_e_"+((r&&r.err)||"offline")),true);imRender()}
function imOpen(){imShow("main");imNote("");$("#dImgs").classList.add("on");imRender();imLoad()}
function imShow(w){$("#imMain").hidden=w!=="main";$("#imCrop").hidden=w!=="crop"}
/* recorte cuadrado con zoom */
function imDraw(c,k){const b=IM.bmp,s=320/Math.min(b.width,b.height)*IM.z/100,x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);x.imageSmoothingQuality="high";x.drawImage(b,IM.ox*k,IM.oy*k,b.width*s*k,b.height*s*k)}
function imClamp(){const b=IM.bmp,s=320/Math.min(b.width,b.height)*IM.z/100;IM.ox=Math.min(0,Math.max(320-b.width*s,IM.ox));IM.oy=Math.min(0,Math.max(320-b.height*s,IM.oy))}
async function imPick(file){imNote("");if(!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)){imNote(t("img_e_bad"),true);return}
  try{IM.bmp=await createImageBitmap(file)}catch(e){imNote(t("img_e_bad"),true);return}
  IM.z=100;$("#imZoom").value=100;const s=320/Math.min(IM.bmp.width,IM.bmp.height);IM.ox=(320-IM.bmp.width*s)/2;IM.oy=(320-IM.bmp.height*s)/2;imShow("crop");imDraw($("#imCv"),1)}
function imBlob(c,type,q){return new Promise(ok=>c.toBlob(ok,type,q))}
async function imExport(){const c=document.createElement("canvas");c.width=c.height=512;imDraw(c,512/320);
  for(const [type,qs] of [["image/webp",[.9,.8,.65,.5]],["image/jpeg",[.9,.75,.6]]])for(const q of qs){const b=await imBlob(c,type,q);if(b&&b.type===type&&b.size<=300*1024)return b}
  const p=await imBlob(c,"image/png");return p&&p.size<=300*1024?p:null}
const imB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.readAsDataURL(b)});
async function imUpload(){if(IM.up||!IM.bmp)return;IM.up=true;imShow("main");imNote("");imRender();
  let r=null;try{const b=await imExport();r=b?await call("uimg_upload",await imB64(b)):{ok:false,err:"big"}}catch(e){r=null}
  IM.up=false;IM.bmp=null;
  if(r&&r.ok){IM.items.push(r.item);imSet(r.item.url);imNote(t("img_ok"))}else imNote(t("img_e_"+((r&&r.err)||"offline")),true);
  imRender();imLoad()}
async function imDelete(token){const x=IM.items.find(i=>i.token===token);if(!x)return;
  const r=await call("uimg_delete",token);if(!r||!r.ok){imNote(t("img_e_"+((r&&r.err)||"offline")),true);return}
  IM.items=IM.items.filter(i=>i.token!==token);if(imCur()===x.url)imSet(IM_DEF);imNote("");imRender()}
(function(){const $x=s=>document.querySelector(s);if(!$x("#imChange"))return;
  $x("#imChange").onclick=imOpen;$x("#imX").onclick=$x("#imClose").onclick=()=>$x("#dImgs").classList.remove("on");
  $x("#imFile").onchange=e=>{const f=e.target.files[0];e.target.value="";imPick(f)};
  $x("#imGrid").addEventListener("click",e=>{const d=e.target.closest("[data-d]");
    if(d){if(IM.asking===d.dataset.d){IM.asking=null;imDelete(d.dataset.d)}else{IM.asking=d.dataset.d;imNote(t("img_del_ask")+" "+t("img_del")+" → 🗑")}return}
    if(e.target.closest("#imAdd")){if(!IM.up)$x("#imFile").click();return}
    const s=e.target.closest("[data-u]");if(s)imSet(s.dataset.u)});
  $x("#imLib").addEventListener("click",e=>{const s=e.target.closest("[data-u]");if(s)imSet(s.dataset.u)});
  $x("#imLinkBtn").onclick=()=>{const r=$x("#imLinkRow");r.hidden=!r.hidden;if(!r.hidden){const c=imCur();$x("#imLink").value=IM.items.some(i=>i.url===c)||IM_LIB.includes(c)?"":c}};
  $x("#imLinkOk").onclick=()=>{const v=$x("#imLink").value.trim();if(!v)return;if(!/^https:\/\/\S+$/i.test(v)&&!/^[A-Za-z0-9_.-]{1,64}$/.test(v)){imNote(t("img_e_bad"),true);return}imSet(v);imNote("")};
  $x("#imHideBtn").onclick=()=>{const c=$x('[data-k="hideWhenNothing"]');if(c){c.checked=false;c.dispatchEvent(new Event("change",{bubbles:true}))}imRender()};
  $x("#imCCancel").onclick=()=>{IM.bmp=null;imShow("main")};$x("#imCOk").onclick=imUpload;
  const cv=$x("#imCv");let drag=null;
  cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox:IM.ox,oy:IM.oy};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag||!IM.bmp)return;IM.ox=drag.ox+e.clientX-drag.x;IM.oy=drag.oy+e.clientY-drag.y;imClamp();imDraw(cv,1)};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  $x("#imZoom").oninput=e=>{if(!IM.bmp)return;const b=IM.bmp,m=Math.min(b.width,b.height),s0=320/m*IM.z/100,cx=(160-IM.ox)/s0,cy=(160-IM.oy)/s0;IM.z=+e.target.value;const s1=320/m*IM.z/100;IM.ox=160-cx*s1;IM.oy=160-cy*s1;imClamp();imDraw(cv,1)}})();
window.UIMG={render:imRender};
