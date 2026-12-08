const projects=JSON.parse(document.getElementById('project-data').textContent);
const dialog=document.getElementById('project-dialog'),frame=document.getElementById('dialog-image'),screen=document.querySelector('.screen'),strip=document.getElementById('filmstrip');
let project,index=0,opener,version=0,start,navigatingProject=false;

// Keep the modal in the top layer until its exit motion finishes.
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const closingDialogs=new WeakSet();
function closeWithMotion(element){
 if(!element.open||closingDialogs.has(element))return;
 closingDialogs.add(element);
 element.classList.add('is-closing');
 const finish=()=>{element.close();element.classList.remove('is-closing');closingDialogs.delete(element)};
 if(reducedMotion()){finish();return;}
 const animation=element.getAnimations().find(a=>a.effect?.target===element);
 if(animation)animation.finished.catch(()=>{}).then(finish);else finish();
}

async function imageAt(i){
 if(i<0||i>=project.images.length){navigateProject(i<0?-1:1);return;}
 index=i;const currentProject=project,image=currentProject.images[i],v=++version;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const nextImage=new Image();nextImage.src=image.src;
 screen.classList.remove('is-entering');
 screen.classList.add('is-switching');
 await Promise.all([nextImage.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,reduced?0:240))]);
 if(v!==version||!dialog.open)return;
 frame.src=image.src;frame.alt=image.caption;
 document.getElementById('image-caption').textContent=image.caption;
 document.getElementById('image-counter').textContent=`${i+1} / ${currentProject.images.length}`;
 document.getElementById('previous-image').disabled=false;
 document.getElementById('next-image').disabled=false;
 [...strip.children].forEach((button,n)=>button.setAttribute('aria-current',String(i===n)));
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(v===version)screen.classList.remove('is-switching')}));
 // Decode the adjacent image while the visitor is viewing this one.
 const adjacent=currentProject.images[i+1];if(adjacent){const preload=new Image();preload.src=adjacent.src;preload.decode().catch(()=>{});}
}
// Keep Japanese sentence endings together on small screens without changing copy.
const projectCopyEndings = /(リニューアルしました。|デザインしました。|構成にしました。|組み込みました。|取り入れました。|いただきました。|まとめています。|そろえています。|目指しています。|検討しています。|実装しています。|支えています。|補っています。|約1か月です。|勉強会です。|学習制作です。|制作しました。|改修しました。|担当しました。|整理しました。|調整しました。|納品しました。|支えました。|検討しました。|支援しました。|展開しました。|整えました。|対応しました。|進めました。|両立しました。|構築しました。)/g;
function setProjectCopy(element, copy) {
 element.replaceChildren();
 copy.split(projectCopyEndings).forEach((part, index) => {
  if (index % 2 === 0) { part.split(/(担当しました。|制作しました。|調整しました。|実装しました。|納品しました。|進めました。|ご相談いただけます。|対応します。|30分へ|更新マニュアル|WordPress|問い合わせ|担当範囲|優先順位)/g).forEach((text, n) => { if(n % 2){const unit=document.createElement('span');unit.className='reading-unit';unit.textContent=text;element.append(unit);}else element.append(document.createTextNode(text));}); return; }
  const phrase = document.createElement('span');
  phrase.className = 'mobile-phrase reading-unit';
  phrase.textContent = part;
  element.append(phrase);
 });
}

function openProject(button){project=projects.find(p=>p.id===button.dataset.project);if(!project)return;opener=button;document.getElementById('dialog-category').textContent=project.media;for(const [id,val] of [['project-title',project.title],['project-date',project.date],['project-lead',project.lead],['project-role',project.role],['project-scale',project.scale]])document.getElementById(id).textContent=val;document.getElementById('project-tools-row').hidden=!project.tools;document.getElementById('project-tools').textContent=project.tools||'';const body=document.getElementById('project-body');body.replaceChildren();project.body.forEach(([title,copy])=>{const h=document.createElement('h3'),p=document.createElement('p');h.textContent=title;setProjectCopy(p,copy);body.append(h,p)});const link=document.getElementById('project-link');link.hidden=!project.link;if(project.link){link.href=project.link[0];link.textContent=project.link[1]+' ↗'}else link.removeAttribute('href');strip.replaceChildren();project.images.forEach((img,i)=>{const b=document.createElement('button'),im=document.createElement('img');b.type='button';b.setAttribute('aria-label',img.caption);im.src=img.src;im.alt='';b.append(im);b.addEventListener('click',()=>imageAt(i));strip.append(b)});strip.hidden=project.images.length<2;if(!dialog.open)dialog.showModal();document.body.classList.add('modal-open');dialog.scrollTop=0;document.querySelector(".project-detail").scrollTop=0;imageAt(Number(button.dataset.slide)||0);if(!navigatingProject)document.getElementById('close-dialog').focus({preventScroll:true});}
dialog.addEventListener('cancel',event=>{event.preventDefault();closeWithMotion(dialog)});
function hasTextSelectionWithin(element) {
 const selection = window.getSelection();
 return selection && !selection.isCollapsed
  && (element.contains(selection.anchorNode) || element.contains(selection.focusNode));
}
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',event=>{
 if(event.detail === 0 || !hasTextSelectionWithin(button)) openProject(button);
}));
document.getElementById('close-dialog').addEventListener('click',()=>closeWithMotion(dialog));document.getElementById('previous-image').addEventListener('click',()=>imageAt(index-1));document.getElementById('next-image').addEventListener('click',()=>imageAt(index+1));dialog.addEventListener('close',()=>{version++;document.body.classList.remove('modal-open');opener?.focus({preventScroll:true})});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();imageAt(index+(e.key==='ArrowRight'?1:-1))}});

