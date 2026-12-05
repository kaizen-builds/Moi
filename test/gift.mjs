// End to end: one person starts a gift, three friends add layers, the recipient unwraps live while everyone watches.
import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8888";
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
const shot = (p, n, full = true) => p.screenshot({ path: "/tmp/shots/" + n + ".png", fullPage: full });

const host = await mk("Tunde");
await host.page.goto(B + "/");
await host.page.fill("#to", "Ada");
await host.page.click("#go");
await host.page.waitForURL(/\/make/);
ok((await host.page.inputValue("#to")) === "Ada", "landing carries the name into the form");
ok(await host.page.isChecked("input[name=occ][value=christmas]"), "Christmas is the default occasion");

await host.page.fill("#from", "Tunde");
await host.page.fill("#text", "Ada, ten years of friendship and you still laugh at my worst jokes.\nMerry Christmas!");
await host.page.click("label.emo:has-text('💛')");
await shot(host.page, "g-make");
await host.page.click("#go");
await host.page.waitForURL(/\/g\//);
await host.page.waitForFunction(() => document.querySelector("#live").textContent === "Live");
const invite = await host.page.evaluate(() => S.invite);
ok(/^[A-Za-z0-9_-]{8,}$/.test(invite), "organizer gets an invite link");
ok((await host.page.locator("#parcel .band").count()) === 1, "parcel starts with 1 layer");
await shot(host.page, "g-room-start");

const friends = [];
const notes = { Mia: "Remember the rooftop in Lagos? Best night of the year.", Kofi: "You owe me jollof. Merry Christmas anyway 😂", Lena: "Thank you for picking up every time I called." };
for (const n of Object.keys(notes)) {
  const f = await mk(n);
  await f.page.goto(B + "/add/" + invite);
  if (n === "Mia") await shot(f.page, "g-add");
  await f.page.fill("#from", n);
  await f.page.fill("#text", notes[n]);
  await f.page.click("#go");
  await f.page.waitForURL(/\/g\//);
  await f.page.waitForFunction(() => document.querySelector("#live").textContent === "Live");
  friends.push(f);
}
await host.page.waitForFunction(() => document.querySelectorAll("#parcel .band").length === 4);
ok(true, "organizer sees all 4 layers arrive live");
ok((await friends[0].page.locator("#sendbox").isHidden()), "friends can't send the gift");

// Duplicate name, link, and sending by a friend are refused
const dup = await (await fetch(B + "/api/add/" + invite, { method: "POST", headers: { "content-type": "application/json", "x-test-ip": "9.9.9.1" }, body: JSON.stringify({ from: "mia", text: "hi" }) })).json();
ok(/already added/.test(dup.error || ""), "same name twice is refused");
const lnk = await (await fetch(B + "/api/add/" + invite, { method: "POST", headers: { "content-type": "application/json", "x-test-ip": "9.9.9.2" }, body: JSON.stringify({ from: "Zed", text: "go to www.evil.com now" }) })).json();
ok(/Links aren't allowed/.test(lnk.error || ""), "links in a note are refused");

await shot(host.page, "g-room-ready");
host.page.on("dialog", (d) => d.accept());
ok(await host.page.isChecked("input[name=when][value=xmas]"), "Christmas morning is the default unlock");
await host.page.click("label:has(input[name=when][value=now])");
await host.page.click("#sendbtn");
await host.page.waitForFunction(() => S && S.sent && S.openKey);
const key = await host.page.evaluate(() => S.openKey);
ok(!(await friends[0].page.evaluate(() => S.openKey)), "only the organizer gets the recipient link");
await host.page.waitForSelector("#tobox:not([hidden])");
await shot(host.page, "g-room-sent");
const late = await (await fetch(B + "/api/add/" + invite, { method: "POST", headers: { "content-type": "application/json", "x-test-ip": "9.9.9.3" }, body: JSON.stringify({ from: "Late", text: "sorry" }) })).json();
ok(/already been sent/.test(late.error || ""), "no layers after it's sent");

// Ada opens her link
const ada = await mk("Ada");
await ada.page.goto(B + "/for/" + key);
await ada.page.waitForSelector("#holdbox:not([hidden])");
await host.page.waitForFunction(() => S.here === true);
ok(true, "everyone sees Ada arrive, live");
await ada.page.waitForFunction(() => /4 friends are watching/.test(document.querySelector("#wtext").textContent));
ok(true, "Ada sees 4 friends watching");
ok((await ada.page.textContent("h1")) === "Merry Christmas, Ada", "title fits the occasion");
await shot(ada.page, "g-for-start", false);

for (let i = 0; i < 4; i++) {
  await ada.page.click("#tap");
  await ada.page.waitForFunction((n) => S.opened === n && !busy, i + 1);
  await friends[1].page.waitForFunction((n) => S.opened === n, i + 1);
  if (i === 0) {
    await ada.page.waitForTimeout(500);
    await shot(ada.page, "g-for-layer1", false);
    await ada.page.click(".rxb[data-e='🥹']");
    await host.page.waitForFunction(() => S.layers[0] && S.layers[0].reaction === "🥹");
    ok(true, "Ada's reaction reaches everyone live");
  }
}
const last = await ada.page.evaluate(() => cur.from);
ok(last === "Tunde", "the organizer's layer is the last one, the heart");
await ada.page.waitForTimeout(1600);
await shot(ada.page, "g-for-end-top", false);
await shot(ada.page, "g-for-end");
ok((await friends[2].page.locator("#feed .lc").count()) === 4, "friends see every opened layer");
await ada.page.fill("#thxt", "I'm crying. Thank you all so much 💛");
await ada.page.click("#thxf button");
await friends[0].page.waitForSelector("#thx:not([hidden])");
ok((await friends[0].page.textContent("#thxt")).includes("Thank you all"), "her thank-you reaches everyone");
await shot(friends[0].page, "g-watch-end");

// Reload: Ada's page comes back to the end, nothing reopens
await ada.page.reload();
await ada.page.waitForSelector("#end:not([hidden])");
ok((await ada.page.locator("#all .lc").count()) === 4, "after reload Ada still sees all 4 layers");

// A gift set to open later stays locked
const r = await (await fetch(B + "/api/gifts", { method: "POST", headers: { "content-type": "application/json", "x-test-ip": "9.9.9.9" }, body: JSON.stringify({ to: "Sam", occasion: "christmas", from: "Ola", text: "Merry Christmas!" }) })).json();
const H = { "content-type": "application/json", "x-lid": r.lid, "x-token": r.token };
const s = await (await fetch(B + "/api/gifts/" + r.id + "/send", { method: "POST", headers: H, body: JSON.stringify({ unlockAt: Date.now() + 2 * 86400e3 + 5000 }) })).json();
const nx = await fetch(B + "/api/for/" + s.openKey + "/next", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
ok(nx.status === 423, "a scheduled gift won't open early (423)");
const sam = await mk("Sam");
await sam.page.goto(B + "/for/" + s.openKey);
await sam.page.waitForSelector("#waitbox:not([hidden])");
ok((await sam.page.locator("#count div").count()) === 4, "Sam sees a live countdown");
ok(await sam.page.locator("#holdbox").isHidden(), "no unwrap button while locked");
await shot(sam.page, "g-for-locked", false);

ok(errors.length === 0, "no console errors" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
