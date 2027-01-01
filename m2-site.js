/* M2_SITE_VERSION=540 */
/* V53: data/*.json 에서 생성된 m2-data.js 를 화면에 연결한다.
   데이터가 없거나 잘못되면 HTML에 있는 기존 내용을 그대로 둔다. */
(()=>{'use strict';
const D=window.M2_DATA;if(!D||D.schemaVersion!==1)return;
const script=document.currentScript,root=(script&&script.getAttribute('src')||'').replace(/m2-site\.js.*$/,'');
const docLang=()=>document.documentElement.lang==='en'?'en':'ko';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ext=u=>/^(https?:|mailto:)/i.test(u);
// https / http / mailto / 사이트 내부 경로만 허용
const safe=u=>{u=String(u??'').trim();if(!u||/[\u0000-\u001f\\]/.test(u)||u.startsWith('//'))return '';if(ext(u))return u;return /^[^/?#]*:/.test(u)?'':u};
const url=u=>{u=safe(u);return u&&!ext(u)&&!/^[#/]/.test(u)?root+u:u};
const pick=(o,l)=>o&&typeof o==='object'?(o[l]||o.ko||o.en||''):String(o??'');
const label=(o,m)=>{if(m!=='both')return esc(pick(o,m));const k=pick(o,'ko'),e=pick(o,'en');return k===e?esc(k):`<span lang="ko">${esc(k)}</span><span lang="en">${esc(e)}</span>`};
const STATUS={on_sale:{ko:'판매 중',en:'On sale'},coming_soon:{ko:'판매 준비 중',en:'Coming soon'},off_sale:{ko:'판매 중단',en:'Not for sale'}};
const products=new Map((D.products||[]).map(p=>[p.id,p]));
const live=p=>p.saleStatus==='on_sale'&&/^https:\/\//i.test(p.store&&p.store.url||'');
const statusOf=p=>STATUS[live(p)?'on_sale':p.saleStatus==='on_sale'?'coming_soon':p.saleStatus]||STATUS.coming_soon;
const detail=p=>p.detailPath||'product?id='+encodeURIComponent(p.id);

/* ---------- 브랜드 글자색: 상품 이름 속 'Abyss'만 색을 바꾼다 ---------- */
const BR={word:'Abyss',color:'#ff7a2a',cards:false,pages:false,...(D.brand||{})};
const brandRe=()=>!String(BR.word||'').trim()?null:new RegExp(String(BR.word).trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');
function brandHTML(text){const re=brandRe();if(!re)return esc(text);let o='',i=0;for(const m of String(text).matchAll(re)){o+=esc(text.slice(i,m.index))+`<span class="m2-brand">${esc(m[0])}</span>`;i=m.index+m[0].length}return o+esc(String(text).slice(i))}
function brandCSS(){if(!brandRe()||document.getElementById('m2-brand-css'))return;const s=document.createElement('style');s.id='m2-brand-css';s.textContent=`.m2-brand{color:${/^#[0-9a-f]{6}$/i.test(BR.color)?BR.color:'#ff7a2a'}!important}`;document.head.append(s)}
// 기존 Abyss 상품 소개 페이지의 큰 제목
function brandPage(){const k=document.body.dataset.m2Page;if(!BR.pages||!brandRe()||!k||![...products.values()].some(p=>p.detailPath===k))return;
 const h=[...document.querySelectorAll('main h1,main h2')].find(x=>brandRe().test(x.textContent));if(!h)return;const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())if(!w.currentNode.parentElement.closest('.m2-brand')&&brandRe().test(w.currentNode.data))a.push(w.currentNode);
 for(const n of a){const t=document.createElement('template');t.innerHTML=brandHTML(n.data);n.replaceWith(t.content)}}

/* ---------- 공통 메뉴 ---------- */
function navItem(x,m,cur){
 let p=null;if(x.type==='product'){p=products.get(x.product);if(!p)return ''}
 const href=p?detail(p):x.href,img=p?p.thumbnail:x.image,title=p?(p.menuTitle||p.title):x.label,desc=p?p.summary:x.description,h=url(href);
 if(!h)return '';
 return `<a class="m2-plugin-item" href="${esc(h)}"${cur.has(h)?' aria-current="page"':''}${p?` data-plugin="${esc(p.id)}"`:''}>${img&&safe(img)?`<img src="${esc(url(img))}" alt="" width="144" height="81">`:''}<span class="m2-plugin-info"><strong>${p&&BR.cards&&(m!=='both'||pick(title,'ko')===pick(title,'en'))?brandHTML(pick(title,m==='both'?'ko':m)):label(title,m)}</strong>${desc&&pick(desc,'ko')?`<span class="m2-plugin-desc">${label(desc,m)}</span>`:''}${p?`<span class="m2-plugin-status${live(p)?' is-live':''}">${label(statusOf(p),m)}</span>`:''}</span></a>`;
}
function renderNav(nav){
 const m=/^(page|product)$/.test(document.body.dataset.m2Page||'')&&lang()==='en'?'en':nav.dataset.m2Nav||'ko',cur=new Map(),panels=new Set();
 // 페이지마다 이미 표시해 둔 '현재 위치'를 그대로 이어받는다
 nav.querySelectorAll('a[aria-current]').forEach(a=>cur.set(a.getAttribute('href'),a.getAttribute('aria-current')));
 nav.querySelectorAll('.m2-plugin-trigger.is-current').forEach(b=>panels.add(b.getAttribute('aria-controls')));
 const keep=[...nav.querySelectorAll('.m2-language-switch')];
 const here=location.pathname.replace(/\.html$/,'').split('/').pop()+location.search;
 const html=(D.navigation||[]).map(x=>{
  if(x.type==='group'){
   const inner=(x.items||[]).map(i=>navItem(i,m,cur)).join('');if(!inner)return '';
   const id=x.panelId||'m2-panel-'+x.id;
   return `<div class="m2-plugin-nav${x.cssClass?' '+esc(x.cssClass):''}"><button type="button" class="m2-plugin-trigger${panels.has(id)?' is-current':''}" aria-expanded="false" aria-controls="${esc(id)}">${label(x.label,m)}<span class="m2-plugin-indicator" aria-hidden="true"></span></button><div class="m2-plugin-panel" id="${esc(id)}" inert aria-hidden="true"><div class="m2-plugin-inner">${inner}</div></div></div>`;
  }
  const h=url(x.href);if(!h)return '';
  const c=cur.get(h)||(/^(page|product)\?/.test(x.href)&&x.href===here?'page':'');
  return `<a${c?` aria-current="${esc(c)}"`:''} href="${esc(h)}"${/^https?:/i.test(h)?' target="_blank" rel="noopener noreferrer"':''}>${label(x.label,m)}</a>`;
 }).join('');
 if(!html)return;
 nav.innerHTML=html;nav.append(...keep);
}

/* ---------- 메인 제품 바로가기 ---------- */
function renderHome(box){
 const l=docLang(),items=[...products.values()].filter(p=>p.home&&p.home.show).sort((a,b)=>(a.home.order||0)-(b.home.order||0));
 if(!items.length)return;
 box.innerHTML=items.map(p=>{const fab=/^fab$/i.test(p.store&&p.store.platform||'');
  const s=live(p)?(fab?(l==='en'?'Available on Fab':'FAB 정식 판매 중'):STATUS.on_sale[l]):statusOf(p)[l];
  const color=/^#[0-9a-f]{3,8}$/i.test(p.home.color||'')?` style="--product-color:${p.home.color}"`:p.home.cssClass?'':' style="--product-color:#9cb9ff"';
  return `<a data-product-id="${esc(p.id)}" class="home-product${p.home.cssClass?' '+esc(p.home.cssClass):''}" href="${esc(url(detail(p)))}"${color}><strong>${esc(pick(p.home.title||p.title,l))}</strong><span>${esc(s)}</span></a>`}).join('');
}

/* ---------- 제품 페이지의 판매 버튼 ---------- */
function applyStore(){
 document.querySelectorAll('.market-action[data-product],[data-confirmed-product]').forEach(el=>{
  const p=products.get(el.dataset.product||el.dataset.confirmedProduct);if(!p||live(p))return;
  const a=el.querySelector('a[href]'),text=p.pendingText||statusOf(p).ko;
  if(a){const b=document.createElement('button');b.type='button';b.disabled=true;b.className=a.className;b.append(...a.childNodes);a.replaceWith(b)}
  el.dataset.pendingStatus=text;
  const s=el.querySelector('[data-market-status],.sale-status,small');if(s)s.textContent=text;
 });
}

/* ---------- 본문 글·이미지·링크 ---------- */
const TAGS=new Set(['A','STRONG','B','EM','I','SPAN','BR','SMALL','CODE','SUP','SUB','MARK','U']);
function clean(html){
 const t=document.createElement('template');t.innerHTML=String(html);
 (function walk(n){for(const c of [...n.childNodes]){
  if(c.nodeType===3)continue;
  if(c.nodeType!==1){c.remove();continue}
  if(!TAGS.has(c.tagName)){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE)$/i.test(c.tagName))c.remove();else{walk(c);c.replaceWith(...c.childNodes)}continue}
  for(const a of [...c.attributes]){const k=a.name;
   if(k==='href'){if(!safe(a.value))c.removeAttribute(k)}
   else if(k==='style'){const q=(a.value.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{6}|rgb\(\d+, ?\d+, ?\d+\))\s*(?:;|$)/i)||[])[1];if(q)c.setAttribute('style','color:'+q);else c.removeAttribute('style')}
   else if(!(k==='class'||k==='lang'||k==='target'||k==='rel'||k.startsWith('aria-')))c.removeAttribute(k)}
  if(c.getAttribute('target')==='_blank')c.setAttribute('rel','noopener noreferrer');
  walk(c)}})(t.content);
 return t.content;
}
// 편집기에서 정한 글자 크기, 색, 정렬, 간격. 숫자와 정해진 값만 통과한다.
function styleRule(s,phone){const n=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b?v:null,o=[];let v;s=s||{};
 if((v=n(s.fs,8,200))!=null)o.push(`font-size:${phone||v<=26?v+'px':`clamp(26px,${(v/11).toFixed(2)}vw,${v}px)`}`);
 if(/^#[0-9a-f]{6}$/i.test(s.color||''))o.push('color:'+s.color);if((v=n(s.fw,100,900))!=null)o.push('font-weight:'+v);
 if(/^(left|center|right)$/.test(s.ta||''))o.push('text-align:'+s.ta);if((v=n(s.lh,.8,4))!=null)o.push('line-height:'+v);
 if((v=n(s.mt,0,600))!=null)o.push(`margin-top:${v}px`);if((v=n(s.mb,0,600))!=null)o.push(`margin-bottom:${v}px`);
 if((v=n(s.w,5,100))!=null)o.push(`width:${v}%`,'max-width:100%','height:auto');
 if(/^(left|center|right)$/.test(s.ia||''))o.push('display:block',`margin-left:${s.ia==='left'?0:'auto'}`,`margin-right:${s.ia==='right'?0:'auto'}`);
 return o.map(x=>x+'!important').join(';')}
function bindStyles(c){const a=[],b=[];for(const[k,s]of Object.entries(c.styles||{})){const m=k.match(/^(m2|text):([\w-]+)$/);if(!m||!s)continue;const q=`[data-${m[1]}="${m[2]}"]`,p=styleRule(s.pc),o=styleRule(s.mo,true);if(p)a.push(`${q}{${p}}`);if(o)b.push(`${q}{${o}}`)}
 let e=document.getElementById('m2-page-style');const css=a.join('')+(b.length?`@media(max-width:768px){${b.join('')}}`:'');if(!css){e?.remove();return}if(!e){e=document.createElement('style');e.id='m2-page-style';document.head.append(e)}e.textContent=css}
function bind(){
 const key=document.body.dataset.m2Page,c=key&&D.content&&D.content[key];if(!c)return;
 if(c.meta){if(c.meta.title&&document.title!==c.meta.title)document.title=c.meta.title;
  const d=document.querySelector('meta[name="description"]');if(d&&c.meta.description)d.content=c.meta.description}
 bindStyles(c);
 const norm=document.createElement('template');
 document.querySelectorAll('[data-m2]').forEach(el=>{
  const e=(c.items||{})[el.dataset.m2];if(!e)return;
  if(e.hidden){el.hidden=true;el.style.setProperty('display','none','important');return}
  if(typeof e.html==='string'){norm.innerHTML=e.html;if(norm.innerHTML!==el.innerHTML)el.replaceChildren(clean(e.html))}
  if(typeof e.href==='string'&&e.href!==el.getAttribute('href')&&safe(e.href))el.setAttribute('href',e.href);
  if(typeof e.src==='string'&&e.src!==el.getAttribute('src')&&safe(e.src)){el.setAttribute('src',e.src);el.removeAttribute('srcset')}
  if(el.tagName==='IMG'&&typeof e.alt==='string'&&e.alt!==el.alt)el.alt=e.alt;
 });
 if(c.append&&c.append.length){const s=document.createElement('section');s.className='section m2-added';s.innerHTML=`<div class="wrap">${blocks(c.append,docLang(),'added')}</div>`;const main=document.querySelector('main');if(main)main.append(s)}
}

/* ---------- 새 페이지 블록 ---------- */
const youtube=u=>{const m=String(u||'').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/);return m?m[1]:''};
const rich=s=>{const d=document.createElement('div');d.append(clean(s));return d.innerHTML};
function blocks(list,l,group){
 return (list||[]).filter(b=>b&&b.published!==false).map((b,i)=>{
  const title=pick(b.title,l),text=pick(b.text,l),h=title?`<h2>${esc(title)}</h2>`:'',p=text?`<p>${esc(text).replace(/\n/g,'<br>')}</p>`:'',g=`${group}-${i}`;let x='';
  const pic=(o,k)=>safe(o.image)?`<figure><img src="${esc(url(o.image))}" alt="${esc(pick(o.title,l))}" loading="lazy" data-lb-group="${esc(k)}">${pick(o.title,l)?`<figcaption>${esc(pick(o.title,l))}</figcaption>`:''}</figure>`:'';
  switch(b.type){
   case'image':x=pic(b,g)+p;break;
   case'gallery':x=h+p+`<div class="m2-b-grid">${(b.images||[]).filter(o=>o&&o.published!==false).map(o=>pic(o,g)).join('')}</div>`;break;
   case'video':{const y=youtube(b.url),v=safe(b.url);x=h+p+(y?`<div class="m2-b-video"><iframe loading="lazy" title="${esc(title||'영상')}" src="https://www.youtube-nocookie.com/embed/${y}" allowfullscreen></iframe></div>`:/\.(mp4|webm)(?:[?#]|$)/i.test(v)?`<video class="m2-b-movie" controls preload="metadata" src="${esc(url(v))}"></video>`:v?`<a class="button" href="${esc(url(v))}" target="_blank" rel="noopener noreferrer">${esc(title||'영상 보기')}</a>`:'');break}
   case'button':{const v=url(b.url);x=v?`<a class="button primary" href="${esc(v)}"${/^https?:/i.test(v)?' target="_blank" rel="noopener noreferrer"':''}>${esc(text||title)}</a>`:'';break}
   case'cards':x=h+p+`<div class="m2-b-cards">${(b.items||[]).map(o=>`<article>${pic({image:o.image},g)}<h3>${esc(pick(o.title,l))}</h3><p>${esc(pick(o.text,l)).replace(/\n/g,'<br>')}</p></article>`).join('')}</div>`;break;
   case'html':{let v=safe(b.url);if(!/^embeds\//.test(v))break;const inner=new URLSearchParams(location.search).get('view');if(inner&&/^(?:[\w-]+\/)*[\w-]+\.html$/.test(inner))v=v.slice(0,v.lastIndexOf('/')+1)+inner;x=h+`<iframe class="m2-b-html" src="${esc(url(v)+(/^(ko|en)$/.test(new URLSearchParams(location.search).get('lang'))&&!/[?#]/.test(v)?'?lang='+new URLSearchParams(location.search).get('lang'):'')+(/^#[\w-]{1,80}$/.test(location.hash)&&!v.includes('#')?location.hash:''))}" title="${esc(title||'삽입한 페이지')}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads" allow="clipboard-write; fullscreen" allowfullscreen${Number(b.height)>0?` style="height:${Math.min(6000,Math.max(120,Number(b.height)))}px"`:' data-m2-auto'}></iframe>`;break}
   case'rich':x=h+`<div class="m2-b-rich">${(Array.isArray(b.paragraphs)?b.paragraphs:[]).map(q=>`<p>${rich(pick(q,l))}</p>`).join('')}</div>`;break;
   default:x=h+p}
  return x?`<section class="m2-b${b.type==='html'&&b.full?' m2-b-full':''}">${x}</section>`:''}).join('');
}
 // 삽입한 페이지가 알려 준 높이에 맞춘다. 다른 창에서 온 메시지는 무시한다.
const grow=new WeakMap();
addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object')return;
 for(const f of document.querySelectorAll('iframe.m2-b-html'))if(f.contentWindow===e.source){
  if(typeof d.m2EmbedScroll==='number'&&d.m2EmbedScroll>=0&&'m2Auto'in f.dataset){const y=Math.min(d.m2EmbedScroll,f.offsetHeight);setTimeout(()=>scrollTo({top:Math.max(0,f.getBoundingClientRect().top+scrollY+y-12)}),90);return}
  const n=d.m2EmbedHeight;if(typeof n!=='number'||!(n>0)||!('m2Auto'in f.dataset))return;
  // 높이가 스스로 계속 늘어나는 페이지는 멈춘다
  const now=Date.now(),c=grow.get(f)||{h:0,n:0,t:0},want=Math.min(60000,Math.ceil(n));if(Math.abs(want-c.h)<2)return;if(now-c.t>1500)c.n=0;if(want>c.h&&++c.n>12)return;c.h=want;c.t=now;grow.set(f,c);f.style.height=want+'px'}});
// 넣은 웹페이지 안에서 다른 페이지로 넘어가면 높이를 다시 재고 그 페이지의 맨 위를 보여 준다
addEventListener('load',e=>{const f=e.target;if(!(f instanceof HTMLIFrameElement)||!f.matches('.m2-b-html'))return;grow.delete(f);if(f.dataset.m2Loaded&&f.getBoundingClientRect().top<0)scrollTo(0,f.getBoundingClientRect().top+scrollY);f.dataset.m2Loaded=1},true);
const CSS=`.fx-hero .market-action [data-market-status]::before{background:var(--store-border)!important}.m2-b-html{width:100%;height:640px;border:0;display:block;background:#fff}.m2-b.m2-b-full{width:100vw;margin:0 0 0 calc(50% - 50vw)}.m2-pg.m2-pg-bare{max-width:none;padding:0}.m2-pg-bare>.m2-b.m2-b-full{width:100%;margin:0}main{overflow-x:clip}.m2-b{margin:0 0 38px}.m2-b h2{font-size:clamp(26px,3vw,36px);margin:0 0 14px}.m2-b p{margin:0 0 12px;line-height:1.8}.m2-b figure{margin:0}.m2-b figure img{width:100%;height:auto;display:block;border:1px solid var(--line)}.m2-b figcaption{font-size:14px;color:var(--muted);margin-top:8px}.m2-b-grid,.m2-b-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:20px}.m2-b-grid img,.m2-b-cards img{aspect-ratio:16/9;object-fit:cover}.m2-b-cards article{border-top:1px solid var(--line);padding-top:14px}.m2-b-cards h3{margin:10px 0 6px;font-size:20px}.m2-b-video{aspect-ratio:16/9}.m2-b-video iframe{width:100%;height:100%;border:0}.m2-b-movie{width:100%;display:block}.m2-pg{max-width:1280px;margin:auto;padding:55px 40px}.m2-pg h1{font-size:clamp(34px,4.4vw,60px);margin:10px 0 14px}.m2-pg .m2-lead{font-size:18px;margin:0 0 40px;max-width:760px}@media(max-width:800px){.m2-b-grid,.m2-b-cards{grid-template-columns:1fr}.m2-pg{padding:35px 22px}}`;
function css(){if(document.getElementById('m2-block-css'))return;const s=document.createElement('style');s.id='m2-block-css';s.textContent=CSS;document.head.append(s)}
const lang=()=>new URLSearchParams(location.search).get('lang')==='en'?'en':'ko';
function head(title,desc){document.title=title+' | PROJECT M2 STUDIO';let d=document.querySelector('meta[name="description"]');if(d&&desc)d.content=desc}
function renderPage(){
 const id=new URLSearchParams(location.search).get('id'),p=(D.pages||[]).find(x=>x.id===id),l=lang(),main=document.getElementById('main');
 if(!p||!main)return false;
 css();head(pick(p.title,l),pick(p.description,l));
 const bare=p.hideTitle&&(p.blocks||[]).length&&p.blocks.every(b=>b.published===false||b.type==='html'&&b.full);
 main.innerHTML=`<div class="m2-pg${bare?' m2-pg-bare':''}">${p.hideTitle?'':`<span class="kicker">PROJECT M2 STUDIO</span><h1>${esc(pick(p.title,l))}</h1>`}${!p.hideTitle&&pick(p.description,l)?`<p class="m2-lead">${esc(pick(p.description,l))}</p>`:''}${blocks(p.blocks,l,'page')}</div>`;
 openAt();return true;
}
// 상품별 배경색과 버튼색. 글자가 읽히도록 배경은 일정 밝기까지만 쓰고, 버튼 글자색은 자동으로 고른다.
const HEX=/^#[0-9a-f]{6}$/i,rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const lum=c=>{const[r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v*(1-k)+y[i]*k))};
function heroStyle(c){if(!HEX.test(c||''))return '';let a=c;for(let i=0;i<40&&lum(a)>.1;i++)a=mix(a,'#000000',.07);return ` style="background:linear-gradient(135deg,${a},${mix(a,'#101114',.45)} 53%,#101114)"`}
function storeStyle(c){let s=`--store-color:${c};--store-border:${c}`;if(!HEX.test(c)||c.toLowerCase()==='#59dbcc')return s;
 let line=c;for(let i=0;i<40&&lum(line)<.28;i++)line=mix(line,'#ffffff',.07); // 어두운 색은 테두리가 묻히지 않게 밝힌다
 return `--store-color:${c};--store-border:${line};--store-hover:${mix(c,'#ffffff',.18)};--store-ink:${lum(c)>.18?'#111111':'#ffffff'};--store-glow:${c}34;--store-pending:${mix(c,'#101114',.78)};--store-label:${mix(c,'#ffffff',.82)}`}
function renderProduct(){
 const main=document.getElementById('m2-product');if(!main)return;
 const l=lang(),p=products.get(new URLSearchParams(location.search).get('id')||''),en=l==='en';css();
 if(!p){main.innerHTML=`<div class="m2-pg"><h1>${en?'Product not found.':'제품을 찾을 수 없습니다.'}</h1><a class="button" href="./">${en?'Home':'홈으로'}</a></div>`;return}
 const g=p.page||{},s=statusOf(p)[l],icon='<span class="shop-icon" aria-hidden="true"></span>',shop=`${esc((p.store&&p.store.platform||'Fab').toUpperCase())} ${en?'store page':'판매 페이지'}`;
 const color=/^#[0-9a-f]{3,8}$/i.test(p.home&&p.home.color||'')?p.home.color:'#59dbcc';
 head(pick(p.title,l),pick(p.summary,l));document.documentElement.lang=l;
 const man=['ko','en'].filter(k=>p.manuals&&safe(p.manuals[k])).map((k,i)=>`<a class="button${i?'':' primary'}" href="${esc(url(p.manuals[k]))}">${k==='ko'?'한국어 사용자 가이드 ○':'English User Guide ○'}</a>`).join('');
 const bare=(g.blocks||[]).length&&g.blocks.every(b=>b.published===false||b.type==='html'&&b.full);
 main.innerHTML=`${g.hideIntro?'':`<section class="fx-hero"${heroStyle(g.heroColor)}><div class="wrap fx-layout"><div>${pick(g.kicker,l)?`<span class="kicker">${esc(pick(g.kicker,l))}</span>`:''}<h2>${BR.enabled===false?esc(pick(p.title,l)):brandHTML(pick(p.title,l))}</h2><div class="market-action store-action abyss-store" style="${storeStyle(color)}">${live(p)?`<a class="button store-button" href="${esc(p.store.url)}" target="_blank" rel="noopener noreferrer">${icon}${shop}</a>`:`<button class="button store-button" type="button" disabled>${icon}${shop}</button>`}<span data-market-status>${esc(s)}</span></div>${pick(g.headline,l)?`<h3>${esc(pick(g.headline,l))}</h3>`:''}<p>${esc(pick(g.description,l)||pick(p.summary,l)).replace(/\n/g,'<br>')}</p>${(g.specs||[]).length?`<div class="fx-meta">${g.specs.map(x=>`<span>${esc(pick(x,l))}</span>`).join('')}</div>`:''}${man?`<div class="fx-actions">${man}</div>`:''}</div>${safe(g.cover||p.thumbnail)?`<figure><img src="${esc(url(g.cover||p.thumbnail))}" alt="${esc(pick(p.title,l))}" data-lb-group="product-cover"></figure>`:''}</div></section>`}${(g.blocks||[]).length?`<div class="m2-pg${bare?' m2-pg-bare':''}">${blocks(g.blocks,l,'product')}</div>`:''}`;
}
window.M2Site={renderPage,refresh:run,styles:bindStyles};
// 주소 끝의 #guide 같은 표시를 넣은 웹페이지에 전달하고 그 위치에서 시작한다
function openAt(){if(!/^#[\w-]{1,80}$/.test(location.hash)||document.getElementById(location.hash.slice(1)))return;const f=document.querySelector('iframe.m2-b-html');if(!f)return;const go=()=>scrollTo(0,f.getBoundingClientRect().top+scrollY);f.addEventListener('load',()=>{go();setTimeout(go,250)},{once:true})}
addEventListener('hashchange',()=>{if(document.querySelector('iframe.m2-b-html')&&/^#[\w-]{1,80}$/.test(location.hash)&&!document.getElementById(location.hash.slice(1)))location.reload()});
function run(){
 const step=f=>{try{f()}catch(e){console.error('M2Site',e)}};
 document.querySelectorAll('[data-m2-nav]').forEach(n=>step(()=>renderNav(n)));
 document.querySelectorAll('.home-products .wrap').forEach(n=>step(()=>renderHome(n)));
 step(applyStore);step(brandCSS);if(D.content&&(D.content[document.body.dataset.m2Page]||{}).append?.length)step(css);step(bind);step(brandPage);step(renderProduct);step(openAt);
}
run();
// 뒤에 실행되는 기존 스크립트가 제목을 다시 쓰는 페이지가 있어 한 번 더 적용한다
document.addEventListener('DOMContentLoaded',()=>{try{brandPage()}catch(e){console.error('M2Site',e)}});
})();
