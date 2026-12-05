// Live channels over Server-Sent Events. The server keeps every open connection in memory,
// which is exactly what a long-running Netlify Server can do and a function can't.
type Sender = (chunk: string) => void;
const channels = new Map<string, Set<Sender>>();
const enc = new TextEncoder();

export function publish(channel: string, event: string, data: unknown) {
  const set = channels.get(channel);
  if (!set) return;
  const msg = "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
  for (const send of set) {
    try {
      send(msg);
    } catch {
      set.delete(send);
    }
  }
}

export function listeners(channel: string): number {
  return channels.get(channel)?.size || 0;
}

export function subscribe(channel: string, req: Request, initial?: { event: string; data: unknown }, hooks: { open?: () => void; close?: () => void } = {}): Response {
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send: Sender = (chunk) => controller.enqueue(enc.encode(chunk));
      let set = channels.get(channel);
      if (!set) channels.set(channel, (set = new Set()));
      set.add(send);
      send("retry: 3000\n: connected\n\n");
      let closed = false;
      if (initial) send("event: " + initial.event + "\ndata: " + JSON.stringify(initial.data) + "\n\n");
      const beat = setInterval(() => {
        try {
          send(": beat\n\n");
        } catch {
          cleanup();
        }
      }, 20_000);
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(beat);
        set!.delete(send);
        if (set!.size === 0) channels.delete(channel);
        try {
          controller.close();
        } catch {}
        try {
          hooks.close?.();
        } catch {}
      };
      req.signal.addEventListener("abort", cleanup);
      try {
        hooks.open?.();
      } catch {}
    },
    cancel() {
      cleanup();
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
      "x-content-type-options": "nosniff",
    },
  });
}
