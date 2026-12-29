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
