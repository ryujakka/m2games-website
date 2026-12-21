(()=>{'use strict';
const cfg=window.SITE_CONFIG||{}, en=document.documentElement.lang==='en';
const menus=[...document.querySelectorAll('.m2-plugin-nav')];
function close(menu,focus=false){const b=menu.querySelector('.m2-plugin-trigger'),p=menu.querySelector('.m2-plugin-panel');menu.classList.remove('is-open');b.setAttribute('aria-expanded','false');p.inert=true;if(focus)b.focus()}
for(const menu of menus){
 const button=menu.querySelector('.m2-plugin-trigger'),panel=menu.querySelector('.m2-plugin-panel');
 function position(){panel.style.left='0px';const r=panel.getBoundingClientRect();const shift=Math.min(0,window.innerWidth-12-r.right)+Math.max(0,12-r.left);panel.style.left=shift+'px'}
 button.addEventListener('click',()=>{if(menu.classList.contains('is-open')){close(menu);return}for(const m of menus)if(m!==menu)close(m);position();panel.inert=false;menu.classList.add('is-open');button.setAttribute('aria-expanded','true')});
 for(const link of panel.querySelectorAll('[data-plugin]')){const key=link.dataset.plugin;if(key!=='toon'&&typeof cfg[key+'Market']==='string'&&/^https:\/\//i.test(cfg[key+'Market'])){const status=link.querySelector('.m2-plugin-status');status.textContent=en?'On sale':'판매 중';status.classList.add('is-live')}}
 window.addEventListener('resize',()=>{if(menu.classList.contains('is-open'))position()});
}
document.addEventListener('click',e=>{for(const menu of menus)if(!menu.contains(e.target))close(menu)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const menu of menus)if(menu.classList.contains('is-open'))close(menu,true)});
})();
