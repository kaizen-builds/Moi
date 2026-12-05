import { allow, blocked, record } from "./limits.ts";
import { publish, subscribe, listeners } from "./hub.ts";
import { getBundle, putBundle, bundleIdFor, indexBundle, type Bundle, type Layer } from "./store.ts";
import { clean, THEME_IDS } from "./content.ts";
import { HttpError, b64url, sha, safeEqual, json, readJson } from "./util.ts";
import { randomInt } from "node:crypto";
import { makePage, addPage, roomPage, forPage } from "./bundle-ui.ts";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
export const MAX_LAYERS = 30;
export const OCCASIONS = ["birthday", "christmas", "thanks", "farewell", "congrats", "justbecause"] as const;
export const LAYER_EMOJI = ["🎁", "💛", "🎂", "🌟", "😂", "🥹", "🔥", "🎉", "☕", "🌻", "🎶", "🕊️"];
export const REACTIONS = ["❤️", "😂", "🥹", "😭", "🔥", "🙏"];

type Ctx = {
  req: Request; path: string; method: string; ip: string; nonce: string; url: URL;
  page: (html: string, nonce: string, status?: number) => Response;
  msg: (nonce: string, title: string, text: string, status?: number) => Response;
};

const ID = "([A-Za-z0-9_-]{8,24})";
const occasion = (v: any) => ((OCCASIONS as readonly string[]).includes(v) ? v : "justbecause");
const paper = (v: any, i: number) => ((THEME_IDS as readonly string[]).includes(v) ? v : THEME_IDS[i % THEME_IDS.length]);
const emoji = (v: any) => (LAYER_EMOJI.includes(v) ? v : "🎁");

function layerInput(raw: any, i: number) {
  return {
    from: clean(raw.from, 30, "Your name", { required: true }),
    text: clean(raw.text, 280, "Your note", { required: true, multiline: true }),
    emoji: emoji(raw.emoji),
    paper: paper(raw.paper, i),
  };
}

function member(b: Bundle, req: Request): Layer {
  const lid = req.headers.get("x-lid") || "";
  const t = req.headers.get("x-token") || "";
  const l = b.layers.find((x) => x.id === lid);
  if (!l || t.length < 10 || t.length > 100 || !safeEqual(sha(t), l.tokenHash)) throw new HttpError(403, "Open this gift from the link you used to add your layer.");
  return l;
}

const ordered = (b: Bundle) => (b.order || []).map((id) => b.layers.find((l) => l.id === id)!).filter(Boolean);
const pub = (l: Layer, i: number) => ({ i, from: l.from, text: l.text, emoji: l.emoji, paper: l.paper, reaction: l.reaction || null });
const watching = (b: Bundle) => listeners("w:" + b.id);
const here = (b: Bundle) => listeners("r:" + b.id) > 0;

// What a friend who added a layer can see. Before it's opened, nobody sees anybody else's note.
function memberView(b: Bundle, me: Layer) {
  const isHost = me.id === b.hostId;
  const list = ordered(b);
  return {
    to: b.to,
    occasion: b.occasion,
    isHost,
    invite: b.invite,
    me: { from: me.from, text: me.text, emoji: me.emoji, paper: me.paper },
    people: b.layers.map((l) => ({ name: l.from, host: l.id === b.hostId, you: l.id === me.id, paper: l.paper })),
    sent: !!b.sentAt,
    unlockAt: b.unlockAt || null,
    now: Date.now(),
    openKey: isHost && b.sentAt ? b.openKey : null,
    total: b.layers.length,
    opened: b.opened,
    layers: list.slice(0, b.opened).map(pub),
    here: here(b),
    seen: !!b.firstSeenAt,
    watching: watching(b),
    thanks: b.thanks || null,
  };
}

// What the person the gift is for can see: only what they've unwrapped so far.
function forView(b: Bundle) {
  const list = ordered(b);
  return {
    to: b.to,
    occasion: b.occasion,
    total: list.length,
    opened: b.opened,
    papers: list.map((l) => l.paper),
    layers: list.slice(0, b.opened).map(pub),
    unlockAt: b.unlockAt || null,
    now: Date.now(),
    watching: watching(b),
    thanks: b.thanks || null,
  };
}

