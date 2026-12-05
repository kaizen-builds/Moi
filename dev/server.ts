// Local stand-in for `netlify dev`: runs the same request handler on plain Node.
import { createServer } from "node:http";
import { Readable } from "node:stream";
import handler from "../netlify/server/index.ts";

const PORT = Number(process.env.PORT || 8888);

createServer(async (req, res) => {
  const ac = new AbortController();
  res.on("close", () => ac.abort());
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
  const hasBody = !["GET", "HEAD"].includes(req.method || "GET");
  const request = new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers,
    body: hasBody ? (Readable.toWeb(req) as any) : undefined,
    // @ts-ignore
    duplex: "half",
    signal: ac.signal,
  });
  try {
    const ip = (req.headers["x-test-ip"] as string) || req.socket.remoteAddress || "";
    const response = await handler(request, { ip, geo: {} } as any);
    req.resume(); // drain any body the handler refused to read (e.g. an oversize upload)
    const out: Record<string, string> = {};
    response.headers.forEach((v, k) => (out[k] = v));
    res.writeHead(response.status, out);
    if (response.body) {
      const reader = response.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.write(value)) await new Promise((r) => res.once("drain", r));
      }
    }
    res.end();
  } catch (e) {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(PORT, () => console.log("Moi dev server on http://localhost:" + PORT));
