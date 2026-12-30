import {keyboardHelp} from './keyboard-help.mjs';
import {guides} from './guides.mjs';

export const languages = Object.keys(guides);
export const origin = 'https://www.tmsae.kr';
const topics = [
  ['inventory','com.tmsae.stockly'],['quotes','com.tmsae.baroquote'],
  ['replies','com.tmsaeapp.copypastekeyboard'],['expenses','com.tmsae.simpleSpend'],
  ['deadlines','com.tmsae.dday'],['timestamps','com.tmsae.stampcam']
];
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

export function guidePage(locale,home) {
  const {heading,menu,title,intro,items}=guides[locale];
  const head=home.split('<main>')[0]
    .replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>')
    .replace(/content="[^"]+" ((?:property|name)="(?:og:title|twitter:title)")/g,'content="'+escape(title)+'" $1')
    .replace(/content="[^"]+" ((?:property|name)="(?:og:|twitter:)?description")/g,'content="'+escape(intro)+'" $1')
    .replaceAll(origin+'/" hreflang="x-default"',origin+'/en" hreflang="x-default"')
    .replace(/https:\/\/www\.tmsae\.kr\/[a-zA-Z-]+(?=" (?:property="og:url"|hreflang|rel="canonical"))/g,'$&/guide')
    .replaceAll('href="#','href="../'+locale+'#')
    .replace('href="'+locale+'/guide"','href="#top" aria-current="page"')
    .replace(/(src|href)="(assets\/|style.css|site.js)/g,'$1="../$2')
    .replace('href="../'+locale+'#contact"', 'href="#contact"');
  const footer=home.slice(home.indexOf('<section aria-label=',home.indexOf('id="reviews"')),home.indexOf('<dialog'));
  if(!footer.includes('id="contact"')||!head.includes('aria-current'))throw Error(locale);
  const links=[], sections=[];
  for(const [i,[slug,bundle]] of topics.entries()){
    const [topic,q,a,example]=items[i].map(escape);
    const app=home.split('data-bundle="'+bundle+'"')[1].split('</a>')[0];
    const store=app.match(/href="([^"]+)"/)[1];
    const name=app.match(/<strong>(.*?)<\/strong>/)[1];
    const icon=app.match(/src="([^"]+)"/)[1];
    links.push(`<a href="#${slug}"><span>0${i+1}</span>${topic}</a>`);
    sections.push(`<section id="${slug}">
<b>${topic}</b>
<h2><a href="#${slug}">${q}</a></h2>
<p>${a}</p><p>${example}</p>
${slug==="replies"?keyboardHelp(locale,escape):""}
<div class="downloads" data-product="${icon.split('/').pop().split('.')[0]}">
<img src="../${icon}" alt="" width="36" height="36"><strong>${name}</strong>
<a href="${store}" aria-label="${name} · App Store">App Store ↗</a>
<a href="https://play.google.com/store/apps/details?id=${bundle}&amp;hl=${locale}" aria-label="${name} · Google Play">Google Play ↗</a>
</div></section>`);
  }
  return head+`<main class="guide wrap">
<div class="guide-heading"><b>${menu}</b><h1>${escape(heading)}</h1><p>${escape(intro)}</p></div>
<div class="guide-grid">
<div class="topics">${links.join('\n')}</div>
<div class="answers">${sections.join('\n')}</div>
</div>
`+footer+'</body></html>\n';
}
