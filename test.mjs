import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "./worker.mjs";

const get = (path, method = "GET") => worker.fetch(new Request("https://www.tmsae.kr" + path, {method}));
for (const path of ["/", "/index.html", "/app-ads.txt"]) {
  test(path, async () => {
    const res = get(path + "?v=1");
    assert.equal(res.status, 200);
    assert.equal(await res.text(), readFileSync(path === "/" ? "index.html" : path.slice(1), "utf8"));
    assert.match(res.headers.get("content-type"), path.endsWith("txt") ? /^text\/plain/ : /^text\/html/);
    assert.equal(get(path, "HEAD").body, null);
  });
}
test("preserve advertising URL on apex redirect", () => {
  const res = worker.fetch(new Request("https://tmsae.kr/app-ads.txt?q=1"));
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), "https://www.tmsae.kr/app-ads.txt?q=1");
});
test("internal files are not published", () => {
  for (const path of ["/README.md", "/worker.mjs", "/.git/config", "/dist/files.json"]) assert.equal(get(path).status, 404);
});
