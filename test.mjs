import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import worker from "./worker.mjs";

const dir = "dist/public";
const env = { ASSETS: { fetch(request) {
  const file = dir + new URL(request.url).pathname;
  if (!existsSync(file)) return new Response(null, { status: 404 });
  return new Response(request.method === "HEAD" ? null : readFileSync(file));
}}};
const get = (path, method = "GET") => worker.fetch(new Request("https://www.tmsae.kr" + path, {method}), env);
for (const path of ["/", "/ko", "/en", "/es", "/ja", "/zh-Hans", "/zh-Hant"]) {
  test(path, async () => {
    const res = await get(path + "?v=1");
    assert.equal(res.status, 200);
    const html = await res.text();
    const source = readFileSync(path === "/" ? "index.html" : path.slice(1) + ".html", "utf8");
    assert.equal(html.replace(readFileSync("travelpayouts.html","utf8"), ""), source);
    assert.equal((await get(path, "HEAD")).body, null);
    assert.match(html, /property="og:image"/);
    assert.doesNotMatch(html, /https:\/\/www\.tmsae\.kr\/[\w-]+\.html/);
    const legacy = path === "/" ? "/index.html" : path + ".html";
    const redirect = await get(legacy + "?tag=1");
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get("location"), "https://www.tmsae.kr" + path + "?tag=1");
    for (const [, file] of html.matchAll(/(?:src|href|content)="(?:https:\/\/www\.tmsae\.kr\/)?(assets\/[^"]+|site\.js|style\.css|[\w-]+\.html)"/g)) {
      assert.ok(existsSync(dir + "/" + file), file);
    }
  });
}
test("app-ads and apex redirects", async () => {
  const res = await worker.fetch(new Request("https://tmsae.kr/app-ads.txt?q=1"), env);
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), "https://www.tmsae.kr/app-ads.txt?q=1");
  assert.equal(await (await get("/app-ads.txt")).text(), readFileSync("app-ads.txt","utf8"));
});
test("internal files are not published", async () => {
  for (const path of ["/README.md", "/worker.mjs", "/.git/config", "/dist/files.json","/travelpayouts.html"]) {
    assert.equal((await get(path)).status, 404);
  }
});

test('guide content, language alternates, clean routes and discovery',async()=>{
  const map=await (await get('/sitemap.xml')).text();
  assert.match(await (await get('/robots.txt')).text(),/Sitemap: https:\/\/www.tmsae.kr\/sitemap.xml/);
  for(const lang of ['en','es','ko','ja','zh-Hans','zh-Hant']){
    const path='/'+lang+'/guide';
    const home=await (await get('/'+lang)).text();
    assert.ok(home.includes('href="'+lang+'/guide"'));
    assert.ok(map.includes('<loc>https://www.tmsae.kr'+path+'</loc>'));
    assert.equal((await get(path+'.html')).headers.get('location'),'https://www.tmsae.kr'+path);
    const html=await (await get(path)).text();
    assert.ok(html.includes('href="https://www.tmsae.kr'+path+'" rel="canonical"'));
    assert.equal(html.match(/<h2>/g).length,6);
    assert.equal(html.match(/\/guide" hreflang/g).length,7);
    assert.equal(html.match(/class="downloads"/g).length,6);
    assert.ok(html.includes('id="contact"'));
  }
});

test('keyboard questions have stable direct links across locales', async()=>{
  for(const locale of ['ko','en','ja','zh-Hans','zh-Hant','es']){
    const html=await (await get('/'+locale+'/guide')).text();
    for(const id of ['copy-paste-keyboard','keyboard-iphone','keyboard-download']){
      assert.ok(html.includes('id="'+id+'"><h3><a href="#'+id+'">'));
    }
  }
});
