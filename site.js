'use strict';
const one = (s,el=document) => el.querySelector(s);
const all = (s,el=document) => Array.from(el.querySelectorAll(s));
const byId = id => document.getElementById(id);
const projects = all('#catalog .project');
const pages = all('.page');
one('#year').textContent = new Date().getFullYear();

for(const project of projects.filter(el=>el.hasAttribute('data-featured'))){
  const card = project.cloneNode(true);
  card.removeAttribute('id');
  card.removeAttribute('data-search');
  one('.full',card).remove();
  one('img',card).loading='eager';
  one('#featured').append(card);
}

// Theme selection follows the system until the visitor makes a choice.
function applyMode(mode) {
  root.dataset.theme = mode;
  const label = 'Switch to '+(mode==='dark'?'light':'dark')+' mode';
  byId('theme').setAttribute('aria-label',label);
  byId('theme').title=label;
  one('meta[name="theme-color"]').content=mode==='dark'?'#0d121c':'#ffffff';
}
applyMode(root.dataset.theme);
byId('theme').onclick=()=>{
  savedMode=root.dataset.theme==='dark'?'light':'dark';
  applyMode(savedMode);
  try {localStorage.setItem('mg-theme',savedMode);} catch {}
};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',event=>{
  if (!savedMode) applyMode(event.matches?'dark':'light');
});

const menu=byId('menu'), sitemap=byId('sitemap');
function toggleMenu(open){
  sitemap.hidden=!open;
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.onclick=()=>toggleMenu(sitemap.hidden);
document.addEventListener('click',event=>{
  if(!event.target.closest('#menu,#sitemap')) toggleMenu(false);
});
document.addEventListener('focusin',event=>{
  if(!event.target.closest('#menu,#sitemap')) toggleMenu(false);
});
const search=byId('search-panel'), study=byId('study'), viewer=byId('viewer');
for (const dialog of all('dialog')) {
  one('.dismiss',dialog).onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
}
function showProject(source) {
  const image=one('.art',source).cloneNode(true);
  one('img',image).loading='eager';
  const details=one('.card-copy',source).cloneNode(true);
  one('.brief',details).remove();
  one('.card-arrow',details).remove();
  const title=one('h2',details);
  title.textContent=source.dataset.search;
  title.id='study-title';
  byId('study-body').replaceChildren(image,details);
  study.showModal();
  study.scrollTop=0;
}
function filterProjects(filter){
  for (const project of projects) project.hidden=filter!=='all'&&filter!==project.dataset.institute;
  for (const btn of all('[data-filter]')) btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter));
}
for(const btn of all('[data-filter]'))btn.onclick=()=>filterProjects(btn.dataset.filter);

// A fragment link works on a Pages subdirectory, on refresh, and in browser history.
const homeTitle=document.title;
function route(initial=false){
  const target=byId(location.hash.slice(1))||byId('home');
  if(target===byId('main')){target.focus();return;}
  const page=target.closest('.page')||byId('home');
  for(const dialog of all('dialog[open]'))dialog.close();
  toggleMenu(false);
  for(const section of pages)section.classList.toggle('current',page===section);
  for(const a of all('nav a')){
    if(a.hash==='#'+page.id)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=page.id==='home'?homeTitle:page.getAttribute('aria-label')+' — Maitreya Sameer Ganu';
  if(page.id==='research')filterProjects('all');
  const focusOn=page.contains(target)?target:page;
  if(focusOn.tagName==='DETAILS')focusOn.open=true;
  if(!initial){
    focusOn.tabIndex=-1;
    focusOn.focus({preventScroll:true});
  }
  if(focusOn===page)window.scrollTo(0,0);
  else focusOn.scrollIntoView({block:'center'});
  if(focusOn.matches('.project'))showProject(focusOn);
}
window.addEventListener('hashchange',()=>route());
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(link.classList.contains('project-title')){
    event.preventDefault();
    showProject(byId(link.hash.slice(1)));
    return;
  }
  if(link.hash==='#main'){
    event.preventDefault();
    byId('main').focus();
    window.scrollTo(0,0);
    return;
  }
  if(location.hash===link.hash){
    event.preventDefault();
    route();
  }
});
route(true);

