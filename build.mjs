import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const files = {};
for (const name of ["index.html", "app-ads.txt"]) {
  files["/" + name] = readFileSync(name, "utf8");
}
mkdirSync("dist", { recursive: true });
writeFileSync("dist/files.json", JSON.stringify(files));
