# Moi: wrap one Christmas gift together

Moi is a Christmas gift the whole group wraps together, opened live on Christmas morning. One person starts a gift for someone. Friends each add a layer: a short note, a memory, an inside joke. The person it's for unwraps the layers one at a time, and everyone who wrapped one watches it happen on their own phone, with reactions flying back.

Built for **Netlify Unwrapped 2026, week 1** on **Netlify Server**.

## How it works

1. **Start a gift.** Name who it's for, pick the occasion, write the first layer. Yours is always opened last, as the heart of the gift.
2. **Friends add layers.** Share one invite link. Each friend picks a note, an emoji and their own wrapping paper. Nobody sees anyone else's note until it's opened.
3. **Send it.** Right away, or set it to open at a time (their birthday at 9am). The server won't open it a second early.
4. **Unwrap, live.** The recipient holds to tear off each layer; the 3D box re-wraps in the next friend's paper. Every friend's page shows "Ada is here", then each layer as it comes off, her emoji reactions, and finally her thank-you.

No accounts, no apps, no money.

## How it uses Netlify Server

Moi needs a server that stays up and keeps connections open, which is what Netlify Server is:

- **Live presence and moments.** Every friend's page and the recipient's page hold a Server-Sent Events connection. When the recipient opens the link, unwraps a layer, reacts or says thanks, the server pushes it to every open phone at once. The recipient also sees how many friends are watching right now.
- **The rules live on the server.** Layer order (shuffled, organizer last), the unlock time, "open in order", "no layers after it's sent", and who may send it are all enforced server-side, so the surprise can't be spoiled from the browser.
- **In-memory state with durable storage.** Live connections and rate limits sit in memory; gifts are written through to Netlify Blobs.

It's a single file entry (`netlify/server/index.ts`) with zero runtime dependencies.

## Privacy and safety

- Notes are plain text only. Links are refused, and everything is escaped on output. Pages send a strict Content-Security-Policy with a per-request nonce.
- Each friend gets a private token (only its hash is stored). The recipient link is a separate long random key that only the organizer sees.
- Rate limits per IP, blocking after repeated bad link guesses, and a 16 KB body cap.

## Run it locally

```
npm run dev:local      # http://localhost:8888
npm test               # end-to-end: 4 phones, a full live unwrap (Playwright)
npm run attack         # 25 abuse checks
```

## Deploy

Pushes to `main` deploy to Netlify automatically. Check `/api/health`: it should say `"store":"blobs"`.

The earlier Secret Santa and Gift Drop code is still in the repo but isn't linked from the site.
