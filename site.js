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
const guide=!!$('.guide');
const local=location.protocol==='file:';
if(local){
  for(const a of all('header a')){
    if(a.hash && a.getAttribute('href').startsWith('../'))a.pathname+='.html';
    if(a.pathname.endsWith('/guide'))a.pathname+='.html';
  }
}
language.onchange=()=>{
  try { localStorage.setItem('tmsae.language',language.value); } catch {}
  const section=all('main section[id]').filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).pop();
  const url=new URL((guide?'../'+language.value+'/guide':language.value)+(local?'.html':''),location.href);
  url.search=location.search;
  const target=guide && document.getElementById(location.hash.slice(1));
  url.hash=target && target.getBoundingClientRect().top>=0 && target.getBoundingClientRect().top<innerHeight
    ? target.id : section?.id||'';
  location.assign(url);
};
window.addEventListener('pageshow',()=>{language.value=document.documentElement.lang});
const dialog=$('dialog');
const [apple,google,review]=all('dialog a');
if(dialog){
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

// Google Analytics is limited to the live site and starts only after opt-in.
if (location.hostname === 'www.tmsae.kr') {
  const id = 'G-YEF2PDELDZ';
  const key = 'tmsae.analytics';
  const notice = $('#analytics-choice');
  const settings = $('#privacy');
  let choice, started = false;
  try { choice = localStorage.getItem(key); } catch {}
  const gtag = function(){ window.dataLayer.push(arguments); };
  function start(){
    if (started) return;
    started = true;
    window['ga-disable-'+id] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent','default',{analytics_storage:'granted', ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('set', {
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      site_language: document.documentElement.lang,
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_domain:location.hostname, cookie_expires:15552000
    });
    gtag('js', new Date());
    gtag('config', id);
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function track(event, params){
    if (choice === 'yes' && started) gtag('event',event,{send_to:id,...params});
  }
  function openNotice(){
    notice.hidden = false;
    for(const b of notice.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.choice===choice);
  }
  function decide(value){
    choice = value;
    try { localStorage.setItem(key,choice); } catch {}
    notice.hidden = true;
    if (choice==='yes') start();
    else if(started){
      window['ga-disable-'+id] = true;
      gtag('consent','update',{analytics_storage:'denied'});
      for(const name of ['_ga','_ga_'+id.slice(2)]){
        for(const domain of [location.hostname,'tmsae.kr']) {
          document.cookie = name+'=; Max-Age=0; Path=/; Domain='+domain+'; Secure';
        }
      }
      location.reload();
    }
  }
  settings.hidden = false;
  settings.onclick = openNotice;
  notice.onclick = e=>{if(e.target.dataset.choice)decide(e.target.dataset.choice)};
  if(choice==='yes')start();
  else if(choice!=='no')openNotice();
  window.addEventListener('storage', e=>{if(e.key===key&&e.newValue!==choice)location.reload()});
  language.addEventListener('change',()=>track('language_change',{target_language:language.value}),true);
  for(const app of all('.app'))app.addEventListener('click',()=>track('app_open',{product_id:app.querySelector('img').getAttribute('src').split('/').pop().split('.')[0]}));
  for(const link of all('.downloads a'))link.addEventListener('click',()=>{
    track('store_click',{product_id:link.parentElement.dataset.product,store:link.hostname==='play.google.com'?'google_play':'app_store'});
  });
  for(const link of [apple,google,review].filter(Boolean))link.addEventListener('click',()=>{
    track(link===review?'review_click':'store_click',{product_id:apple.pathname.split('/id').pop(),store:link.hostname==='play.google.com'?'google_play':'app_store'});
  });
}

if (guide && 'IntersectionObserver' in window) {
  const highlight = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      for(const a of all('.topics a'))a.classList.toggle('active',a.hash==='#'+entry.target.id);
    }
  },{rootMargin:'0px 0px -65% 0px'});
  for(const section of all('.answers section'))highlight.observe(section);
}
