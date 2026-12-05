import type { Context } from "@netlify/server";
import { allow, blocked, record } from "./lib/limits.ts";
import { publish, subscribe, listeners } from "./lib/hub.ts";
import {
  getGift, getGiftByCode, putGift, indexCode, codeExists, getSite, putSite, backendName,
  type Gift, type Site,
} from "./lib/store.ts";
import { validateGift } from "./lib/content.ts";
import { renderSite } from "./lib/render.ts";
import { builder, giver, messagePage, FAVICON } from "./lib/ui.ts";
import { landing } from "./lib/landing.ts";
import { unwrap } from "./lib/unwrap.ts";
import { santaRoute } from "./lib/santa.ts";
import { bundleRoute } from "./lib/bundle.ts";
import {
  HttpError, b64url, sha, safeEqual, makeCode, normalizeCode, prettyCode, json, readJson,
  slugify, clientIp, secHeaders,
} from "./lib/util.ts";
import { randomBytes, randomInt } from "node:crypto";

const MIN = 60_000;
const HOUR = 60 * MIN;

function csp(nonce: string, site = false) {
  return site
    ? `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`
    : `default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; script-src 'nonce-${nonce}'; connect-src 'self'; frame-src 'self' about:; base-uri 'none'; form-action 'self'; frame-ancestors 'self'`;
}

function page(html: string, nonce: string, status = 200, site = false) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": csp(nonce, site),
      ...secHeaders(),
    },
  });
}

function msg(nonce: string, title: string, text: string, status = 200) {
  const m = messagePage(nonce, title, text, status);
  return page(m.html, nonce, m.status);
}

function authed(req: Request, hash: string): boolean {
  const k = req.headers.get("x-key") || "";
  return k.length > 10 && k.length < 100 && safeEqual(sha(k), hash);
}

const saveTimers = new Map<string, any>();
function persistSoon(site: Site) {
  if (saveTimers.has(site.slug)) return;
  saveTimers.set(
    site.slug,
    setTimeout(() => {
      saveTimers.delete(site.slug);
      putSite(site).catch(() => {});
    }, 5000),
  );
}

const taken = (g: Gift) => g.claims?.length ?? (g.openedAt ? 1 : 0);
const capOf = (g: Gift) => g.capacity || 1;

function giverState(g: Gift, site: Site | null) {
  return {
    code: g.code,
    codePretty: prettyCode(g.code),
    to: g.to,
    from: g.from,
    capacity: capOf(g),
    claimed: taken(g),
    claims: (g.claims || []).map((c) => ({ n: c.n, at: c.at })),
    openedAt: g.openedAt || null,
    slug: g.slug || null,
    visits: site?.visits || 0,
  };
}

async function newSlug(to: string): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const s = slugify(to) + "-" + randomBytes(3).toString("hex").slice(0, 4);
    if (!(await getSite(s))) return s;
  }
  return slugify(to) + "-" + b64url(6).toLowerCase().replace(/[^a-z0-9]/g, "x");
}

