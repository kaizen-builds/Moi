import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const B = "http://localhost:8888";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on("console", (m) => { if (["error","warning"].includes(m.type())) errs.push(m.text()); });
page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
await page.goto(B + "/", { waitUntil: "networkidle" });
await page.fill("#to", "Ada");
const total = await page.evaluate(() => document.getElementById("story").offsetHeight - innerHeight);
for (const p of [0, .1, .22, .4, .6, .72, .85, .95]) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * p));
  await page.waitForTimeout(350);
  await page.screenshot({ path: `/tmp/shots/story-${String(Math.round(p*100)).padStart(2,"0")}.png` });
}
console.log(errs.length ? errs.join("\n") : "no errors");
await browser.close();
