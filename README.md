# Moi: Secret Santa that nobody can peek at

Start a group, share one code, and everyone joins with just a name. Each person adds a few gift ideas.
One tap draws the names, and nobody can see who got whom, not even the organizer. Everyone holds to
unwrap a 3D box with their match inside, and can ask their giftee questions without giving themselves away.

Built on **Netlify Server** for Netlify Unwrapped 2026 (Week 1: gifting or games).

## How it uses Netlify Server
One long-running server holds every open connection in memory. When someone joins, the organizer's lobby
updates live. When the organizer draws, every phone flips to the unwrap step in the same moment. The server
does the draw itself (one single cycle, so nobody draws themselves) and only ever sends each person their own
match, after they unwrap it. It also handles anonymous two-way questions between a Santa and their giftee, a "reveal together" countdown that reaches every phone at the same moment so every box opens at once,
stops a group at 30 people even when 45 join at once, and rate-limits abuse.

## Run it locally (no Netlify account needed)
    npm run dev:local     # http://localhost:8888, data in .data/db.json
    npm test              # 4 phones: join, draw, unwrap, ask, answer (needs Playwright)
    npm run attack        # 30 abuse checks against a running server

## Deploy
Needs Node 24 (set in netlify.toml). From this folder:

    npx -y netlify-cli deploy --prod

After the first deploy, open `/api/health`. It should say `"store":"blobs"`. If it says `"file"`, group data
will not survive a restart.

## Notes
- Pages are server-rendered with a per-request CSP nonce. All names and wishlists are escaped, and links are blocked.
- Keys are stored as SHA-256 hashes and compared in constant time.
- `netlify/server/lib/` also still holds the earlier Gift Drop code (one code, many openings). It is not linked from the app.
- `test/legacy/` holds the test suites for that earlier version.
