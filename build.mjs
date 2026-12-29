import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const dir = "dist/public";
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir + "/assets", { recursive: true });
const integration = readFileSync("travelpayouts.html", "utf8");
for (const locale of ["index", "en", "ko", "ja", "zh-Hans", "zh-Hant", "es"]) {
  const file = locale + ".html";
  const html = readFileSync(file, "utf8");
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
