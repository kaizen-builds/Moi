// Attacks the running app and writes the results to test/ATTACKS.md.
// Start the server first:  npm run dev:local   then:  npm run attack
import { writeFileSync } from "node:fs";

const B = process.env.BASE || "http://localhost:8888";
let ipn = 1;
const newIp = () => "10.9." + Math.floor(ipn / 250) + "." + (ipn++ % 250);

type Row = { name: string; expect: string; got: string; pass: boolean };
const rows: Row[] = [];
const record = (name: string, expect: string, got: string, pass: boolean) => rows.push({ name, expect, got, pass });

const good = (o: any = {}) => ({
  to: "Sam", from: "Alex", occasion: "birthday", template: "poster", theme: "confetti", emoji: "🎂", lang: "en",
  title: "", message: "Happy birthday.", items: ["One", "Two"], ...o,
});

async function call(method: string, path: string, opts: { body?: any; raw?: string; ip?: string; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { "x-test-ip": opts.ip || newIp(), ...(opts.headers || {}) };
  let body: string | undefined;
  if (opts.raw !== undefined) body = opts.raw;
  else if (opts.body !== undefined) {
    body = JSON.stringify(opts.body);
    headers["content-type"] = "application/json";
  }
  let res: Response;
  try {
    res = await fetch(B + path, { method, headers, body, redirect: "manual" });
  } catch (e: any) {
    // A socket the server closed after an oversize upload can be reused once by mistake. Retry on a fresh one.
    if (e?.cause?.code !== "ECONNRESET") throw e;
    res = await fetch(B + path, { method, headers, body, redirect: "manual" });
  }
  const text = await res.text();
  let json: any = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
}

async function makeGift(over: any = {}, ip?: string) {
  const r = await call("POST", "/api/gifts", { body: good(over), ip });
  return r;
}
async function claim(code: string, ip?: string) {
  return call("POST", "/api/open/" + code, { ip });
}

async function main() {
  // 1-2. Script and attribute injection in every text field: stored, then must come out escaped.
  for (const [label, payload] of [
    ["script tag in name", "<script>alert(1)</script>"],
    ["attribute breakout in name", '"><img src=x onerror=alert(1)>'],
    ["svg onload in name", "<svg/onload=alert(1)>"],
  ] as const) {
    const g = await makeGift({ to: payload, message: payload, title: payload, items: [payload] });
    let pass = false, got = "";
    if (g.status === 201) {
      const c = await claim(g.json.code);
      const page = await call("GET", "/s/" + c.json.slug);
      const raw = page.text;
      pass = !/<script>alert|<img src=x|<svg\/onload/i.test(raw) && raw.includes("&lt;");
      got = pass ? "stored as plain text, HTML escaped" : "RAW HTML REACHED THE PAGE";
    } else got = "rejected " + g.status;
    record(label, "text shown, never run", got, pass);
  }

  // 3. Links of every kind are refused.
  for (const link of ["https://evil.example/login", "see www.evil-site.com now", "pay at evil.xyz", "wa.me/2348000000000", "t.me/scamchannel", "HTTP://EVIL.COM"]) {
    const r = await makeGift({ message: "Hi. " + link });
    record("link in message: " + link, "400 refused", r.status + " " + (r.json?.error || ""), r.status === 400);
  }
  const lt = await makeGift({ items: ["visit evil.com"] });
  record("link hidden in a list line", "400 refused", String(lt.status), lt.status === 400);
  const lt2 = await makeGift({ to: "evil.com" });
  record("link used as the name", "400 refused", String(lt2.status), lt2.status === 400);

  // 4. Invisible and bidi characters are stripped.
  const bidi = await makeGift({ to: "Sam‮evil​⁦" });
  if (bidi.status === 201) {
    const c = await claim(bidi.json.code);
    const p = await call("GET", "/s/" + c.json.slug);
    const clean = !/[‮​⁦]/.test(p.text);
    record("bidi override and zero-width characters", "stripped", clean ? "stripped" : "STILL PRESENT", clean);
  } else record("bidi override and zero-width characters", "stripped", String(bidi.status), false);

  // 5. Size limits.
  const big = await call("POST", "/api/gifts", { raw: JSON.stringify(good({ message: "x".repeat(200_000) })), headers: { "content-type": "application/json" } });
  record("200 KB message body", "413 refused", String(big.status), big.status === 413);
  const long = await makeGift({ message: "y".repeat(701) });
  record("message of 701 characters", "400 refused", String(long.status), long.status === 400);
  const items9 = await makeGift({ items: Array.from({ length: 9 }, (_, i) => "line " + i) });
  record("9 list lines (max 8)", "400 refused", String(items9.status), items9.status === 400);
  const items5k = await call("POST", "/api/gifts", { raw: JSON.stringify(good({ items: Array.from({ length: 5000 }, () => "a") })), headers: { "content-type": "application/json" } });
  record("5000 tiny list lines", "refused", String(items5k.status), items5k.status === 400 || items5k.status === 413);

  // 6. Bad values for fixed choices.
  const t = await makeGift({ template: "../../etc/passwd" });
  record("template set to a file path", "400 refused", String(t.status), t.status === 400);
  const th = await makeGift({ theme: "red;background:url(//evil)" });
  record("theme set to CSS", "400 refused", String(th.status), th.status === 400);
  const em = await makeGift({ emoji: "<svg onload=alert(1)>" });
  if (em.status === 201) {
    const c = await claim(em.json.code);
    const p = await call("GET", "/s/" + c.json.slug);
    record("emoji field set to HTML", "replaced with a safe emoji", p.text.includes("<svg onload") ? "INJECTED" : "replaced", !p.text.includes("<svg onload"));
  }
  for (const [n, raw] of [["not JSON", "{{{"], ["JSON array", "[1,2,3]"], ["prototype pollution", '{"__proto__":{"admin":true},"constructor":{"x":1}}'], ["wrong types", '{"to":{"a":1},"message":["x"]}']] as const) {
    const r = await call("POST", "/api/gifts", { raw, headers: { "content-type": "application/json" } });
    record("malformed body: " + n, "400, no crash", String(r.status), r.status === 400);
  }

  // 7. Guessing codes.
  const gip = "10.77.0.1";
  const statuses: number[] = [];
  for (let i = 0; i < 16; i++) {
    const code = Array.from({ length: 8 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
    statuses.push((await call("GET", "/open/" + code, { ip: gip })).status);
  }
  record("guess 16 random codes from one device", "blocked (429) after 12 misses", `404 x${statuses.filter((s) => s === 404).length}, 429 x${statuses.filter((s) => s === 429).length}`, statuses.includes(429) && statuses.filter((s) => s === 404).length <= 12);
  const claimBlock = await claim("AAAAAAAA", gip);
  record("claim while blocked", "429", String(claimBlock.status), claimBlock.status === 429);

  // 8. Two people open the same gift at the same moment.
  const rg = await makeGift();
  const race = await Promise.all(Array.from({ length: 6 }, () => claim(rg.json.code)));
  const wins = race.filter((r) => r.status === 200).length;
  record("6 people open one gift at the same instant", "exactly 1 wins", `${wins} won, ${race.filter((r) => r.status === 409).length} refused`, wins === 1);

  // 9. Missing or wrong keys.
  const kg = await makeGift();
  const kc = await claim(kg.json.code);
  const checks: [string, any][] = [
    ["giver page, no key", await call("GET", "/api/g/" + kg.json.id)],
    ["giver page, wrong key", await call("GET", "/api/g/" + kg.json.id, { headers: { "x-key": "A".repeat(24) } })],
    ["giver live feed, no key", await call("GET", "/api/g/" + kg.json.id + "/events")],
    ["edit data, no key", await call("GET", "/api/sites/" + kc.json.slug + "/edit-state")],
    ["edit data, giver key used as edit key", await call("GET", "/api/sites/" + kc.json.slug + "/edit-state", { headers: { "x-key": kg.json.giverKey } })],
    ["save changes, no key", await call("PUT", "/api/sites/" + kc.json.slug, { body: good() })],
    ["save changes, wrong key", await call("PUT", "/api/sites/" + kc.json.slug, { body: good({ message: "defaced" }), headers: { "x-key": "B".repeat(24) } })],
  ];
  for (const [n, r] of checks) record(n, "403", String(r.status), r.status === 403);
  const still = await call("GET", "/s/" + kc.json.slug);
  record("page unchanged after failed edits", "no 'defaced'", still.text.includes("defaced") ? "DEFACED" : "unchanged", !still.text.includes("defaced"));

  // 10. Wrapping gifts in bulk.
  const sip = "10.88.0.1";
  const created: number[] = [];
  for (let i = 0; i < 10; i++) created.push((await makeGift({}, sip)).status);
  record("wrap 10 gifts in a row from one device", "blocked after 8", `201 x${created.filter((s) => s === 201).length}, 429 x${created.filter((s) => s === 429).length}`, created.filter((s) => s === 201).length === 8 && created.includes(429));

  // 11. Reports take a page down.
  const rp = await makeGift();
  const rc = await claim(rp.json.code);
  const r1 = await call("POST", `/api/sites/${rc.json.slug}/report`, { ip: "10.55.0.1" });
  const r1b = await call("POST", `/api/sites/${rc.json.slug}/report`, { ip: "10.55.0.1" });
  const mid = await call("GET", "/s/" + rc.json.slug);
  record("one person reports twice", "page stays up", String(mid.status), mid.status === 200);
  await call("POST", `/api/sites/${rc.json.slug}/report`, { ip: "10.55.0.2" });
  await call("POST", `/api/sites/${rc.json.slug}/report`, { ip: "10.55.0.3" });
  const after = await call("GET", "/s/" + rc.json.slug);
  record("three different people report", "page taken down (410)", String(after.status), after.status === 410);

  // 12. Odd paths.
  for (const p of ["/s/../../etc/passwd", "/s/%2e%2e%2f%2e%2e%2fetc", "/s/nobody-here", "/open/%00", "/api/../../secret", "/s/<script>"]) {
    const r = await call("GET", p);
    record("path: " + p, "404/400, no leak", String(r.status), r.status >= 400 && r.status < 500 && !/root:|secret/.test(r.text));
  }

  // 13. Live-feed floods.
  const fip = "10.66.0.1";
  const ctl: AbortController[] = [];
  const fs: number[] = [];
  for (let i = 0; i < 34; i++) {
    const ac = new AbortController();
    ctl.push(ac);
    const res = await fetch(B + "/api/sites/" + kc.json.slug + "/events", { headers: { "x-test-ip": fip }, signal: ac.signal });
    fs.push(res.status);
    if (res.status !== 200) await res.text();
  }
  ctl.forEach((c) => c.abort());
  record("34 live connections in a minute from one device", "capped at 30", `200 x${fs.filter((s) => s === 200).length}, 429 x${fs.filter((s) => s === 429).length}`, fs.filter((s) => s === 200).length === 30 && fs.includes(429));

  // 14. Page headers.
  const home = await call("GET", "/");
  const csp = home.headers.get("content-security-policy") || "";
  record("scripts need a one-time nonce", "no unsafe-inline in script-src", csp.match(/script-src[^;]*/)?.[0] || "none", /script-src 'nonce-/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp));
  const site = await call("GET", "/s/" + kc.json.slug);
  const scsp = site.headers.get("content-security-policy") || "";
  record("gift pages can't load outside content", "default-src 'none', no remote img", scsp.includes("default-src 'none'") && !/img-src[^;]*https/.test(scsp) ? "locked down" : scsp, scsp.includes("default-src 'none'") && !/img-src[^;]*https/.test(scsp));
  record("pages hidden from search engines", "x-robots-tag noindex", site.headers.get("x-robots-tag") || "missing", /noindex/.test(site.headers.get("x-robots-tag") || ""));

  // 15. Still healthy after all that.
  const h = await call("GET", "/api/health");
  record("server still healthy", "200", String(h.status), h.status === 200);

  const passed = rows.filter((r) => r.pass).length;
  const md =
    `# Felix: I attacked my own app\n\n${rows.length} attacks. ${passed} stopped. ${rows.length - passed} got through.\n\n| Attack | Should happen | What happened | |\n|---|---|---|---|\n` +
    rows.map((r) => `| ${r.name.replace(/\|/g, "\\|")} | ${r.expect} | ${String(r.got).replace(/\|/g, "\\|").replace(/\n/g, " ")} | ${r.pass ? "stopped" : "FAILED"} |`).join("\n") + "\n";
  writeFileSync(new URL("./ATTACKS.md", import.meta.url), md);
  console.log(`${rows.length} attacks, ${passed} stopped`);
  for (const r of rows.filter((x) => !x.pass)) console.log("FAILED:", r.name, "->", r.got);
}
main().catch((e) => { console.error(e); process.exit(1); });
