import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const B = "http://localhost:8888";
const browser = await chromium.launch();
const errors = [];
const mk = async (name, vp = { width: 390, height: 844 }) => {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(name + ": " + m.text()); });
  page.on("pageerror", (e) => errors.push(name + " PAGEERROR: " + e.message));
  return { ctx, page };
};
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };

// Giver wraps one gift that 3 people can open
const g = await mk("giver");
await g.page.goto(B + "/");
await g.page.click("#go");
await g.page.waitForURL(/\/new/);
await g.page.fill("#from", "Alex");
await g.page.fill("#message", "Thank you for being part of this year.");
await g.page.click("#sugg >> text=Coffee is on me next time.");
await g.page.click("#sugg >> text=You're one of the good ones.");
await g.page.click('#cap >> text=5');
await g.page.waitForTimeout(800);
await g.page.screenshot({ path: "/tmp/shots/builder2.png" });
await g.page.click("#peekbtn");
await g.page.waitForTimeout(900);
await g.page.screenshot({ path: "/tmp/shots/peek.png" });
await g.page.click("#closePeek");
await g.page.click("#save");
await g.page.waitForURL(/\/g\//);
await g.page.waitForSelector("#code:not(:empty)");
await g.page.waitForFunction(() => document.querySelector("#live").textContent === "Live");
const code = (await g.page.textContent("#code")).replace("-", "");
ok(/^[A-Z0-9]{8}$/.test(code), "giver sees a code: " + code);
ok((await g.page.textContent("#h")).length > 0 && (await g.page.textContent("#sub")).includes("5 people"), "giver page says up to 5 people can open it");
await g.page.screenshot({ path: "/tmp/shots/giver-sealed.png" });

// First person opens it with the hold gesture
const r = await mk("one");
await r.page.goto(B + "/open?code=" + code.slice(0, 4).toLowerCase() + "-" + code.slice(4).toLowerCase());
ok(r.page.url().endsWith("/open/" + code), "lowercase code with dash normalizes and redirects");
await r.page.waitForSelector("#hold");
ok((await r.page.textContent("h1")).includes("Alex"), "unwrap page names the giver when no recipient is set");
await r.page.screenshot({ path: "/tmp/shots/unwrap-sealed.png" });
const hb = await r.page.locator("#hold").boundingBox();
await r.page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
await r.page.mouse.down();
await r.page.waitForTimeout(600);
await r.page.screenshot({ path: "/tmp/shots/unwrap-holding.png" });
await r.page.waitForTimeout(900);
await r.page.mouse.up();
await r.page.waitForTimeout(700);
await r.page.screenshot({ path: "/tmp/shots/unwrap-open.png" });
await r.page.waitForSelector("#reveal.show", { timeout: 6000 });
await r.page.waitForTimeout(800);
await r.page.screenshot({ path: "/tmp/shots/unwrap-reveal.png" });
const link = await r.page.getAttribute("#visit", "href");
ok(/^\/s\/[a-z0-9-]+$/.test(link), "first person gets their own gift page: " + link);

// Giver's board moves live
await g.page.waitForSelector("#arrivals li", { timeout: 5000 });
ok((await g.page.textContent("#count2")).includes("1 of 5"), "giver board shows 1 of 5 live");

// Two more people open it at the same moment
const more = [];
for (let i = 0; i < 2; i++) more.push(await mk("p" + i));
await Promise.all(more.map(async (p) => {
  await p.page.goto(B + "/open/" + code);
  await p.page.waitForSelector("#tap");
  await p.page.click("#tap");
  await p.page.waitForSelector("#reveal.show", { timeout: 7000 });
}));
await g.page.waitForFunction(() => document.querySelector("#count2").textContent.includes("3 of 5"), null, { timeout: 5000 });
ok(true, "giver board reached 3 of 5 with no reload");
await g.page.screenshot({ path: "/tmp/shots/giver-board.png", fullPage: true });

// Their page: the gift, escaped, numbered
const pg = await mk("view");
await pg.page.goto(B + link);
await pg.page.waitForSelector(".gift");
ok((await pg.page.textContent(".num")).includes("of 5"), "their page says which number they were");
await pg.page.screenshot({ path: "/tmp/shots/gift-page.png", fullPage: true });
ok((await pg.page.locator(".fx .rd, #save").count()) === 0, "their page has no edit controls");

// Six people race for the last two spots
const racers = [];
for (let i = 0; i < 6; i++) racers.push(await mk("race" + i));
await Promise.all(racers.map((p) => p.page.goto(B + "/robots.txt")));
const codes = await Promise.all(racers.map((p) => p.page.evaluate(async (c) => (await fetch("/api/open/" + c, { method: "POST" })).status, code)));
ok(codes.filter((x) => x === 200).length === 2 && codes.filter((x) => x === 409).length === 4, "6 tap at once, exactly 2 get in: " + codes.join(","));
await g.page.waitForFunction(() => document.querySelector("#h").textContent.includes("All 5"), null, { timeout: 5000 });
ok(true, "giver sees the code close");

// Late visitor
const late = await mk("late");
await late.page.goto(B + "/open/" + code);
ok((await late.page.textContent("h1")).includes("All the gifts"), "late visitor is told every gift is opened");
await late.page.screenshot({ path: "/tmp/shots/unwrap-used.png" });

await browser.close();
console.log(errors.length ? "CONSOLE:\n" + errors.join("\n") : "no console errors");
