/* Marcos del avatar, uno por tema. Lienzo 120, foto de radio 40. */
const MARCO=(()=>{let uid=0;
const f1=n=>(+n).toFixed(1),P=(r,a)=>{const t=a*Math.PI/180;return[60+r*Math.sin(t),60-r*Math.cos(t)]};
const star4=(x,y,s,c)=>`<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.200 1.200-5 0-1.200-1.200z" fill="${c}"/>`;
const at=(r,a,rot,s,body)=>{const[x,y]=P(r,a);return`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a+rot}) scale(${s})">${body}</g>`};
function frame(id){const u="mk"+(++uid),c=FLAME.theme(id).c;
 const g=(a,b,d,k="")=>`<linearGradient id="${u}${k}" x1="0" y1="1" x2=".6" y2="0"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
 const ring=(r,w,o="")=>`<circle cx="60" cy="60" r="${r}" fill="none" stroke="url(#${u})" stroke-width="${w}" ${o}/>`;
 let defs=g(c[0],c[1],c[2]),b="";
 if(id==="classic")b=ring(44,4.500)+ring(50,1,'opacity=".45"')+`<circle cx="60" cy="105" r="10.500" fill="#1b1b1e" stroke="url(#${u})" stroke-width="2"/><svg x="53.500" y="96" width="13" height="17" viewBox="0 0 64 84">${FLAME.svg(id,u+"f").replace(/^<svg[^>]*>|<\/svg>$/g,"")}</svg>`;
 if(id==="amber"){for(let k=0;k<22;k++){const L=[13,8,11,7][k%4];b+=at(44,k*360/22,k%2?8:-6,1,`<path d="M-5.500 2C-5-${L*.5} 1-${L*.6} 1-${L} 5-${L*.55} 6-${L*.3} 5.500 2z" fill="url(#${u})" opacity="${k%4===1?.75:1}"/>`)}
  b+=ring(43.500,4)+[[56,40],[58,150],[57,215],[58,300]].map(([r,a])=>{const p=P(r,a);return`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.300" fill="#ffe48a"/>`}).join("")}
 if(id==="blue"){b=ring(44,4)+`<path d="${(()=>{const p=P(50,-70),q=P(50,-200);return`M${p.map(f1)}A50 50 0 0 0 ${q.map(f1)}`})()}" fill="none" stroke="#a5d4ff" stroke-width="1.200" opacity=".6"/>`;
  const m=P(47,42);b+=`<g transform="translate(${f1(m[0])} ${f1(m[1])}) rotate(-20)"><circle r="13" fill="#0c1538"/><path d="M4.500-9.500A10 10 0 1 0 9.500 4 8 8 0 0 1 4.500-9.500z" fill="#e8f5ff"/></g>`+[[50,85,1],[52,-28,1.500],[53,-55,.9],[48,205,1.600],[53,180,.8],[53,-110,1]].map(([r,a,s])=>star4(...P(r,a),s,"#cfe6ff")).join("")}
 if(id==="green"){b=ring(44,3);const leaf=`<path d="M0 0C-5-3-5-10 0-14 5-10 5-3 0 0z" fill="url(#${u})"/><path d="M0-1v-9" stroke="#0f3d24" stroke-width=".7"/>`;
  for(let k=0;k<20;k++)if(k!==0)b+=at(44,k*18,k%2?55:-55+110*0,[1,.8][k%2],leaf);
  b+=[[54,8],[56,100],[55,170],[56,245],[55,318]].map(([r,a])=>{const p=P(r,a);return`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4" fill="#c6ff5a" opacity=".25"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.700" fill="#e8ff7a"/>`}).join("")}
 if(id==="purple"){b=ring(43.500,3.500)+ring(49,1,'opacity=".6"');for(let k=0;k<12;k++){const s=k%3?.7:1.250;b+=at(48,k*30,0,s,`<path d="M0-9 4-1 0 6-4-1z" fill="url(#${u})"/><path d="M0-9V6L-4-1z" fill="#fff" opacity=".3"/>`)}}
 if(id==="pink"){b=ring(44,4);const fl=(r,a,s)=>at(r,a,a%7,s,[0,72,144,216,288].map(q=>`<path transform="rotate(${q})" d="M0 0C-5-3-4.500-9-1.200-10L0-8.600 1.200-10C4.500-9 5-3 0 0z" fill="#ffc6df" stroke="#ff7eb6" stroke-width=".5"/>`).join("")+`<circle r="2" fill="#d6125f"/>`);
  b+=fl(46,222,1.150)+fl(47,198,.8)+fl(47,246,.8)+fl(46,42,1)+fl(47,64,.7)+[[54,100,30],[55,130,80],[54,305,10],[55,345,60]].map(([r,a,q])=>at(r,a,q,1,`<ellipse rx="3" ry="1.700" fill="#ff9ec8"/>`)).join("")}
 if(id==="gold"){b=ring(44.500,6);for(let k=0;k<36;k++){const p=P(44.500,k*10);b+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1" fill="#8a5c00" opacity=".55"/>`}
  const leaf=`<path d="M0 0C-4-3-4-8 0-12 4-8 4-3 0 0z" fill="url(#${u})" stroke="#7a5200" stroke-width=".5"/>`;for(const s of[-1,1])for(let k=0;k<6;k++)b+=at(50,180+s*(14+k*14),s*-62,.95,leaf);
  b+=`<g transform="translate(60 11)"><path d="M-14 6-16-8-7.500-1 0-12 7.500-1 16-8 14 6z" fill="url(#${u})" stroke="#7a5200" stroke-width=".8" stroke-linejoin="round"/><circle cx="0" cy="1.500" r="2" fill="#ff5a6e"/><circle cx="-8" cy="2.500" r="1.400" fill="#7fc1ff"/><circle cx="8" cy="2.500" r="1.400" fill="#7fc1ff"/></g>`}
 if(id==="cosmic"){const orb=(rot,o)=>`<ellipse cx="60" cy="60" rx="57" ry="46" transform="rotate(${rot} 60 60)" fill="none" stroke="#a5b4fc" stroke-width="1.200" opacity="${o}"/>`;
  b=orb(-30,.85)+orb(35,.6)+orb(90,.4)+ring(43.500,4);const p=P(50,50),q=P(52,235);
  b+=`<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(-20)"><circle r="8" fill="#7c3aed"/><path d="M-7.600-2.500A8 8 0 0 1 7.600-2.500z" fill="#a78bfa"/><ellipse rx="13.500" ry="3.600" fill="none" stroke="#22d3ee" stroke-width="1.800"/><path d="M-7 1.500A8 8 0 0 0 7 1.500z" fill="#6d28d9" opacity="0"/></g><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.500" fill="#22d3ee"/><circle cx="${f1(q[0]-1.300)}" cy="${f1(q[1]-1.300)}" r="1.500" fill="#ecfeff"/>`+[[53,150],[54,-20],[53,-75]].map(([r,a])=>star4(...P(r,a),.8,"#e0f2fe")).join("")}
 if(id==="galaxy"){defs=`<linearGradient id="${u}" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#a855f7"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#5eead4"/></linearGradient>`;
  for(let k=0;k<48;k++){const L=[14,6,10,5,12,7][k%6],p=P(47,k*7.500),q=P(47+L,k*7.500);b+=`<path d="M${p.map(f1)}L${q.map(f1)}" stroke="${["#fff","#c084fc","#f472b6","#5eead4"][k%4]}" stroke-width="${k%2?1.200:2}" stroke-linecap="round"/>`}
  b+=ring(43.500,5)+star4(...P(44,45),1.800,"#fff")+star4(...P(44,225),1.300,"#fff")}
 return`<svg class="marco" viewBox="0 0 120 120"><defs>${defs}</defs>${b}</svg>`}
return id=>window.FLAME?frame(FLAME.theme(id).id):""})();
