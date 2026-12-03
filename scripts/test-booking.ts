/**
 * Booking safety test (no real Google account needed).
 * Fakes Google Calendar in memory, then checks with one consultant:
 *   1. a booked time disappears from availability,
 *   2. the same time can't be booked twice (one after the other),
 *   3. two people booking the same time at the same instant on different
 *      servers end up with exactly one booking.
 * Run: npx vite-node scripts/test-booking.ts
 */
import { generateKeyPairSync } from 'node:crypto';
import { buildDays } from '../src/lib/slots';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
Object.assign(process.env, {
  GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.iam.gserviceaccount.com',
  GOOGLE_PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  GOOGLE_CALENDAR_ID: 'test-calendar',
  RESEND_API_KEY: '', EMAIL_FROM: '', NOTIFY_EMAIL: '',
});

type Ev = { id: string; start: string; end: string; created: string };
let events: Ev[] = [];
let n = 0;
let insertGate: Promise<void> | null = null;
const overlaps = (e: Ev, a: number, b: number) => Date.parse(e.start) < b && Date.parse(e.end) > a;

globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
  const url = String(input);
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  if (url.includes('oauth2.googleapis.com/token')) return ok({ access_token: 't', expires_in: 3600 });
  if (url.includes('/freeBusy')) return ok({ calendars: { 'test-calendar': { busy: events.map((e) => ({ start: e.start, end: e.end })) } } });
  if (url.includes('/events') && init?.method === 'POST') {
    const b = JSON.parse(String(init.body));
    if (insertGate) await insertGate; // let both servers pass the free/busy check first
    const ev = { id: `ev${++n}`, start: b.start.dateTime, end: b.end.dateTime, created: '2026-12-04T00:00:00.000Z' }; // identical created time: worst case
    events.push(ev);
    return ok({ id: ev.id, htmlLink: '' });
  }
  if (url.includes('/events/') && init?.method === 'DELETE') {
    const id = decodeURIComponent(url.split('/events/')[1]);
    events = events.filter((e) => e.id !== id);
    return new Response(null, { status: 204 });
  }
  if (url.includes('/events?')) {
    const q = new URL(url).searchParams;
    const a = Date.parse(q.get('timeMin')!), b = Date.parse(q.get('timeMax')!);
    return ok({ items: events.filter((e) => overlaps(e, a, b)).map((e) => ({ id: e.id, created: e.created, start: { dateTime: e.start }, end: { dateTime: e.end } })) });
  }
  throw new Error('unexpected fetch ' + url);
}) as typeof fetch;

const body = (start: string, who: string) => JSON.stringify({ type: 'general', mode: 'phone', start, name: who, email: `${who}@example.com`, phone: '0400 000 000', message: '', consent: true, startedAt: String(Date.now() - 60000) });
const call = (mod: any, start: string, who: string, ip: string) =>
  mod.POST({ request: new Request('http://x/api/book', { method: 'POST', body: body(start, who) }), clientAddress: ip }).then(async (r: Response) => ({ status: r.status, json: await r.json() }));

let failed = 0;
const check = (name: string, cond: boolean, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!cond) failed++; };

const serverA = await import('../src/server/api/book.ts?a');
const serverB = await import('../src/server/api/book.ts?b');
const avail = await import('../src/server/api/availability.ts');
const slots = buildDays({ type: 'general' }).flatMap((d) => d.slots);
const s1 = slots[0].start, s2 = slots[4].start;

// 1 + 2: sequential
const first = await call(serverA, s1, 'alice', '1.1.1.1');
check('first booking is confirmed', first.status === 200 && first.json.status === 'confirmed', JSON.stringify(first.json));
const again = await call(serverB, s1, 'bob', '2.2.2.2');
check('same time again is refused', again.status === 409, JSON.stringify(again.json));
const av = await avail.GET({ request: new Request('http://x/api/availability?type=general'), url: new URL('http://x/api/availability?type=general'), clientAddress: '3.3.3.3' } as any);
const avj = await av.json();
const offered = avj.days.flatMap((d: any) => d.slots.map((s: any) => s.start));
check('booked time no longer offered', avj.mode === 'live' && !offered.includes(s1), `mode=${avj.mode}`);

// 3: simultaneous on two servers
let release!: () => void;
insertGate = new Promise((r) => (release = r));
const pa = call(serverA, s2, 'carol', '4.4.4.4');
const pb = call(serverB, s2, 'dave', '5.5.5.5');
setTimeout(() => release(), 50);
const [ra, rb] = await Promise.all([pa, pb]);
insertGate = null;
const confirmed = [ra, rb].filter((r) => r.status === 200).length;
const atS2 = events.filter((e) => e.start === s2).length;
check('simultaneous: exactly one confirmed', confirmed === 1, `${ra.status}/${rb.status}`);
check('simultaneous: exactly one event in calendar', atS2 === 1, `events=${atS2}`);
check('simultaneous: both servers really raced (both inserted, one undid)', n === 3, `inserts=${n}`);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
