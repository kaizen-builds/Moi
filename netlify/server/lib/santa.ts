import { allow, blocked, record } from "./limits.ts";
import { publish, subscribe } from "./hub.ts";
import { getRoom, putRoom, getRoomByCode, indexRoomCode, roomCodeExists, type Room, type Person } from "./store.ts";
import { clean, THEME_IDS } from "./content.ts";
import { HttpError, b64url, sha, safeEqual, makeCode, normalizeCode, prettyCode, json, readJson } from "./util.ts";
import { randomInt } from "node:crypto";
import { santaNew, joinPage, roomPage } from "./santa-ui.ts";

const MIN = 60_000;
const HOUR = 60 * MIN;
export const MAX_PEOPLE = 30;

type Ctx = {
  req: Request; path: string; method: string; ip: string; nonce: string; url: URL;
  page: (html: string, nonce: string, status?: number) => Response;
  msg: (nonce: string, title: string, text: string, status?: number) => Response;
};

const wish = (raw: any): string[] => {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) throw new HttpError(400, "Your wishlist should be a list of short ideas.");
  return raw.slice(0, 6).map((x) => clean(x, 80, "Your wishlist")).filter((x) => x.length > 0).slice(0, 5);
};

const authed = (req: Request, p: Person | undefined) => {
  const t = req.headers.get("x-token") || "";
  return !!p && t.length > 10 && t.length < 100 && safeEqual(sha(t), p.tokenHash);
};

function me(room: Room, req: Request): Person {
  const pid = req.headers.get("x-pid") || "";
  const p = room.people.find((x) => x.id === pid);
  if (!p || !authed(req, p)) throw new HttpError(403, "Open this group from the link you joined with.");
  return p;
}

// What one person is allowed to see. Nobody ever receives anybody's match except their own, and only after they unwrap it.
function view(room: Room, p: Person) {
  const santa = room.people.find((x) => x.giftee === p.id);
  return {
    id: room.id,
    name: room.name,
    budget: room.budget,
    when: room.when,
    theme: room.theme,
    code: room.code,
    codePretty: prettyCode(room.code),
    isHost: p.id === room.hostPid,
    drawn: room.drawn,
    max: MAX_PEOPLE,
    me: { name: p.name, wishlist: p.wishlist, revealed: !!p.revealedAt },
    people: room.people.map((x) => ({ name: x.name, host: x.id === room.hostPid, you: x.id === p.id, done: room.drawn ? !!x.revealedAt : undefined })),
    opened: room.people.filter((x) => x.revealedAt).length,
    asking: room.drawn && p.giftee ? room.msgs.filter((m) => m.tid === p.tid).map(({ dir, text, at }) => ({ dir, text, at })) : [],
    asked: santa ? room.msgs.filter((m) => m.tid === santa.tid).map(({ dir, text, at }) => ({ dir, text, at })) : [],
  };
}

const push = (room: Room, event: string, data: unknown = {}) => room.people.forEach((x) => publish("p:" + x.id, event, data));
const pushState = (room: Room) => room.people.forEach((x) => publish("p:" + x.id, "state", view(room, x)));

// Sattolo's algorithm: one single cycle, so nobody draws themselves and (with 3+ people) nobody draws their own Santa.
function draw(ids: string[]): Record<string, string> {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const out: Record<string, string> = {};
  a.forEach((id, i) => (out[id] = a[(i + 1) % a.length]));
  return out;
}

async function newPerson(room: Room, name: string, wishlist: string[]) {
  const token = b64url(24);
  const p: Person = { id: b64url(9), name, tokenHash: sha(token), wishlist, tid: b64url(9), joinedAt: Date.now() };
  room.people.push(p);
  return { p, token };
}

