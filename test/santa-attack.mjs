const B = "http://localhost:8888";
let n = 0, bad = 0, ipn = 0;
const ip = () => "10.9." + Math.floor(++ipn / 250) + "." + (ipn % 250);
const call = async (method, path, body, h = {}, rawBody) => {
  const r = await fetch(B + path, { method, headers: { "content-type": "application/json", "x-test-ip": h["x-test-ip"] || ip(), ...h }, body: rawBody ?? (body ? JSON.stringify(body) : undefined) });
  let j = null; try { j = await r.clone().json(); } catch {}
  return { s: r.status, j, t: await r.text() };
};
const expect = (name, got, want) => { n++; const ok = Array.isArray(want) ? want.includes(got) : got === want; if (!ok) { bad++; console.log("FAIL", name, "got", got, "want", want); } else console.log("stopped", name, "->", got); };

const mkRoom = async (extra = {}) => (await call("POST", "/api/rooms", { name: "Crew", host: "Hana", ...extra })).j;
const join = (code, name, w) => call("POST", "/api/rooms/" + code + "/join", { name, wishlist: w || [] });
const H = (p) => ({ "x-pid": p.pid, "x-token": p.token });

const r = await mkRoom();
const a = await join(r.code, "Ivo", ["socks"]); const b = await join(r.code, "Jun");
const A = a.j, Bq = b.j, host = { pid: r.pid, token: r.token };

expect("non-host tries to draw", (await call("POST", `/api/rooms/${r.id}/draw`, {}, H(A))).s, 403);
expect("draw with a wrong token", (await call("POST", `/api/rooms/${r.id}/draw`, {}, { "x-pid": host.pid, "x-token": "x".repeat(32) })).s, 403);
expect("draw with someone else's pid and own token", (await call("POST", `/api/rooms/${r.id}/draw`, {}, { "x-pid": host.pid, "x-token": A.token })).s, 403);
expect("draw with no credentials", (await call("POST", `/api/rooms/${r.id}/draw`, {})).s, 403);
expect("read state of a room with no credentials", (await call("GET", `/api/rooms/${r.id}/events`)).s, 403);
expect("reveal before the draw", (await call("POST", `/api/rooms/${r.id}/reveal`, {}, H(A))).s, 409);
expect("ask before the draw", (await call("POST", `/api/rooms/${r.id}/ask`, { text: "hi" }, H(A))).s, 409);
const two = await mkRoom(); await join(two.code, "Solo");
expect("draw with only 2 people", (await call("POST", `/api/rooms/${two.id}/draw`, {}, H(two))).s, 400);
// 3rd person then duplicate and injections
const c = await join(r.code, "Kai"); expect("third person joins", c.s, 201);
expect("duplicate name different case", (await join(r.code, "IVO")).s, 409);
expect("script in a name is stored as text", (await join(r.code, "<img src=x onerror=alert(1)>")).s, 201);
const page = await call("GET", "/j/" + r.code); expect("join page escapes everything", /<img src=x onerror/.test(page.t) ? 1 : 0, 0);
const xr = await mkRoom({ name: "<script>alert(1)</script>" });
const xp = await call("GET", "/j/" + xr.code); expect("script in group name is escaped on the join page", /<script>alert/.test(xp.t) ? 1 : 0, 0);
const xroom = await call("GET", "/r/" + xr.id); expect("script in group name is escaped on the room page", /<script>alert\(1\)/.test(xroom.t) ? 1 : 0, 0);
expect("link in wishlist", (await join(r.code, "Lee", ["see evil.com/x"])).s, 400);
expect("link in group name", (await call("POST", "/api/rooms", { name: "http://evil.com", host: "X" })).s, 400);
expect("wishlist that isn't a list", (await join(r.code, "Mo", "socks")).s, 400);
expect("oversized body", (await call("POST", `/api/rooms/${r.code}/join`, null, {}, JSON.stringify({ name: "x".repeat(40000) }))).s, 413);
expect("invalid json", (await call("POST", `/api/rooms/${r.code}/join`, null, {}, "{nope")).s, 400);
expect("invisible and bidi characters stripped from names", (await call("GET", "/j/" + r.code)).t.includes("‮") ? 1 : 0, 0);
await join(r.code, "Pat‮evil");
// brute force
let blocked = 0; const same = "10.200.0.1";
for (let i = 0; i < 20; i++) { const x = await call("POST", "/api/rooms/ZZZZZZZZ/join", { name: "a" }, { "x-test-ip": same }); if (x.s === 429) blocked++; }
expect("guessing codes gets blocked", blocked > 0 ? 429 : 0, 429);

expect("countdown before the draw", (await call("POST", `/api/rooms/${r.id}/together`, {}, H(host))).s, 409);
// Full draw, then the rules after it
const d = await call("POST", `/api/rooms/${r.id}/draw`, {}, H(host)); expect("host draws with 5 people", d.s, 200);
expect("countdown by a non-organizer", (await call("POST", `/api/rooms/${r.id}/together`, {}, H(A))).s, 403);
expect("draw twice", (await call("POST", `/api/rooms/${r.id}/draw`, {}, H(host))).s, 409);
expect("join after the draw", (await join(r.code, "Late")).s, 409);
const rv = await call("POST", `/api/rooms/${r.id}/reveal`, {}, H(A));
expect("reveal returns only the caller's match", Object.keys(rv.j).sort().join(), "budget,first,giftee,when");
expect("answer before being asked", (await call("POST", `/api/rooms/${r.id}/answer`, { text: "x" }, H(A))).s, 409);
expect("link in a question", (await call("POST", `/api/rooms/${r.id}/ask`, { text: "go to evil.com" }, H(A))).s, 400);
expect("token from another room", (await call("POST", `/api/rooms/${xr.id}/reveal`, {}, H(A))).s, 403);

// 45 people at once: only 30 get in
const big = await mkRoom();
const res = await Promise.all(Array.from({ length: 45 }, (_, i) => join(big.code, "Guest" + i)));
const okc = res.filter((x) => x.s === 201).length;
expect("45 people join at once, the group stops at 30 (host + 29)", okc, 29);
// 3 simultaneous draws can't double-draw
const g2 = await mkRoom(); for (const nm of ["A1", "B1"]) await join(g2.code, nm);
const dr = await Promise.all([1, 2, 3, 4].map(() => call("POST", `/api/rooms/${g2.id}/draw`, {}, H(g2))));
expect("4 simultaneous draws, exactly one succeeds", dr.filter((x) => x.s === 200).length, 1);
const tg = await call("POST", `/api/rooms/${r.id}/together`, {}, H(host)); expect("organizer starts the countdown", tg.s, 200);
expect("second countdown while one is running", (await call("POST", `/api/rooms/${r.id}/together`, {}, H(host))).s, 409);
console.log(`\n${n} checks, ${n - bad} stopped`);
process.exitCode = bad ? 1 : 0;
