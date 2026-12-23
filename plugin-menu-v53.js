(()=>{'use strict';
// Shared, delegated disclosure controller: independent of page content scripts.
if(window.__M2_MENU_V53__)return;
window.__M2_MENU_V53__=true;
const list=()=>[...document.querySelectorAll('.m2-plugin-nav')];
const parts=m=>({b:m.querySelector('.m2-plugin-trigger'),p:m.querySelector('.m2-plugin-panel')});
function position(m){
 const {p}=parts(m);if(!p)return;
 p.style.left='0px';
 const r=p.getBoundingClientRect(), w=document.documentElement.clientWidth||window.innerWidth;
 const dx=Math.max(12-r.left,Math.min(0,w-12-r.right));
 p.style.left=dx+'px';
}
function set(m,open,focus=false){
 const {b,p}=parts(m);if(!b||!p)return;
 if(open)position(m);
 m.classList.toggle('is-open',open);
 b.setAttribute('aria-expanded',String(open));
 p.toggleAttribute('inert',!open);
 p.setAttribute('aria-hidden',String(!open));
 if(focus)b.focus();
}
function syncStatuses(m){
 if(window.M2_DATA)return; // V53: 상태는 catalog.json 이 결정
 const cfg=window.SITE_CONFIG||{},en=document.documentElement.lang==='en';
 for(const a of m.querySelectorAll('[data-plugin]')){
  const key=a.dataset.plugin, status=a.querySelector('.m2-plugin-status');
  if(!status)continue;
  if(key==='skystrike'||(key!=='toon'&&typeof cfg[key+'Market']==='string'&&/^https:\/\//i.test(cfg[key+'Market']))){
   status.textContent=en?'On sale':'판매 중';status.classList.add('is-live');
  }
 }
}
function init(){
 for(const m of list()){
  set(m,false);syncStatuses(m);position(m); // 닫힌 패널이 모바일 화면 폭을 넓히지 않게 미리 배치
 }
}
document.addEventListener('click',event=>{
 const target=event.target instanceof Element?event.target:null;
 const b=target?.closest('.m2-plugin-trigger');
 if(b){
  const m=b.closest('.m2-plugin-nav');if(!m)return;
  const {p}=parts(m);if(!p)return;
  event.preventDefault();
  const open=!m.classList.contains('is-open');
  for(const n of list())if(n!==m)set(n,false);
  syncStatuses(m);set(m,open);
  return;
 }
 for(const m of list())if(!target||!m.contains(target))set(m,false);
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){for(const m of list())if(m.classList.contains('is-open'))set(m,false,true);}
});
const layout=()=>{for(const m of list())position(m)};
window.addEventListener('resize',layout);window.addEventListener('load',layout);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
