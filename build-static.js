import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { oldIcon } from "./oldicons.js";
import { VENDOR_FILES } from "./vendor-files.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(here, "public");
const lucide = path.join(here, "node_modules/lucide-static/icons");

const sources = (await fs.readdir(pub)).filter((f) => /\.(js|css|html)$/.test(f));
const tokens = new Set(["glaze"]);
for (const f of sources) {
  for (const m of (await fs.readFile(path.join(pub, f), "utf8")).matchAll(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g)) tokens.add(m[0]);
}

const available = new Set((await fs.readdir(lucide)).map((f) => f.replace(/\.svg$/, "")));
for (const dir of ["icons", "oldicons", "vendor", "fonts"]) {
  await fs.rm(path.join(pub, dir), { recursive: true, force: true });
  await fs.mkdir(path.join(pub, dir), { recursive: true });
}

let icons = 0, old = 0;
for (const name of [...tokens].sort()) {
  if (available.has(name)) {
    await fs.copyFile(path.join(lucide, `${name}.svg`), path.join(pub, "icons", `${name}.svg`));
    icons++;
  }
  const svg = await oldIcon(name, here);
  if (svg) {
    await fs.writeFile(path.join(pub, "oldicons", `${name}.svg`), svg);
    old++;
  }
}
for (const [url, [file]] of Object.entries(VENDOR_FILES)) await fs.copyFile(path.join(here, file), path.join(pub, url));

console.log(`Wrote ${icons} icons, ${old} old icons and ${Object.keys(VENDOR_FILES).length} vendor files to public/`);