// Match page names, visible copy, project details, award descriptions, and grade values.
const input=byId('query'), results=byId('results'), count=byId('result-count');
function normalize(text){
  return text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
const searchIndex=pages.map(page=>({
  title:page.getAttribute('aria-label'), group:'', href:'#'+page.id,
  words:normalize(page.getAttribute('aria-label')+' '+(page.id==='home'?'current work about me':one('h1',page).textContent))
}));
for(const el of all('[data-search]')){
  const page=el.closest('.page');
  const title=el.dataset.search;
  const group=page.getAttribute('aria-label');
  const alt=all('img',el).map(i=>i.alt).join(' ');
  const words=normalize([title,el.textContent,alt,el.dataset.keywords].join(' '));
  searchIndex.push({title,group,words,href:'#'+(el.id||page.id)});
}
function renderSearch(){
  const query=normalize(input.value);
  const terms=query.split(' ');
  const matches=query?searchIndex.filter(item=>terms.every(word=>item.words.includes(word)))
    .sort((a,b)=>Number(normalize(b.title).includes(query))-Number(normalize(a.title).includes(query))):
    searchIndex.filter(item=>!item.group);
  count.textContent=!query?'Browse sections':matches.length?
    matches.length+(matches.length===1?' result':' results'):'No matches. Try a project, institution, or name.';
  const fragment=document.createDocumentFragment();
  for(const {title,group,href} of matches){
    const link=document.createElement('a');
    link.href=href;
    link.textContent=title;
    const context=document.createElement('span');
    context.textContent=group;
    link.append(context);
    link.addEventListener('click',()=>search.close());
    fragment.append(link);
  }
  results.replaceChildren(fragment);
  search.scrollTop=0;
}
function openSearch(){
  toggleMenu(false);
  input.value='';
  renderSearch();
  search.showModal();
  input.focus();
}
input.addEventListener('input',renderSearch);
search.addEventListener('keydown',e=>{
  const links=all('a',results);
  if(e.key==='Enter'&&e.target===input){e.preventDefault();links[0]?.click();}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const current=links.indexOf(document.activeElement);
    const next=current+(e.key==='ArrowDown'?1:-1);
    (links[next]||input).focus();
  }
});
byId('find').onclick=openSearch;
document.addEventListener('keydown',event=>{
  if(!sitemap.hidden&&event.key==='Escape'){toggleMenu(false);menu.focus();}
  if(((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k')||(event.key==='/'&&!event.ctrlKey&&!event.metaKey)){
    if(!one('dialog[open]')){event.preventDefault();openSearch();}
  }
  if(viewer.open&&event.key==='ArrowRight')displaySlide(1);
  if(viewer.open&&event.key==='ArrowLeft')displaySlide(-1);
});

// Use compact versions in the gallery and load high-resolution originals on request.
let slides=[], slide=0;
function displaySlide(step) {
  slide=(slide+step+slides.length)%slides.length;
  const button=slides[slide];
  const image=one('img',button);
  const big=byId('enlarged');
  big.alt=image.alt;
  big.src=button.dataset.original||image.src;
  one('p',viewer).textContent=image.alt;
}
for(const button of all('.zoom')){
  button.onclick=()=>{
    slides=all('.zoom').filter(el=>el.dataset.group===button.dataset.group);
    slide=slides.indexOf(button);
    displaySlide(0);
    viewer.showModal();
  };
}
one('.prev',viewer).onclick=()=>displaySlide(-1);
one('.next',viewer).onclick=()=>displaySlide(1);

let toastTimer;
for(const button of all('button.copy')){
  button.addEventListener('click',async()=>{
    const link=button.previousElementSibling, toast=one('.toast');
    try {
      await navigator.clipboard.writeText(link.textContent.trim());
      toast.textContent='Email address copied';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(link);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      toast.textContent='Address selected. Use Copy to save it.';
    }
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.textContent='',3000);
  });
}