async function route(req: Request, context: any): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  const method = req.method === "HEAD" ? "GET" : req.method;
  const ip = clientIp(req, context);
  const nonce = b64url(16);
  let m: RegExpMatchArray | null;

  /* ---------- static-ish ---------- */
  if (path === "/favicon.svg") return new Response(FAVICON, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
  if (path === "/robots.txt") return new Response("User-agent: *\nDisallow: /s/\nDisallow: /g/\nDisallow: /open/\nDisallow: /r/\nDisallow: /j/\nDisallow: /g/\nDisallow: /add/\nDisallow: /for/\n", { headers: { "content-type": "text/plain" } });
  if (path === "/api/health") return json({ ok: true, store: await backendName() });

  const br = await bundleRoute({ req, path, method, ip, nonce, url, page, msg });
  if (br) return br;
  const sr = await santaRoute({ req, path, method, ip, nonce, url, page, msg });
  if (sr) return sr;

  /* ---------- pages ---------- */
  if (method === "GET" && path === "/") return page(landing(nonce), nonce);

  if (method === "GET" && path === "/new") {
    const to = (url.searchParams.get("to") || "").slice(0, 40);
    return page(builder(nonce, "create", { to, theme: url.searchParams.get("theme") || undefined }), nonce);
  }

  if (method === "GET" && path === "/open") {
    const code = normalizeCode(url.searchParams.get("code") || "");
    if (!code) return msg(nonce, "That code doesn't look right", "A gift code has 8 letters and numbers, like ABCD-EFGH. Check what you were sent and try again.", 400);
    return new Response(null, { status: 303, headers: { location: "/open/" + code } });
  }

  if (method === "GET" && (m = path.match(/^\/open\/([A-Za-z0-9-]{4,12})$/))) {
    if (blocked("bad:" + ip, 12, 10 * MIN) || !allow("open:" + ip, 60, 10 * MIN))
      return msg(nonce, "Too many tries", "Wait a few minutes, then try the code again.", 429);
    const code = normalizeCode(m[1]);
    const g = code ? await getGiftByCode(code) : null;
    if (!g) {
      record("bad:" + ip);
      return msg(nonce, "That code doesn't match a gift", "Check each letter and number, or ask whoever sent it to share it again.", 404);
    }
    return page(unwrap(nonce, { code: g.code, to: g.to, from: g.from, theme: g.theme, opened: taken(g) >= capOf(g), left: Math.max(0, capOf(g) - taken(g)), capacity: capOf(g) }), nonce);
  }

  if (method === "GET" && (m = path.match(/^\/g\/([A-Za-z0-9_-]{6,20})$/))) return page(giver(nonce, m[1]), nonce);

  if (method === "GET" && (m = path.match(/^\/s\/([a-z0-9-]{3,40})$/))) {
    const site = await getSite(m[1]);
    if (!site) return msg(nonce, "No website here", "This address doesn't belong to anyone yet.", 404);
    if (site.disabled) return msg(nonce, "This page was taken down", "It was reported and removed.", 410);
    const dest = req.headers.get("sec-fetch-dest");
    const purpose = req.headers.get("sec-purpose") || req.headers.get("purpose") || "";
    if (!req.headers.get("x-nook-swap") && dest !== "iframe" && !/prefetch/i.test(purpose)) {
      site.visits++;
      persistSoon(site);
      publish("g:" + site.giftId, "visit", { visits: site.visits });
    }
    return page(renderSite(site, { nonce, slug: site.slug, live: true, report: true }), nonce, 200, true);
  }

  if (method === "GET" && (m = path.match(/^\/s\/([a-z0-9-]{3,40})\/edit$/))) {
    const site = await getSite(m[1]);
    if (!site || site.disabled || site.template === "drop") return msg(nonce, "Nothing to edit here", "This gift is already wrapped just the way its giver made it.", 404);
    return page(builder(nonce, "edit", { slug: site.slug }), nonce);
  }

  /* ---------- API ---------- */
  if (path.startsWith("/api/")) return api(req, context, method, path, ip, nonce);

  return msg(nonce, "Nothing here", "That page doesn't exist.", 404);
}

