import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const b64url = (n: number) => randomBytes(n).toString("base64url");

export const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// No 0/O, 1/I/L, so a code read aloud or copied by hand is hard to get wrong.
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function makeCode(): string {
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return out;
}

export function normalizeCode(input: string): string | null {
  const c = String(input || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 8) return null;
  for (const ch of c) if (!CODE_ALPHABET.includes(ch)) return null;
  return c;
}

export const prettyCode = (c: string) => c.slice(0, 4) + "-" + c.slice(4);

export function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...secHeaders(),
      ...extra,
    },
  });
}

export function secHeaders(): Record<string, string> {
  return {
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "x-robots-tag": "noindex, nofollow",
  };
}

const RESERVED = new Set(["new", "open", "api", "admin", "edit", "s", "g", "www", "help", "about", "login", "static"]);

export function slugify(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18);
  const b = base && !RESERVED.has(base) ? base : "friend";
  return b;
}

export function clientIp(req: Request, context: any): string {
  return (
    context?.ip ||
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  );
}

export async function readJson(req: Request, maxBytes = 16_384): Promise<any> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > maxBytes) throw new HttpError(413, "That's too much to send at once. Shorten the text and try again.");
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "That's too much to send at once. Shorten the text and try again.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "That request couldn't be read. Reload the page and try again.");
  }
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
