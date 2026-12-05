import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const B = "http://localhost:8888";
const browser = await chromium.launch();
const errors = [];
const mk = async (name) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(name + ": " + m.text()); });
  page.on("pageerror", (e) => errors.push(name + " PAGEERROR: " + e.message));
  return { name, ctx, page };
};
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };

// Host starts a group from the landing page
const host = await mk("Maya");
await host.page.goto(B + "/");
await host.page.fill("#to", "Family 2026");
await host.page.click("#go");
await host.page.waitForURL(/\/santa\/new/);
ok((await host.page.inputValue("#name")) === "Family 2026", "landing carries the group name into the form");
await host.page.fill("#host", "Maya");
await host.page.fill("#budget", "$20");
await host.page.fill("#when", "Dec 24");
await host.page.click("#ideas >> text=Cozy socks");
await host.page.click("#ideas >> text=A good book");
await host.page.screenshot({ path: "/tmp/shots/santa-new.png", fullPage: true });
await host.page.click("#go");
await host.page.waitForURL(/\/r\//);
await host.page.waitForFunction(() => document.querySelector("#live").textContent === "Live");
const code = (await host.page.textContent("#code")).replace("-", "");
ok(/^[A-Z0-9]{8}$/.test(code), "organizer gets a group code: " + code);
ok((await host.page.textContent("#peopleh")) === "1 person joined", "lobby starts with 1 person");
ok(await host.page.locator("#drawbtn").isDisabled(), "draw is disabled until 3 people join");

// Friends join with the code on their own phones
const names = ["Ben", "Chloe", "Dev"];
const friends = [];
for (const n of names) {
  const f = await mk(n);
  await f.page.goto(B + "/join?code=" + code.toLowerCase());
  await f.page.waitForSelector("#me");
  await f.page.fill("#me", n);
  await f.page.click("#ideas >> text=Chocolate");
  if (n === "Ben") await f.page.screenshot({ path: "/tmp/shots/santa-join.png", fullPage: true });
  await f.page.click("#go");
  await f.page.waitForURL(/\/r\//);
  await f.page.waitForFunction(() => document.querySelector("#live").textContent === "Live");
  friends.push(f);
}
await host.page.waitForFunction(() => document.querySelector("#peopleh").textContent === "4 people joined", null, { timeout: 5000 });
ok(true, "organizer's lobby showed all 4 people live, no reload");
ok(await host.page.locator("#drawbtn").isEnabled(), "draw unlocks at 3+ people");
await host.page.screenshot({ path: "/tmp/shots/santa-lobby.png", fullPage: true });

// Duplicate name and bad code
const dup = await mk("dup");
await dup.page.goto(B + "/j/" + code);
await dup.page.fill("#me", "ben");
await dup.page.click("#go");
await dup.page.waitForFunction(() => document.querySelector("#err").textContent.length > 0);
ok((await dup.page.textContent("#err")).includes("already uses that name"), "duplicate name is refused with a clear message");

// Draw
host.page.on("dialog", (d) => d.accept());
await host.page.click("#drawbtn");
await Promise.all([host, ...friends].map((p) => p.page.waitForSelector("#holdwrap:not([hidden])", { timeout: 6000 })));
ok(true, "everyone's screen flipped to the unwrap step the moment the names were drawn");

// Late joiner is refused
const late = await mk("late");
await late.page.goto(B + "/j/" + code);
ok((await late.page.textContent("h2")).includes("already drawn"), "joining after the draw is refused");

// Everyone unwraps
const all = [host, ...friends];
await host.page.screenshot({ path: "/tmp/shots/santa-unwrap.png", fullPage: true });
const result = {};
// Organizer starts the countdown; every phone opens its own box at the same moment
await host.page.waitForSelector("#togbox:not([hidden])");
await host.page.click("#togbtn");
await Promise.all(all.map((p) => p.page.waitForSelector("#cd:not([hidden])", { timeout: 3000 })));
ok(true, "the 3-2-1 appeared on all 4 phones");
await friends[0].page.screenshot({ path: "/tmp/shots/santa-countdown.png" });
const times = await Promise.all(all.map(async (p) => { await p.page.waitForSelector("#reveal:not([hidden])", { timeout: 9000 }); return Date.now(); }));
ok(Math.max(...times) - Math.min(...times) < 1500, "all 4 boxes opened within " + (Math.max(...times) - Math.min(...times)) + " ms of each other");
for (const p of all) { await p.page.waitForTimeout(200); result[p.name] = await p.page.textContent("#who"); }
await host.page.screenshot({ path: "/tmp/shots/santa-reveal.png", fullPage: true });
const gifts = Object.values(result);
ok(gifts.every((g, i) => g !== all[i].name), "nobody drew themselves: " + JSON.stringify(result));
ok(new Set(gifts).size === 4, "every person is drawn exactly once");
// single cycle: follow the chain
let cur = "Maya", steps = 0;
do { cur = result[cur]; steps++; } while (cur !== "Maya" && steps < 10);
ok(steps === 4, "the draw is one big loop, so nobody gets their own Santa");
await host.page.waitForFunction(() => document.querySelector("#bar").style.width === "100%", null, { timeout: 5000 });
ok(true, "organizer's progress bar reached 100% live");

// Anonymous chat: find who has Maya as giftee
const santaName = Object.keys(result).find((k) => result[k] === "Maya");
const santa = all.find((p) => p.name === santaName);
await santa.page.fill("#asktext", "What size are you?");
await santa.page.click("#askform button");
await host.page.waitForSelector("#askedbox:not([hidden])", { timeout: 5000 });
ok((await host.page.textContent("#askedthread")).includes("What size are you?"), "giftee sees the question live");
ok(!(await host.page.content()).includes(santaName + " asked") && !(await host.page.locator("#askedbox").textContent()).includes(santaName), "giftee can't tell who the Santa is");
await host.page.fill("#anstext", "Medium, thanks!");
await host.page.click("#answerform button");
await santa.page.waitForFunction(() => document.querySelector("#askthread").textContent.includes("Medium"), null, { timeout: 5000 });
ok(true, "Santa saw the answer live");
await santa.page.screenshot({ path: "/tmp/shots/santa-ask.png", fullPage: true });

// Privacy over the API: a participant's state never contains anyone else's match or wishlist
const raw = await host.page.evaluate(async () => {
  const id = location.pathname.split("/")[2];
  const c = JSON.parse(localStorage.getItem("felix:room:" + id));
  const r = await fetch("/api/rooms/" + id + "/events", { headers: { "x-pid": c.pid, "x-token": c.token } });
  const rd = r.body.getReader(); const x = await rd.read(); const txt = new TextDecoder().decode(x.value); rd.cancel(); return txt;
});
ok(!/giftee/.test(raw) && !/Chocolate/.test(raw.split("\n\n")[0].replace(/"me":\{[^}]*\}/,"")), "state stream carries no match data or other people's wishlists");
await browser.close();
console.log(errors.length ? "CONSOLE:\n" + errors.join("\n") : "no console errors");
