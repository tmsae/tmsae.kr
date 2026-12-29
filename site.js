const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const android = /Android/i.test(navigator.userAgent);
const menu = $('.menu');
const nav = $('nav');
menu.hidden=false;
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);
  nav.classList.toggle('expanded',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('expanded')){
    toggleMenu(false);menu.focus();
  }
});
$('header').addEventListener('focusout',e=>{
  if(!$('header').contains(e.relatedTarget))toggleMenu(false);
});
const language=$('#language');
language.onchange=()=>{
  try { localStorage.setItem('tmsae.language',language.value); } catch {}
  const section=all('main section[id]').filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).pop();
  const url=new URL(language.value+'.html',location.href);
  url.search=location.search;
  url.hash=section?.id||'';
  location.assign(url);
};
window.addEventListener('pageshow',()=>{language.value=document.documentElement.lang});
const dialog=$('dialog');
const [apple,google,review]=all('dialog a');
if(android) {
  apple.before(google);
  review.textContent=review.dataset.play;
}
for(const link of all('.app')){
  const button=document.createElement('button');
  button.className='app';
  button.dataset.category=link.dataset.category;
  button.setAttribute('aria-haspopup','dialog');
  button.append(...link.childNodes);
  link.replaceWith(button);
  button.onclick=()=>{
    $('dialog img').src=button.querySelector('img').src;
    $('#name').textContent=button.querySelector('strong').textContent;
    $('dialog p').textContent=link.dataset.description;
    apple.href=link.href;
    google.href='https://play.google.com/store/apps/details?id='+link.dataset.bundle+'&hl='+document.documentElement.lang;
    review.href=android?google.href+'&showAllReviews=true':apple.href+'?action=write-review';
    dialog.showModal();
  };
}
$('dialog button').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
const filters=$('.filters');
filters.hidden=false;
filters.onclick=({target})=>{
  if(!target.dataset.filter || target.getAttribute('aria-pressed')==='true')return;
  $('.grid').getAnimations().forEach(a=>a.cancel());
  const type=target.dataset.filter;
  for(const b of filters.children)b.setAttribute('aria-pressed',b===target);
  let count=0;
  for(const app of all('.app')){
    app.hidden=type!=='all'&&app.dataset.category!==type;
    if(!app.hidden)count++;
  }
  $('.sr').textContent=$('.sr').dataset.results+' '+count;
  if(motion.matches) $('.grid').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});
};
if(motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.intersectionRatio < .35)continue;
      observer.unobserve(entry.target);
      if(motion.matches)entry.target.classList.add('seen');
    }
  },{threshold:.35});
  observer.observe($('.world'));
}
const email=$('.email a').textContent;
const copyButton=$('#copy');
let copyTimer;
copyButton.hidden=false;
copyButton.onclick=async()=>{
  clearTimeout(copyTimer);
  try{
    await navigator.clipboard.writeText(email);
    $('#copied').textContent=copyButton.dataset.success;
    copyTimer=setTimeout(()=>{$('#copied').textContent=''},2500);
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('.email a'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#copied').textContent=copyButton.dataset.fallback;
  }
};
