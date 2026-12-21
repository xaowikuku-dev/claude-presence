(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S={config:{ui:{}},runtime:{}},lang="es",api=null,pvTimer=null,saveTimer=null,booted=false;
const t=k=>(I18N[lang]||I18N.es)[k]??k;
