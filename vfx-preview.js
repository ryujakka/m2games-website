(()=>{'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const entries=[...document.querySelectorAll('[data-animated-webp]')].map(box=>{
 const im=box.querySelector('img'),btn=box.querySelector('button');
 const state={box,im,btn,poster:im.getAttribute('src'),visible:false,requested:!reduced.matches,playing:false};
 function update(){const play=state.visible&&state.requested;if(play===state.playing)return;state.playing=play;im.src=play?im.dataset.animation:state.poster;btn.textContent=play?btn.dataset.pause:btn.dataset.play;btn.setAttribute('aria-pressed',String(play));}
 state.update=update;btn.addEventListener('click',()=>{state.requested=!state.playing;state.visible=true;update()});return state;
});
if('IntersectionObserver' in window){const observer=new IntersectionObserver(items=>items.forEach(item=>{const s=entries.find(x=>x.box===item.target);if(s){s.visible=item.isIntersecting;s.update()}}),{threshold:0.05});entries.forEach(s=>observer.observe(s.box))}else{entries.forEach(s=>{s.visible=true;s.update()})}
const change=e=>{entries.forEach(s=>{s.requested=!e.matches;s.update()})};
reduced.addEventListener?.('change',change);
})();