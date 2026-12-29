import { languages, origin, guidePage } from './guide-page.mjs';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const dir = "dist/public";
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir + "/assets", { recursive: true });
const integration = readFileSync("travelpayouts.html", "utf8");
for (const locale of ["index", "en", "ko", "ja", "zh-Hans", "zh-Hant", "es"]) {
  const file = locale + ".html";
  const html = readFileSync(file, "utf8");
  if (locale !== 'index') {
    mkdirSync(dir + '/' + locale);
    const guide = guidePage(locale,html);
    writeFileSync(dir+'/'+locale+'/guide.html',guide.replace('</head>',integration+'</head>'));
  }
  writeFileSync(dir + "/" + file, html.replace("</head>", integration + "</head>"));
}
for (const file of ["app-ads.txt", "style.css", "site.js"]) {
  copyFileSync(file, dir + "/" + file);
}
for (const entry of readdirSync("assets", {withFileTypes:true})) {
  if (!entry.isFile() || !/^[a-z0-9-]+\.(png|jpg|webp|svg|woff2|txt)$/i.test(entry.name)) {
    throw new Error("Unexpected asset " + entry.name);
  }
  copyFileSync("assets/" + entry.name, dir + "/assets/" + entry.name);
}

const urls = languages.flatMap(l => [origin+'/'+l, origin+'/'+l+'/guide']);
writeFileSync(dir+'/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'+
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(u => '  <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
writeFileSync(dir+'/robots.txt','Sitemap: '+origin+'/sitemap.xml\n');