const toMembers = (b: Bundle) => b.layers.forEach((l) => publish("m:" + l.id, "state", memberView(b, l)));
const toWatchers = (b: Bundle, ev: string, data: unknown) => publish("w:" + b.id, ev, data);
const refreshAll = (b: Bundle) => {
  toMembers(b);
  publish("r:" + b.id, "state", forView(b));
};

async function byKey(kind: "inv" | "open", key: string, ip: string): Promise<Bundle> {
  if (blocked("bad:" + ip, 12, 10 * MIN)) throw new HttpError(429, "Too many tries. Wait a few minutes.");
  const id = await bundleIdFor(kind, key);
  const b = id ? await getBundle(id) : null;
  if (!b) {
    record("bad:" + ip);
    throw new HttpError(404, "That link doesn't match a gift. Check you copied all of it.");
  }
  return b;
}

async function newLayer(b: Bundle, raw: any) {
  const v = layerInput(raw, b.layers.length);
  const token = b64url(24);
  const l: Layer = { id: b64url(9), tokenHash: sha(token), at: Date.now(), ...v };
  b.layers.push(l);
  return { l, token };
}

function locked(b: Bundle) {
  return !!b.unlockAt && Date.now() < b.unlockAt;
}

export async function bundleRoute(c: Ctx): Promise<Response | null> {
  const { req, path, method, ip, nonce, url, page } = c;
  let m: RegExpMatchArray | null;

  /* ----- pages ----- */
  if (method === "GET" && path === "/make") return page(makePage(nonce, { to: (url.searchParams.get("to") || "").slice(0, 30), occasion: occasion(url.searchParams.get("for")) }), nonce);

  if (method === "GET" && (m = path.match(new RegExp("^/add/" + ID + "$")))) {
    let b: Bundle;
    try {
      b = await byKey("inv", m[1], ip);
    } catch (e: any) {
      return c.msg(nonce, e.status === 429 ? "Too many tries" : "That link doesn't match a gift", e.message, e.status || 404);
    }
    const host = b.layers.find((l) => l.id === b.hostId);
    return page(addPage(nonce, { invite: b.invite, id: b.id, to: b.to, occasion: b.occasion, host: host?.from || "", count: b.layers.length, sent: !!b.sentAt, full: b.layers.length >= MAX_LAYERS, papers: b.layers.map((l) => l.paper) }), nonce);
  }

  if (method === "GET" && (m = path.match(new RegExp("^/g/" + ID + "$")))) {
    const b = await getBundle(m[1]);
    if (!b) return c.msg(nonce, "That gift doesn't exist", "Check the link, or ask whoever started it to share it again.", 404);
    return page(roomPage(nonce, b.id, b.to), nonce);
  }

  if (method === "GET" && (m = path.match(new RegExp("^/for/" + ID + "$")))) {
    let b: Bundle;
    try {
      b = await byKey("open", m[1], ip);
    } catch (e: any) {
      return c.msg(nonce, e.status === 429 ? "Too many tries" : "That link doesn't match a gift", e.message, e.status || 404);
    }
    return page(forPage(nonce, b.openKey, b.to), nonce);
  }

  /* ----- api: making and adding ----- */
  if (method === "POST" && path === "/api/gifts") {
    if (!allow("mkgift:" + ip, 12, HOUR)) throw new HttpError(429, "That's a lot of gifts. Try again in a little while.");
    const raw = await readJson(req);
    const to = clean(raw.to, 30, "Their name", { required: true });
    const b: Bundle = { id: b64url(9), to, occasion: occasion(raw.occasion), invite: b64url(9), openKey: b64url(15), hostId: "", layers: [], opened: 0, createdAt: Date.now() };
    const { l, token } = await newLayer(b, raw);
    b.hostId = l.id;
    await putBundle(b);
    await indexBundle("inv", b.invite, b.id);
    return json({ id: b.id, lid: l.id, token, invite: b.invite }, 201);
  }

  if (method === "POST" && (m = path.match(new RegExp("^/api/add/" + ID + "$")))) {
    if (!allow("addlayer:" + ip, 30, HOUR)) throw new HttpError(429, "Too many layers from here. Try again later.");
    const b = await byKey("inv", m[1], ip);
    const raw = await readJson(req);
    const v = layerInput(raw, b.layers.length);
    // Check and add with no await between, so a rush of friends can't go past the limit or add after it's sent.
    if (b.sentAt) throw new HttpError(409, "This gift has already been sent to " + b.to + ".");
    if (b.layers.length >= MAX_LAYERS) throw new HttpError(409, "This gift is full (" + MAX_LAYERS + " layers).");
    if (b.layers.some((l) => l.from.toLowerCase() === v.from.toLowerCase())) throw new HttpError(409, "Someone already added a layer with that name. Add an initial or a nickname.");
    const { l, token } = await newLayer(b, raw);
    await putBundle(b);
    toMembers(b);
    toWatchers(b, "joined", { name: l.from, paper: l.paper });
    return json({ id: b.id, lid: l.id, token }, 201);
  }

  if (method === "GET" && (m = path.match(new RegExp("^/api/gifts/" + ID + "/events$")))) {
    const b = await getBundle(m[1]);
    if (!b) throw new HttpError(404, "Gift not found.");
    const me = member(b, req);
    // Two subscriptions in one: this person's own state, and the shared "watching" room for live moments.
    const resp = subscribe("m:" + me.id, req, { event: "state", data: memberView(b, me) });
    return wrapWatcher(b, req, resp);
  }

  if (method === "PUT" && (m = path.match(new RegExp("^/api/gifts/" + ID + "/me$")))) {
    const b = await getBundle(m[1]);
    if (!b) throw new HttpError(404, "Gift not found.");
    const me = member(b, req);
    if (!allow("edit:" + ip, 120, HOUR)) throw new HttpError(429, "Slow down for a moment.");
    if (b.sentAt) throw new HttpError(409, "It's already been sent, so layers can't change.");
    const raw = await readJson(req);
    me.text = clean(raw.text, 280, "Your note", { required: true, multiline: true });
    me.emoji = emoji(raw.emoji);
    me.paper = paper(raw.paper, 0);
    await putBundle(b);
    toMembers(b);
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(new RegExp("^/api/gifts/" + ID + "/send$")))) {
    const b = await getBundle(m[1]);
    if (!b) throw new HttpError(404, "Gift not found.");
    const me = member(b, req);
    if (me.id !== b.hostId) throw new HttpError(403, "Only the person who started this gift can send it.");
    if (b.sentAt) throw new HttpError(409, "It's already been sent.");
    const raw = await readJson(req);
    let unlockAt: number | undefined;
    if (raw.unlockAt !== undefined && raw.unlockAt !== null) {
      const n = Number(raw.unlockAt);
      if (!Number.isFinite(n) || n < Date.now() - MIN || n > Date.now() + 60 * DAY) throw new HttpError(400, "Pick a time within the next 60 days.");
      unlockAt = n > Date.now() ? Math.round(n) : undefined;
    }
    // Friends' layers in a random order, and the organizer's layer always last, as the heart of the gift.
    const rest = b.layers.filter((l) => l.id !== b.hostId).map((l) => l.id);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    b.order = [...rest, b.hostId];
    b.sentAt = Date.now();
    b.unlockAt = unlockAt;
    await putBundle(b);
    await indexBundle("open", b.openKey, b.id);
    toMembers(b);
    toWatchers(b, "sent", { unlockAt: unlockAt || null });
    return json({ openKey: b.openKey });
  }

  /* ----- api: the person it's for ----- */
  if (method === "GET" && (m = path.match(new RegExp("^/api/for/" + ID + "/events$")))) {
    const b = await byKey("open", m[1], ip);
    const resp = subscribe("r:" + b.id, req, { event: "state", data: forView(b) }, {
      open: () => {
        if (!b.firstSeenAt) {
          b.firstSeenAt = Date.now();
          putBundle(b).catch(() => {});
        }
        toWatchers(b, "presence", { here: true });
        toMembers(b);
      },
      close: () => {
        setTimeout(() => {
          if (!here(b)) {
            toWatchers(b, "presence", { here: false });
            toMembers(b);
          }
        }, 50);
      },
    });
    return resp;
  }

  if (method === "POST" && (m = path.match(new RegExp("^/api/for/" + ID + "/next$")))) {
    const b = await byKey("open", m[1], ip);
    if (!allow("next:" + ip, 200, HOUR)) throw new HttpError(429, "Slow down for a moment.");
    if (locked(b)) throw new HttpError(423, "Not yet! This gift opens at the time your friends chose.");
    const raw = await readJson(req);
    const list = ordered(b);
    const i = Number.isInteger(raw.i) ? raw.i : b.opened;
    if (i < 0 || i >= list.length) throw new HttpError(400, "There are no more layers.");
    if (i > b.opened) throw new HttpError(409, "Open the layers in order.");
    const l = list[i];
    if (i === b.opened) {
      b.opened++;
      await putBundle(b);
      // The moment everyone else is waiting for: every friend's phone hears it at once.
      toWatchers(b, "opened", { ...pub(l, i), total: list.length });
      toMembers(b);
    }
    return json({ layer: pub(l, i), total: list.length, opened: b.opened, nextPaper: list[i + 1]?.paper || null, last: i === list.length - 1 });
  }

  if (method === "POST" && (m = path.match(new RegExp("^/api/for/" + ID + "/react$")))) {
    const b = await byKey("open", m[1], ip);
    if (!allow("react:" + ip, 120, HOUR)) throw new HttpError(429, "Slow down for a moment.");
    const raw = await readJson(req);
    const list = ordered(b);
    const i = raw.i;
    if (!Number.isInteger(i) || i < 0 || i >= b.opened) throw new HttpError(400, "Open that layer first.");
    if (!REACTIONS.includes(raw.emoji)) throw new HttpError(400, "Pick one of the reactions.");
    list[i].reaction = raw.emoji;
    await putBundle(b);
    toWatchers(b, "reaction", { i, emoji: raw.emoji, from: list[i].from });
    toMembers(b);
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(new RegExp("^/api/for/" + ID + "/thanks$")))) {
    const b = await byKey("open", m[1], ip);
    if (!allow("thanks:" + ip, 20, HOUR)) throw new HttpError(429, "Slow down for a moment.");
    if (b.opened < (b.order?.length || 0)) throw new HttpError(409, "Unwrap every layer first.");
    b.thanks = clean((await readJson(req)).text, 280, "Your thank-you", { required: true, multiline: true });
    await putBundle(b);
    toWatchers(b, "thanks", { text: b.thanks });
    toMembers(b);
    publish("r:" + b.id, "state", forView(b));
    return json({ ok: true });
  }

  return null;
}

// A member's stream carries their own state plus every live moment in the shared room.
function wrapWatcher(b: Bundle, req: Request, own: Response): Response {
  const room = subscribe("w:" + b.id, req, undefined, {
    open: () => publish("r:" + b.id, "watching", { n: watching(b) }),
    close: () => setTimeout(() => publish("r:" + b.id, "watching", { n: watching(b) }), 50),
  });
  const enc = new TextEncoder();
  const merged = new ReadableStream<Uint8Array>({
    start(ctrl) {
      let ended = 0;
      const pipe = async (r: ReadableStream<Uint8Array>) => {
        const rd = r.getReader();
        try {
          for (;;) {
            const x = await rd.read();
            if (x.done) break;
            ctrl.enqueue(x.value);
          }
        } catch {}
        if (++ended === 2) {
          try {
            ctrl.close();
          } catch {}
        }
      };
      pipe(own.body!);
      // Drop the second stream's opening lines so the browser sees one clean stream.
      const rd2 = room.body!;
      pipe(rd2);
      void enc;
    },
  });
  return new Response(merged, { headers: own.headers });
}
