import type { Content } from "./store.ts";
import { HttpError } from "./util.ts";

export const TEMPLATES = ["drop", "poster", "letter", "reasons"] as const;
export const THEME_IDS = ["confetti", "stripes", "checks", "waves", "stars", "leaves"] as const;
export const LANGS = ["en", "fr", "es", "pt"] as const;
export const OCCASIONS = ["birthday", "thanks", "love", "congrats", "farewell", "justbecause"] as const;
export const EMOJIS = ["🎁", "🎂", "💌", "🌟", "🎉", "🌍", "🕊️", "🌻", "☕", "🎶", "🏡", "💛"];

export const LIMITS = { name: 40, title: 80, message: 700, item: 140, items: 8, dropItems: 5, capacity: 100 };

// Bidi overrides, zero-width characters and control characters can be used to disguise text.
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g;

// Gifts are text only. No links means nobody can use a gift page to send a victim somewhere else.
const LINKISH =
  /(https?:\/\/|ftp:\/\/|www\.|\bt\.me\/|\bwa\.me\/|\b[a-z0-9-]+\.(com|net|org|io|app|dev|xyz|ru|cn|top|info|biz|link|site|online|ly|gl|tk|ml|cc|ws|click|shop|live)\b)/i;

const len = (s: string) => [...s].length;

export function clean(v: unknown, max: number, label: string, opts: { required?: boolean; multiline?: boolean } = {}): string {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") throw new HttpError(400, label + " must be text.");
  let s = v.normalize("NFC").replace(INVISIBLE, "");
  s = opts.multiline ? s.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  s = s.trim();
  if (opts.required && !s) throw new HttpError(400, label + " is empty. Add a few words.");
  if (len(s) > max) throw new HttpError(400, label + " is too long. Keep it under " + max + " characters.");
  if (LINKISH.test(s)) throw new HttpError(400, "Links aren't allowed here. Take out the web address in " + label.toLowerCase() + ".");
  return s;
}

export type GiftInput = {
  to: string;
  from: string;
  template: string;
  theme: string;
  lang: string;
  occasion: string;
  content: Content;
  capacity: number;
};

export function validateGift(raw: any, opts: { requireFrom?: boolean } = {}): GiftInput {
  if (!raw || typeof raw !== "object") throw new HttpError(400, "Nothing to save.");
  const template = String(raw.template || "");
  if (!(TEMPLATES as readonly string[]).includes(template)) throw new HttpError(400, "Pick a page style.");
  const theme = String(raw.theme || "");
  if (!(THEME_IDS as readonly string[]).includes(theme)) throw new HttpError(400, "Pick a wrapping paper.");
  const lang = (LANGS as readonly string[]).includes(String(raw.lang)) ? String(raw.lang) : "en";
  const occasion = (OCCASIONS as readonly string[]).includes(String(raw.occasion)) ? String(raw.occasion) : "justbecause";
  const emoji = EMOJIS.includes(String(raw.emoji)) ? String(raw.emoji) : EMOJIS[0];

  const to = clean(raw.to, LIMITS.name, "Their name", { required: template !== "drop" });
  const from = clean(raw.from, LIMITS.name, "Your name", { required: opts.requireFrom !== false });
  const title = clean(raw.title, LIMITS.title, "The title");
  const message = clean(raw.message, LIMITS.message, "The message", { required: true, multiline: true });

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  if (rawItems.length > 40) throw new HttpError(400, "Too many lines. Use up to " + LIMITS.items + ".");
  const items = rawItems
    .map((x: unknown) => clean(x, LIMITS.item, "A line in the list"))
    .filter((x: string) => x.length > 0);
  if (template === "drop" && items.length < 1) throw new HttpError(400, "Add at least one gift to put in the box.");
  if (template === "drop" && items.length > LIMITS.dropItems) throw new HttpError(400, "Use up to " + LIMITS.dropItems + " different gifts.");
  if (items.length > LIMITS.items) throw new HttpError(400, "Too many lines. Use up to " + LIMITS.items + ".");

  let capacity = 1;
  if (raw.capacity !== undefined && raw.capacity !== null && raw.capacity !== "") {
    const n = Number(raw.capacity);
    if (!Number.isInteger(n) || n < 1 || n > LIMITS.capacity) throw new HttpError(400, "Choose how many people can open it, from 1 to " + LIMITS.capacity + ".");
    capacity = n;
  }
  return { to, from, template, theme, lang, occasion, content: { title, message, items, emoji }, capacity };
}
