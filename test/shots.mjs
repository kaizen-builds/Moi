import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const B = "http://localhost:8888";
const [ID, KEY, CODE, SLUG] = (await import("node:fs")).readFileSync("/tmp/happy.out", "utf8").trim().split(" ");
const browser = await chromium.launch();
const errors = [];
async function shot(name, url, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, ...opts.ctx });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(name + ": " + m.text()); });
  page.on("pageerror", (e) => errors.push(name + " PAGEERROR: " + e.message));
  await page.goto(url, { waitUntil: "networkidle" }).catch(() => {});
  if (opts.after) await opts.after(page);
  await page.waitForTimeout(opts.wait ?? 500);
  await page.screenshot({ path: `/tmp/shots/${name}.png`, fullPage: opts.full ?? false });
  await ctx.close();
}
await shot("landing", B + "/", { full: true });
await shot("builder", B + "/new?to=Sam&theme=stripes", { full: false, wait: 900 });
await shot("giver", `${B}/g/${ID}#k=${KEY}`, { wait: 900 });
await shot("site-poster", `${B}/s/${SLUG}`, { full: true });
await browser.close();
console.log(errors.length ? errors.join("\n") : "no console errors");
