// Sliding-window rate limits kept in memory. One instance on the Free plan, so this is enough;
// with more instances each would count on its own.
const hits = new Map<string, number[]>();

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  return true;
}

// Peek without counting (used to block after repeated failures).
export function blocked(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  hits.set(key, arr);
  return arr.length >= limit;
}

export function record(key: string) {
  const arr = hits.get(key) || [];
  arr.push(Date.now());
  hits.set(key, arr);
}

setInterval(() => {
  const cutoff = Date.now() - 3_600_000;
  for (const [k, v] of hits) {
    const f = v.filter((t) => t > cutoff);
    if (f.length) hits.set(k, f);
    else hits.delete(k);
  }
}, 300_000).unref?.();