// Animate separate content groups once as they enter the viewport.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const selector='.opening-intro,.opening-intro .hero-portrait,.section-heading,.reach-grid .work-card,.instagram-grid .work-card,.support-topic,.personal-copy,.line-categories>a,.skill-capabilities article,.tools-heading,.skill-row,.qualification,.editorial-break,.about-title,.about-text,.career-list>li,.contact-inner>div,.contact-form,.site-footer';
 const elements=[...document.querySelectorAll(selector)];
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('motion-visible');observer.unobserve(entry.target)}});
 },{threshold:0.08,rootMargin:'0px 0px -24px 0px'});
 elements.forEach(el=>{
  el.classList.add('motion-ready');
  if(el.matches('.work-card,.skill-capabilities article,.line-categories>a')){
   const siblings=[...el.parentElement.children];el.style.setProperty('--reveal-delay',`${Math.min(siblings.indexOf(el)%4,3)*65}ms`);
  }
  if(el.matches('.hero-portrait,.editorial-break'))el.classList.add('motion-soft');
  observer.observe(el);
 });
 window.addEventListener('beforeprint',()=>elements.forEach(el=>el.classList.add('motion-visible')));
}

let projectTransition=false;
async function navigateProject(direction){
 if(projectTransition||closingDialogs.has(dialog))return;
 projectTransition=true;
 dialog.classList.add('project-changing');
 await new Promise(resolve=>setTimeout(resolve,reducedMotion()?0:220));
 if(!dialog.open||closingDialogs.has(dialog)){dialog.classList.remove('project-changing');projectTransition=false;return;}
 const ord=b=>Number(b.closest('[data-order]')?.dataset.order??1e4);const buttons=[...document.querySelectorAll('.work-card [data-project], #support [data-project]')].sort((a,b)=>ord(a)-ord(b)).filter((b,i,all)=>all.findIndex(x=>x.dataset.project===b.dataset.project)===i);
 const current=buttons.findIndex(b=>b.dataset.project===project.id);
 if(current<0){dialog.classList.remove('project-changing');projectTransition=false;return;}
 const target=buttons[(current+direction+buttons.length)%buttons.length];
 navigatingProject=true;openProject(target);navigatingProject=false;
 if(direction<0)imageAt(project.images.length-1);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{dialog.classList.remove('project-changing');projectTransition=false}));
}

// Keep mobile navigation independent from the desktop index.
const mobileMenu=document.getElementById('mobile-menu');
const menuToggle=document.getElementById('menu-toggle');
const closeMenu=()=>closeWithMotion(mobileMenu);
mobileMenu.addEventListener('cancel',event=>{event.preventDefault();closeMenu()});
menuToggle.addEventListener('click',()=>{if(mobileMenu.open)return;mobileMenu.showModal();menuToggle.setAttribute('aria-expanded','true');document.body.classList.add('menu-open')});
document.getElementById('menu-close').addEventListener('click',closeMenu);
mobileMenu.addEventListener('click',event=>{if(event.target===mobileMenu){const r=mobileMenu.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right)closeMenu()}});
let pendingSection=null;
function scrollToSection(target){
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  history.replaceState(null,'','#'+target.id);
 }));
}
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
 const target=link.hash&&document.getElementById(link.hash.slice(1));
 if(!target)return;
 event.preventDefault();
 if(event.detail !== 0 && hasTextSelectionWithin(link)) return;
 if(mobileMenu.open){pendingSection=target;closeMenu()}else scrollToSection(target);
}));
mobileMenu.addEventListener('close',()=>{
 menuToggle.setAttribute('aria-expanded','false');
 document.body.classList.remove('menu-open');
 if(pendingSection){const target=pendingSection;pendingSection=null;scrollToSection(target)}
});
matchMedia('(min-width:901px)').addEventListener('change',event=>{if(event.matches&&mobileMenu.open)closeMenu()});

