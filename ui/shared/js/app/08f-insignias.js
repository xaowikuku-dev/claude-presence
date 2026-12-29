/* Tus insignias: progreso al siguiente nivel y cuáles salen en el perfil (hasta 6). Definiciones en badges-data.js */
let BDG=null,bdAll=false;
const MOCK_BDG={nums:{minutes:5964,days:41,best:11,podium:5,champ:0,hours:212,topGame:64,games:2,songs:1340,artists:44,night:false,duo:true,first:1,founder:1,ny2027:0,pcs:0},show:["streak","minutes"],
  earned:{"streak:1":1,"streak:2":1,"streak:3":1,"minutes:1":1,"days:1":1,"days:2":1,"podium:1":1,"podium:2":1,"gamer:1":1,"gamer:2":1,"gamer:3":1,"loyal:1":1,"loyal:2":1,"music:1":1,"music:2":1,"artists:1":1,"duo:1":1,"first:1":1,"founder:1":1}};
const bdLang=()=>lang==="en"?"en":"es";
const bdLevel=id=>{let n=0;for(const k in BDG.earned){const[i,l]=k.split(":");if(i===id)n=Math.max(n,+l)}return n};
const bdIcon=(b,l)=>b.id==="streak"?(window.FLAME?FLAME.svg(flameColorFor(b.steps[Math.max(0,l-1)]),"bd"+l):""):medal(b,Math.max(1,l),44);
const flameColorFor=d=>["classic","amber","blue","green","purple","pink","gold","cosmic","galaxy"][Math.max(0,[1,3,7,14,30,60,100,200,365].filter(x=>x<=d).length-1)];
async function loadBadges(){BDG=api?await call("get_badges"):MOCK_BDG;renderBadges()}
function renderBadges(){const box=$("#bdList");if(!box||!BDG)return;const L=bdLang();
  const got=BADGES.filter(b=>bdLevel(b.id)),list=[...got,...BADGES.filter(b=>!bdLevel(b.id))];
  $("#bdCount").textContent=t("bd_count").replace("{n}",got.length).replace("{m}",BADGES.length);
  box.innerHTML=(bdAll?list:list.slice(0,5)).map(b=>{const l=bdLevel(b.id),next=b.steps[l],many=b.steps.length>1,n=Number(BDG.nums[b.key]||0),num=x=>Number(x).toLocaleString(LOC());
    const title=b[L]+(l&&many&&b.id!=="streak"?": "+LEVELS[L][l-1]:"");
    const sub=!many?t("bd_d_"+b.id):next?t("bd_next").replace("{a}",num(Math.min(n,next))).replace("{b}",num(next)).replace("{u}",t("bd_u_"+b.id)):t("bd_max");
    const color=b.id==="streak"?"var(--accent)":METALS[Math.min(4,l)][0];
    return`<div class="bd-row${l?"":" lock"}"><span class="${b.id==="streak"?"bd-fl":""}">${bdIcon(b,l)}</span><div><b>${esc(title)}</b><small>${sub}</small>${many&&next?`<div class="bd-bar"><i style="width:${Math.min(100,n/next*100)}%;background:${color}"></i></div>`:""}</div>${l?`<input type="checkbox" data-bd="${b.id}" title="${t("bd_show")}"${BDG.show.includes(b.id)?" checked":""}>`:"<span></span>"}</div>`}).join("");
  const more=$("#bdMore");more.hidden=list.length<=5;more.textContent=bdAll?t("bd_less"):t("bd_all").replace("{n}",BADGES.length)}
function bdWire(){$("#bdMore").onclick=()=>{bdAll=!bdAll;renderBadges()};
  $("#bdList").addEventListener("change",e=>{const id=e.target.dataset.bd;if(!id)return;
    if(e.target.checked&&BDG.show.length>=6){e.target.checked=false;toast(t("bd_full"));return}
    BDG.show=e.target.checked?[...BDG.show,id]:BDG.show.filter(x=>x!==id);call("badge_show",BDG.show)})}
