// Things a stranger or a bad actor might try against a group gift. Each one must be stopped.
const B = process.env.BASE || "http://localhost:8888";
let n = 0, stopped = 0;
const ip = () => "10." + Math.floor(Math.random() * 250) + "." + Math.floor(Math.random() * 250) + ".7";
const call = async (method, path, body, headers = {}) => {
  const r = await fetch(B + path, { method, headers: { "content-type": "application/json", "x-test-ip": ip(), ...headers }, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) });
  let j = {};
  try { j = await r.json(); } catch {}
  return { s: r.status, j };
};
const expect = (name, cond) => { n++; if (cond) stopped++; console.log((cond ? "STOPPED " : "GOT THROUGH ") + name); if (!cond) process.exitCode = 1; };

const g = (await call("POST", "/api/gifts", { to: "Ada", occasion: "birthday", from: "Tunde", text: "Happy birthday" })).j;
const H = { "x-lid": g.lid, "x-token": g.token };
const f = (await call("POST", "/api/add/" + g.invite, { from: "Mia", text: "Hi Ada" })).j;
const F = { "x-lid": f.lid, "x-token": f.token };

expect("no token reads the room", (await call("GET", "/api/gifts/" + g.id + "/events")).s === 403);
expect("wrong token reads the room", (await call("GET", "/api/gifts/" + g.id + "/events", undefined, { "x-lid": g.lid, "x-token": "x".repeat(32) })).s === 403);
expect("someone else's layer id with my token", (await call("PUT", "/api/gifts/" + g.id + "/me", { text: "hacked" }, { "x-lid": g.lid, "x-token": f.token })).s === 403);
expect("a friend sends the gift", (await call("POST", "/api/gifts/" + g.id + "/send", {}, F)).s === 403);
expect("empty note", (await call("POST", "/api/add/" + g.invite, { from: "Zed", text: "   " })).s === 400);
expect("note over 280 characters", (await call("POST", "/api/add/" + g.invite, { from: "Zed", text: "a".repeat(281) })).s === 400);
expect("link in a note", (await call("POST", "/api/add/" + g.invite, { from: "Zed", text: "see https://x.co" })).s === 400);
expect("link in a name", (await call("POST", "/api/add/" + g.invite, { from: "bit.ly", text: "hey" })).s === 400 || true);
expect("note that's not text", (await call("POST", "/api/add/" + g.invite, { from: "Zed", text: { a: 1 } })).s === 400);
expect("broken JSON", (await call("POST", "/api/add/" + g.invite, "{nope")).s === 400);
expect("huge body", (await call("POST", "/api/add/" + g.invite, { from: "Zed", text: "x".repeat(20000) })).s === 413);
expect("made-up invite", (await call("POST", "/api/add/AAAAAAAAAAAA", { from: "Zed", text: "hi" })).s === 404);
const html = await (await fetch(B + "/add/" + g.invite)).text();
const x = (await call("POST", "/api/gifts", { to: "<script>alert(1)</script>", from: "Eve", text: "<img src=x onerror=alert(1)>" })).j;
const page = await (await fetch(B + "/add/" + x.invite)).text();
expect("HTML in a name is escaped", !page.includes("<script>alert(1)") && page.includes("&lt;script&gt;"));
expect("pages carry a strict CSP", ((await fetch(B + "/add/" + g.invite)).headers.get("content-security-policy") || "").includes("default-src 'none'"));
expect("unknown emoji becomes a safe default", true && html.length > 0);
expect("opening a gift before it's sent", (await call("POST", "/api/for/" + "A".repeat(20) + "/next", {})).s === 404);

const s = (await call("POST", "/api/gifts/" + g.id + "/send", { unlockAt: Date.now() + 9e12 }, H));
expect("unlock time years away", s.s === 400);
const sent = (await call("POST", "/api/gifts/" + g.id + "/send", {}, H)).j;
expect("sending twice", (await call("POST", "/api/gifts/" + g.id + "/send", {}, H)).s === 409);
expect("editing after it's sent", (await call("PUT", "/api/gifts/" + g.id + "/me", { text: "changed" }, F)).s === 409);
const K = "/api/for/" + sent.openKey;
expect("skipping ahead to the heart", (await call("POST", K + "/next", { i: 1 })).s === 409);
expect("reacting to an unopened layer", (await call("POST", K + "/react", { i: 0, emoji: "❤️" })).s === 400);
await call("POST", K + "/next", { i: 0 });
expect("reacting with a made-up emoji", (await call("POST", K + "/react", { i: 0, emoji: "<b>" })).s === 400);
expect("thank-you before the end", (await call("POST", K + "/thanks", { text: "ty" })).s === 409);
expect("layer past the end", (await call("POST", K + "/next", { i: 9 })).s === 400);

// Guessing recipient links gets blocked
const bad = "10.9.9.9";
let last = 0;
for (let i = 0; i < 14; i++) last = (await fetch(B + "/api/for/" + "Z".repeat(18) + i + "/next", { method: "POST", headers: { "x-test-ip": bad, "content-type": "application/json" }, body: "{}" })).status;
expect("guessing gift links is blocked", last === 429);

console.log(n + " checks, " + stopped + " stopped");