// Write the opening copy in reading order without blurring text.
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const blocks=document.querySelectorAll('.hero-copy > .hero-signature');
 let nextStart=.2;
 blocks.forEach(block=>{
  if(block.classList.contains('button')){block.style.setProperty('--button-delay',`${nextStart}s`);return;}
  const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(n.textContent.trim()&&!n.parentElement.closest('.button>span[aria-hidden]'))nodes.push(n)}
  let character=0;
  nodes.forEach(node=>{
   const fragment=document.createDocumentFragment();
   for(const letter of node.textContent){const span=document.createElement('span');span.className='write-character';span.textContent=letter;span.style.setProperty('--character-delay',`${nextStart+character*.028}s`);fragment.append(span);character++}
   const run=document.createElement("span");run.className="written-run";run.append(fragment);node.replaceWith(run);
  });
  nextStart+=character*.028+.65;
 });
}


// Reveal chapter headings without changing their text layout or reading order.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const headings = document.querySelectorAll('.section-heading h2,.about-title h2,.career-section>div>.eyebrow,.career-section>div>h2,.contact-inner>div>h2');
 const chapterObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
   entry.target.classList.add('chapter-typed');
   chapterObserver.unobserve(entry.target);
  }
 }, {threshold:0.15});
 for (const heading of headings) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  const count=Array.from(heading.textContent).length;
  const interval=Math.min(42,1300/Math.max(1,count));
  heading.setAttribute('aria-label',heading.textContent.trim());
  let index=0;
  for (const node of nodes) {
   const fragment=document.createDocumentFragment();
   for (const letter of Array.from(node.textContent)) {
    const char=document.createElement('i');char.className='chapter-letter';
    char.textContent=letter;char.setAttribute('aria-hidden','true');
    char.style.setProperty('--letter-delay',`${index++*interval}ms`);
    fragment.append(char);
   }
   node.replaceWith(fragment);
  }
  heading.classList.add('chapter-typing');chapterObserver.observe(heading);
 }
}

const consult=document.createElement('a');
consult.className='button case-consult';consult.href='#contact';consult.textContent='このような制作・支援を相談する';
document.querySelector('.project-detail').append(consult);
consult.addEventListener('click',event=>{event.preventDefault();dialog.close();scrollToSection(document.getElementById('contact'));});

(()=>{const list=document.querySelector('.process-list');const buttons=[...document.querySelectorAll('[data-process-scroll]')];if(!list||!buttons.length)return;const update=()=>buttons.forEach(b=>b.disabled=Number(b.dataset.processScroll)<0?list.scrollLeft<=1:list.scrollLeft>=list.scrollWidth-list.clientWidth-1);buttons.forEach(b=>b.addEventListener('click',()=>list.scrollBy({left:Number(b.dataset.processScroll)*252,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})));list.addEventListener('scroll',update);window.addEventListener('resize',update);update();})();
/* Pinterest-style layout: keep newest→oldest order left-to-right by placing each card in the shortest column */
(()=>{const grid=document.getElementById('works-masonry');if(!grid)return;const items=[...grid.querySelectorAll(':scope .masonry-item')];items.forEach((it,i)=>it.dataset.order=i);let cols=0;
const count=()=>matchMedia('(max-width:600px)').matches?2:3;
const layout=(force)=>{const n=count();if(n===cols&&!force)return;cols=n;const columns=[...Array(n)].map(()=>{const c=document.createElement('div');c.className='masonry-col';return c});grid.querySelectorAll('.masonry-col').forEach(c=>c.remove());grid.classList.add('is-laid');columns.forEach(c=>grid.append(c));const h=Array(n).fill(0);
items.forEach(it=>{let k=0;for(let i=1;i<n;i++)if(h[i]<h[k]-1)k=i;columns[k].append(it);h[k]=columns[k].offsetHeight})};
layout(true);let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>layout(false),150)});
items.forEach(it=>it.querySelectorAll('img').forEach(img=>{if(!img.complete)img.addEventListener('load',()=>layout(true),{once:true})}));})();