export async function santaRoute(c: Ctx): Promise<Response | null> {
  const { req, path, method, ip, nonce, url, page } = c;
  let m: RegExpMatchArray | null;

  /* ----- pages ----- */
  if (method === "GET" && path === "/santa/new") return page(santaNew(nonce, { name: (url.searchParams.get("name") || "").slice(0, 40) }), nonce);

  if (method === "GET" && path === "/join") {
    const code = normalizeCode(url.searchParams.get("code") || "");
    if (!code) return c.msg(nonce, "That code doesn't look right", "A group code has 8 letters and numbers, like ABCD-EFGH. Check what you were sent and try again.", 400);
    return new Response(null, { status: 303, headers: { location: "/j/" + code } });
  }

  if (method === "GET" && (m = path.match(/^\/j\/([A-Za-z0-9-]{4,12})$/))) {
    if (blocked("bad:" + ip, 12, 10 * MIN) || !allow("jview:" + ip, 80, 10 * MIN)) return c.msg(nonce, "Too many tries", "Wait a few minutes, then try the code again.", 429);
    const code = normalizeCode(m[1]);
    const room = code ? await getRoomByCode(code) : null;
    if (!room) {
      record("bad:" + ip);
      return c.msg(nonce, "That code doesn't match a group", "Check each letter and number, or ask the organizer to share it again.", 404);
    }
    return page(joinPage(nonce, { code: room.code, name: room.name, count: room.people.length, host: room.people.find((x) => x.id === room.hostPid)?.name || "", drawn: room.drawn, full: room.people.length >= MAX_PEOPLE, budget: room.budget, when: room.when, theme: room.theme }), nonce);
  }

  if (method === "GET" && (m = path.match(/^\/r\/([A-Za-z0-9_-]{6,20})$/))) {
    const room = await getRoom(m[1]);
    if (!room) return c.msg(nonce, "That group doesn't exist", "Check the link, or ask the organizer to share it again.", 404);
    return page(roomPage(nonce, room.id, room.theme), nonce);
  }

  /* ----- api ----- */
  if (method === "POST" && path === "/api/rooms") {
    if (!allow("mkroom:" + ip, 10, HOUR)) throw new HttpError(429, "That's a lot of groups. Try again in a little while.");
    const raw = await readJson(req);
    const name = clean(raw.name, 40, "Group name") || "Secret Santa";
    const host = clean(raw.host, 30, "Your name", { required: true });
    const budget = clean(raw.budget, 20, "Budget");
    const when = clean(raw.when, 24, "Date");
    const theme = (THEME_IDS as readonly string[]).includes(raw.theme) ? raw.theme : "confetti";
    let code = makeCode();
    for (let i = 0; i < 8 && (await roomCodeExists(code)); i++) code = makeCode();
    const room: Room = { id: b64url(9), code, name, budget, when, theme, hostPid: "", people: [], drawn: false, msgs: [], createdAt: Date.now() };
    const { p, token } = await newPerson(room, host, wish(raw.wishlist));
    room.hostPid = p.id;
    await putRoom(room);
    await indexRoomCode(code, room.id);
    return json({ id: room.id, code, pid: p.id, token, codePretty: prettyCode(code) }, 201);
  }

  if (method === "POST" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9-]{4,12})\/join$/))) {
    if (blocked("bad:" + ip, 12, 10 * MIN) || !allow("join:" + ip, 40, HOUR)) throw new HttpError(429, "Too many tries. Wait a few minutes and try again.");
    const code = normalizeCode(m[1]);
    const room = code ? await getRoomByCode(code) : null;
    if (!room) {
      record("bad:" + ip);
      throw new HttpError(404, "That code doesn't match a group.");
    }
    const raw = await readJson(req);
    const name = clean(raw.name, 30, "Your name", { required: true });
    const wishlist = wish(raw.wishlist);
    // Check and add with no await in between, so a crowd joining at once can't go past the limit.
    if (room.drawn) throw new HttpError(409, "The names are already drawn, so no one else can join.");
    if (room.people.length >= MAX_PEOPLE) throw new HttpError(409, "This group is full (" + MAX_PEOPLE + " people).");
    if (room.people.some((x) => x.name.toLowerCase() === name.toLowerCase())) throw new HttpError(409, "Someone in this group already uses that name. Add an initial or a nickname.");
    const { p, token } = await newPerson(room, name, wishlist);
    await putRoom(room);
    pushState(room);
    return json({ id: room.id, pid: p.id, token }, 201);
  }

  if (method === "GET" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/events$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    return subscribe("p:" + p.id, req, { event: "state", data: view(room, p) });
  }

  if (method === "PUT" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/me$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    if (!allow("edit:" + ip, 120, HOUR)) throw new HttpError(429, "Slow down for a moment.");
    p.wishlist = wish((await readJson(req)).wishlist);
    await putRoom(room);
    publish("p:" + p.id, "state", view(room, p));
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/draw$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    if (p.id !== room.hostPid) throw new HttpError(403, "Only the organizer can draw the names.");
    if (room.drawn) throw new HttpError(409, "The names are already drawn.");
    if (room.people.length < 3) throw new HttpError(400, "You need at least 3 people to draw names.");
    room.drawn = true;
    room.drawnAt = Date.now();
    const map = draw(room.people.map((x) => x.id));
    room.people.forEach((x) => (x.giftee = map[x.id]));
    await putRoom(room);
    pushState(room);
    push(room, "drawn");
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/together$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    if (p.id !== room.hostPid) throw new HttpError(403, "Only the organizer can start the countdown.");
    if (!room.drawn) throw new HttpError(409, "Draw the names first.");
    if (room.people.every((x) => x.revealedAt)) throw new HttpError(409, "Everyone has already unwrapped.");
    if (room.countdownAt && Date.now() - room.countdownAt < 12_000) throw new HttpError(409, "A countdown is already running.");
    room.countdownAt = Date.now();
    // Every phone gets the same message at the same moment and runs its own 3-2-1, so the boxes open together.
    push(room, "countdown", { ms: 4000 });
    return json({ ok: true });
  }

  if (method === "POST" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/reveal$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    if (!room.drawn || !p.giftee) throw new HttpError(409, "The names haven't been drawn yet.");
    const g = room.people.find((x) => x.id === p.giftee)!;
    const first = !p.revealedAt;
    if (first) {
      p.revealedAt = Date.now();
      await putRoom(room);
      pushState(room);
    }
    return json({ giftee: { name: g.name, wishlist: g.wishlist }, budget: room.budget, when: room.when, first });
  }

  if (method === "POST" && (m = path.match(/^\/api\/rooms\/([A-Za-z0-9_-]{6,20})\/(ask|answer)$/))) {
    const room = await getRoom(m[1]);
    if (!room) throw new HttpError(404, "Group not found.");
    const p = me(room, req);
    if (!allow("msg:" + ip, 60, HOUR)) throw new HttpError(429, "That's a lot of messages. Try again in a little while.");
    if (!room.drawn) throw new HttpError(409, "The names haven't been drawn yet.");
    const text = clean((await readJson(req)).text, 200, "Your message", { required: true });
    const ask = m[2] === "ask";
    const santa = room.people.find((x) => x.giftee === p.id);
    // Both sides of a thread share the Santa's private thread id, so the giftee never learns who their Santa is.
    const tid = ask ? p.tid : santa?.tid;
    const to = ask ? room.people.find((x) => x.id === p.giftee) : santa;
    if (!tid || !to) throw new HttpError(409, "No one to send that to yet.");
    if (!ask && !room.msgs.some((x) => x.tid === tid && x.dir === "ask")) throw new HttpError(409, "Your Santa hasn't asked anything yet.");
    if (room.msgs.filter((x) => x.tid === tid).length >= 40) throw new HttpError(429, "That conversation is full.");
    room.msgs.push({ tid, dir: ask ? "ask" : "answer", text, at: Date.now() });
    await putRoom(room);
    publish("p:" + to.id, "state", view(room, to));
    publish("p:" + to.id, "ping", { kind: ask ? "ask" : "answer" });
    publish("p:" + p.id, "state", view(room, p));
    return json({ ok: true });
  }

  return null;
}
