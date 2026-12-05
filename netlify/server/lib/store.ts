import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export type Content = {
  title: string;
  message: string;
  items: string[];
  emoji: string;
};

export type Gift = {
  id: string;
  code: string;
  giverKeyHash: string;
  to: string;
  from: string;
  template: string;
  theme: string;
  lang: string;
  occasion: string;
  content: Content;
  createdAt: number;
  openedAt?: number;
  slug?: string;
  capacity?: number;
  claims?: { slug: string; n: number; at: number; idx: number }[];
};

export type Site = {
  slug: string;
  giftId: string;
  to: string;
  from: string;
  template: string;
  theme: string;
  lang: string;
  occasion: string;
  content: Content;
  editKeyHash: string;
  createdAt: number;
  updatedAt: number;
  visits: number;
  reporters: string[];
  disabled: boolean;
  claimNo?: number;
  claimOf?: number;
};

interface Backend {
  get(key: string): Promise<any | null>;
  set(key: string, value: any): Promise<void>;
  name: string;
}

class FileBackend implements Backend {
  name = "file";
  private data: Record<string, any> = {};
  private loaded = false;
  private timer: any;
  constructor(private path: string) {}
  private async load() {
    if (this.loaded) return;
    this.loaded = true;
    try {
      this.data = JSON.parse(await readFile(this.path, "utf8"));
    } catch {
      this.data = {};
    }
  }
  async get(key: string) {
    await this.load();
    return this.data[key] ?? null;
  }
  async set(key: string, value: any) {
    await this.load();
    this.data[key] = value;
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      try {
        await mkdir(dirname(this.path), { recursive: true });
        await writeFile(this.path, JSON.stringify(this.data));
      } catch {}
    }, 150);
  }
}

class BlobBackend implements Backend {
  name = "blobs";
  constructor(private store: any) {}
  async get(key: string) {
    return (await this.store.get(key, { type: "json" })) ?? null;
  }
  async set(key: string, value: any) {
    await this.store.setJSON(key, value);
  }
}

let backendPromise: Promise<Backend> | null = null;

async function pickBackend(): Promise<Backend> {
  try {
    // The package is declared in package.json; Netlify installs it at build time.
    const mod: any = await import("@netlify/blobs");
    const store = mod.getStore({ name: "nook", consistency: "strong" });
    await store.get("__probe");
    return new BlobBackend(store);
  } catch {
    return new FileBackend(process.env.NOOK_DATA || ".data/db.json");
  }
}

const backend = () => (backendPromise ??= pickBackend());

// Memory cache in front: the server stays alive between requests, so hot reads never leave the process.
const cache = new Map<string, any>();

async function read<T>(key: string): Promise<T | null> {
  if (cache.has(key)) return cache.get(key);
  const v = await (await backend()).get(key);
  if (v) cache.set(key, v);
  return v;
}

async function write(key: string, value: any) {
  cache.set(key, value);
  await (await backend()).set(key, value);
}

export const backendName = async () => (await backend()).name;

export const getGiftByCode = async (code: string) => {
  const id = await read<string>("code:" + code);
  return id ? read<Gift>("gift:" + id) : null;
};
export const getGift = (id: string) => read<Gift>("gift:" + id);
export const putGift = async (g: Gift) => {
  await write("gift:" + g.id, g);
};
export const indexCode = (code: string, id: string) => write("code:" + code, id);
export const codeExists = async (code: string) => !!(await read("code:" + code));

export const getSite = (slug: string) => read<Site>("site:" + slug);
export const putSite = (s: Site) => write("site:" + s.slug, s);

export type Person = {
  id: string;
  name: string;
  tokenHash: string;
  wishlist: string[];
  giftee?: string;
  tid: string;
  joinedAt: number;
  revealedAt?: number;
};
export type Room = {
  id: string;
  code: string;
  name: string;
  budget: string;
  when: string;
  theme: string;
  hostPid: string;
  people: Person[];
  drawn: boolean;
  drawnAt?: number;
  msgs: { tid: string; dir: "ask" | "answer"; text: string; at: number }[];
  countdownAt?: number;
  createdAt: number;
};
export const getRoom = (id: string) => read<Room>("room:" + id);
export const putRoom = (r: Room) => write("room:" + r.id, r);
export const getRoomByCode = async (code: string) => {
  const id = await read<string>("rcode:" + code);
  return id ? getRoom(id) : null;
};
export const indexRoomCode = (code: string, id: string) => write("rcode:" + code, id);
export const roomCodeExists = async (code: string) => !!(await read("rcode:" + code));

/* ---------- Group gift: one gift, a layer from each friend ---------- */
export type Layer = {
  id: string;
  from: string;
  text: string;
  emoji: string;
  paper: string;
  tokenHash: string;
  at: number;
  reaction?: string;
};
export type Bundle = {
  id: string;
  to: string;
  occasion: string;
  invite: string; // in the link friends use to add a layer
  openKey: string; // in the link only the recipient gets
  hostId: string; // layer id of the organizer
  layers: Layer[];
  order?: string[]; // layer ids in unwrap order, fixed when it's sent
  sentAt?: number;
  unlockAt?: number;
  opened: number; // how many layers the recipient has opened
  firstSeenAt?: number;
  thanks?: string;
  createdAt: number;
};
export const getBundle = (id: string) => read<Bundle>("bundle:" + id);
export const putBundle = (b: Bundle) => write("bundle:" + b.id, b);
export const bundleIdFor = (kind: "inv" | "open", key: string) => read<string>(kind + ":" + key);
export const indexBundle = (kind: "inv" | "open", key: string, id: string) => write(kind + ":" + key, id);