async function api(req: Request, context: any, method: string, path: string, ip: string, nonce: string): Promise<Response> {
  let m: RegExpMatchArray | null;

  if (method === "POST" && path === "/api/preview") {
    if (!allow("preview:" + ip, 400, 10 * MIN)) throw new HttpError(429, "Slow down for a moment, then keep going.");
    const raw = await readJson(req);
    let from = raw?.from;
    let occasion = raw?.occasion;
    if (typeof raw?.slug === "string") {
      const s = await getSite(raw.slug);
      if (s) {
        from = s.from;
        occasion = s.occasion;
      }
    }
    const v = validateGift({ ...raw, from, occasion }, { requireFrom: false });
    return json({ html: renderSite({ ...v, from: v.from || "…", occasion: v.occasion }) });
  }

  if (method === "POST" && path === "/api/gifts") {
    if (!allow("create:" + ip, 8, HOUR) || !allow("create-day:" + ip, 20, 24 * HOUR))
      throw new HttpError(429, "You've wrapped a lot of gifts. Try again in a while.");
    const v = validateGift(await readJson(req));
    let code = "";
    for (let i = 0; i < 6; i++) {
      const c = makeCode();
      if (!(await codeExists(c))) {
        code = c;
        break;
      }
    }
    if (!code) throw new HttpError(503, "Couldn't make a code. Try again.");
    const id = b64url(9);
    const giverKey = b64url(18);
    const { capacity, ...rest } = v;
    const gift: Gift = { id, code, giverKeyHash: sha(giverKey), ...rest, capacity, claims: [], createdAt: Date.now() };
    await putGift(gift);
    await indexCode(code, id);
    return json({ id, code, codePretty: prettyCode(code), giverKey }, 201);
  }

  if (method === "GET" && (m = path.match(/^\/api\/g\/([A-Za-z0-9_-]{6,20})$/))) {
    const g = await getGift(m[1]);
    if (!g || !authed(req, g.giverKeyHash)) throw new HttpError(403, "This link is missing part of its address. Open the full link you were given.");
    const site = g.slug ? await getSite(g.slug) : null;
    return json(giverState(g, site));
  }

  if (method === "GET" && (m = path.match(/^\/api\/g\/([A-Za-z0-9_-]{6,20})\/events$/))) {
    if (!allow("sse:" + ip, 30, MIN)) throw new HttpError(429, "Too many connections.");
    const g = await getGift(m[1]);
    if (!g || !authed(req, g.giverKeyHash)) throw new HttpError(403, "Not allowed.");
    const site = g.slug ? await getSite(g.slug) : null;
    return subscribe("g:" + g.id, req, { event: "state", data: giverState(g, site) });
  }

  if (method === "POST" && (m = path.match(/^\/api\/open\/([A-Za-z0-9-]{4,12})$/))) {
    if (blocked("bad:" + ip, 12, 10 * MIN) || !allow("claim:" + ip, 60, 10 * MIN))
      throw new HttpError(429, "Too many tries. Wait a few minutes.");
    const code = normalizeCode(m[1]);
    const g = code ? await getGiftByCode(code) : null;
    if (!g) {
      record("bad:" + ip);
      throw new HttpError(404, "That code doesn't match a gift.");
    }
    g.claims = g.claims || [];
    if (taken(g) >= capOf(g)) throw new HttpError(409, capOf(g) > 1 ? "All the gifts from this code have been opened." : "This gift has already been opened.");
    // Reserve a place before any await, so a crowd tapping at once can never take more than the giver allowed.
    const claim = { slug: "", n: g.claims.length + 1, at: Date.now(), idx: randomInt(g.content.items.length || 1) };
    g.claims.push(claim);
    const first = !g.openedAt;
    if (first) g.openedAt = claim.at;
    try {
      const slug = await newSlug(g.to || "gift");
      claim.slug = slug;
      if (first) g.slug = slug;
      const editKey = b64url(18);
      const pick = g.content.items[claim.idx];
      const site: Site = {
        slug, giftId: g.id, to: g.to, from: g.from, template: g.template, theme: g.theme, lang: g.lang,
        occasion: g.occasion, content: g.template === "drop" ? { ...g.content, items: pick ? [pick] : [] } : g.content,
        editKeyHash: g.template === "drop" ? "" : sha(editKey), createdAt: Date.now(),
        updatedAt: Date.now(), visits: 0, reporters: [], disabled: false, claimNo: claim.n, claimOf: capOf(g),
      };
      await putSite(site);
      await putGift(g);
      const left = capOf(g) - g.claims.length;
      publish("g:" + g.id, "claimed", { n: claim.n, at: claim.at, left, claimed: g.claims.length });
      if (first) publish("g:" + g.id, "opened", { openedAt: g.openedAt, slug });
      return json({ slug, url: "/s/" + slug, n: claim.n, left, ...(g.template === "drop" ? {} : { editKey }) });
    } catch (e) {
      g.claims = g.claims.filter((c) => c !== claim);
      if (first) {
        g.openedAt = undefined;
        g.slug = undefined;
      }
      throw e;
    }
  }

  if (method === "GET" && (m = path.match(/^\/api\/sites\/([a-z0-9-]{3,40})\/events$/))) {
    if (!allow("sse:" + ip, 30, MIN)) throw new HttpError(429, "Too many connections.");
    const site = await getSite(m[1]);
    if (!site || site.disabled) throw new HttpError(404, "No website here.");
    if (listeners("s:" + site.slug) >= 200) throw new HttpError(429, "This page is very busy. Reload in a moment.");
    return subscribe("s:" + site.slug, req);
  }

  if (method === "GET" && (m = path.match(/^\/api\/sites\/([a-z0-9-]{3,40})\/edit-state$/))) {
    const site = await getSite(m[1]);
    if (!site || !authed(req, site.editKeyHash)) throw new HttpError(403, "This edit link doesn't work. Open the edit link from your gift again.");
    return json({ to: site.to, theme: site.theme, template: site.template, lang: site.lang, occasion: site.occasion, content: site.content });
  }

  if (method === "PUT" && (m = path.match(/^\/api\/sites\/([a-z0-9-]{3,40})$/))) {
    if (!allow("edit:" + ip, 90, HOUR)) throw new HttpError(429, "That's a lot of saving. Try again in a while.");
    const site = await getSite(m[1]);
    if (!site || !authed(req, site.editKeyHash)) throw new HttpError(403, "This edit link doesn't work.");
    if (site.template === "drop") throw new HttpError(403, "This gift can't be edited. Its giver wrote it for you.");
    const raw = await readJson(req);
    const v = validateGift({ ...raw, from: site.from, lang: site.lang, occasion: site.occasion }, { requireFrom: false });
    site.to = v.to;
    site.template = v.template;
    site.theme = v.theme;
    site.content = v.content;
    site.updatedAt = Date.now();
    await putSite(site);
    publish("s:" + site.slug, "update", { at: site.updatedAt });
    publish("g:" + site.giftId, "edited", { at: site.updatedAt });
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(/^\/api\/sites\/([a-z0-9-]{3,40})\/report$/))) {
    if (!allow("report:" + ip, 5, HOUR)) throw new HttpError(429, "Thanks. We already have your reports.");
    const site = await getSite(m[1]);
    if (!site) throw new HttpError(404, "No website here.");
    const who = sha(ip).slice(0, 16);
    if (!site.reporters.includes(who)) site.reporters.push(who);
    if (site.reporters.length >= 3) {
      site.disabled = true;
      publish("s:" + site.slug, "update", { at: Date.now() });
    }
    await putSite(site);
    return json({ ok: true });
  }

  throw new HttpError(404, "Not found.");
}

export default async (req: Request, context: Context): Promise<Response> => {
  try {
    return await route(req, context);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error("nook error", e);
    return json({ error: "Something went wrong on our side. Try again in a moment." }, 500);
  }
};
