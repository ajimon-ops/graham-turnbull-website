/** Shared server-side validation and abuse protection. */
const hits = new Map<string, number[]>();

/** Simple per-instance rate limit: max `limit` requests per `windowMs` per key. */
export function rateLimited(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > limit;
}

export const clean = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;
export const isPhone = (v: string) => { const d = v.replace(/[^\d]/g, ''); return d.length >= 8 && d.length <= 15 && /^[\d\s()+-]+$/.test(v); };

export type Errors = Record<string, string>;

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

/** Rejects obvious bots: filled honeypot, or a form submitted faster than a human could. */
export function looksAutomated(body: Record<string, unknown>): boolean {
  if (clean(body.company)) return true;
  const started = Number(body.startedAt);
  return Number.isFinite(started) && Date.now() - started < 2500;
}
