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

type Ev = { id: string; start: string; end: string; created: string; summary?: string; description?: string; props?: Record<string, string> };
const gone: Ev[] = []; // Google still returns deleted events by id, with status 'cancelled'
const sms: any[] = [];
const mails: any[] = [];
const cancels: string[] = [];
let events: Ev[] = [];
let n = 0;
let insertGate: Promise<void> | null = null;
const overlaps = (e: Ev, a: number, b: number) => Date.parse(e.start) < b && Date.parse(e.end) > a;

globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
  const url = String(input);
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  if (url.includes('oauth2.googleapis.com/token')) return ok({ access_token: 't', expires_in: 3600 });
  if (url.includes('rest.clicksend.com/v3/sms/send')) { const m = JSON.parse(String(init!.body)).messages[0]; sms.push(m); return ok({ response_code: 'SUCCESS', data: { messages: [{ message_id: 'm' + sms.length, status: 'SUCCESS' }] } }); }
  if (url.includes('api.resend.com') && url.endsWith('/cancel')) { cancels.push(url.split('/emails/')[1].split('/')[0]); return ok({}); }
  if (url.includes('api.resend.com')) { const m = JSON.parse(String(init!.body)); mails.push(m); return m.to[0] === 'owner@example.com' ? ok({ id: 'e' }) : new Response('{"message":"only your own address"}', { status: 403 }); }
  if (url.includes('/freeBusy')) return ok({ calendars: { 'test-calendar': { busy: events.map((e) => ({ start: e.start, end: e.end })) } } });
  if (url.includes('/events') && init?.method === 'POST') {
    const b = JSON.parse(String(init.body));
    if (insertGate) await insertGate; // let both servers pass the free/busy check first
    const ev: Ev = { id: `ev${++n}`, start: b.start.dateTime, end: b.end.dateTime, created: '2026-12-04T00:00:00.000Z', summary: b.summary, description: b.description, props: b.extendedProperties?.private }; // identical created time: worst case
    events.push(ev);
    return ok({ id: ev.id, htmlLink: '' });
  }
  if (url.includes('/events/') && init?.method === 'PATCH') {
    const id = decodeURIComponent(url.split('/events/')[1]); const e = events.find((x) => x.id === id)!; Object.assign(e, JSON.parse(String(init.body))); return ok(e);
  }
  if (url.includes('/events/') && (!init?.method || init.method === 'GET')) {
    const id = decodeURIComponent(url.split('/events/')[1]); const e = events.find((x) => x.id === id); const d = gone.find((x) => x.id === id);
    const out = e || d;
    return out ? ok({ id: out.id, summary: out.summary, description: out.description, status: e ? 'confirmed' : 'cancelled', start: { dateTime: out.start }, extendedProperties: { private: out.props ?? { source: 'website' } } }) : new Response('{}', { status: 404 });
  }
  if (url.includes('/events/') && init?.method === 'DELETE') {
    const id = decodeURIComponent(url.split('/events/')[1]);
    gone.push(...events.filter((e) => e.id === id));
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

// 4: email alert + SMS check-in
Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'Test <onboarding@resend.dev>', NOTIFY_EMAIL: 'owner@example.com', CLICKSEND_USERNAME: 'u', CLICKSEND_API_KEY: 'k', CLICKSEND_FROM: '+61 400 111 222' });
const s3 = slots[8].start;
const third = await call(serverA, s3, 'erin', '6.6.6.6');
check('booking still confirmed when the client email is refused', third.status === 200 && third.json.status === 'confirmed' && third.json.emailed === false, JSON.stringify(third.json));
check('alert email sent to the owner', mails.some((m) => m.to[0] === 'owner@example.com' && /New booking/.test(m.subject)));
const txt = sms[sms.length - 1];
check('SMS sent (demo: now) to +61 number', !!txt && txt.to === '+61400000000' && txt.schedule === undefined && /on \w+day/.test(txt.body) && third.json.sms === true, JSON.stringify(txt));
const evId = txt?.custom_string;
const reply = await import('../src/server/api/sms-reply.ts');
const post = (from: string, body: string) => reply.POST({ request: new Request('http://x/api/sms-reply/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ from, body, custom_string: evId }).toString() }) } as any);
await post('+61499999999', 'YES');
check('reply from another number is ignored', !/^✅/.test(events.find((e) => e.id === evId)!.summary!));
await post('+61400000000', 'yes see you then');
check('YES reply marks the calendar event confirmed', /^✅ Confirmed · /.test(events.find((e) => e.id === evId)!.summary!), events.find((e) => e.id === evId)!.summary);
await post('+61400000000', 'No sorry');
check('NO reply deletes the booking so the slot is free', !events.some((e) => e.id === evId));
const back = sms[sms.length - 1];
check('NO reply texts back a rebook link', back !== txt && back.to === '+61400000000' && /No worries, erin\. Pick a time later that suits you here: .*\/book\/\?r=\w+ Not interested anymore\? Just reply NO THANKS/.test(back.body), back?.body);
await reply.POST({ request: new Request('http://x/api/sms-reply/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ from: '+61400000000', body: 'No thanks', custom_string: back.custom_string }).toString() }) } as any);
check('NO THANKS to the rebook text tells the owner', back.custom_string === evId + '_rb' && mails.some((m) => /^Booking reply: .*isn't interested anymore/.test(m.subject)));
check('every text comes from the one dedicated number', sms.length >= 2 && sms.every((m) => m.from === '+61400111222'), sms.map((m) => m.from).join(','));
check('owner told the rebook link was sent', mails.some((m) => /texted them a link/.test(m.text)));
check('owner emailed about the reply', mails.some((m) => /^Booking reply: .*can't make it/.test(m.subject)));
check('YES alert subject starts with Booking reply', mails.some((m) => /^Booking reply: .*confirmed/.test(m.subject)));

// 4b: the rebook link opens the form with their details filled in, but only for a cancelled booking
const rebookApi = await import('../src/server/api/rebook.ts');
const rebookGet = (r: string) => rebookApi.GET({ url: new URL(`http://x/api/rebook/?r=${r}`), clientAddress: '9.9.9.9' } as any);
const rbRes = await rebookGet(evId); const rbJson = await rbRes.json();
check('rebook link returns their details', rbRes.status === 200 && rbJson.name === 'erin' && rbJson.email && rbJson.phone && rbJson.type === 'general' && rbJson.mode === 'phone', JSON.stringify(rbJson));
const live = events[0];
check('rebook link refuses a booking that is still live', (await rebookGet(live.id)).status === 404);
check('rebook link refuses a made-up id', (await rebookGet("nope12345")).status === 404);

// 4c: booking again from the rebook link is marked as a rebooking for the owner
const rbBody = JSON.parse(body(slots[12].start, 'erin')); rbBody.phone = '0400 000 000'; rbBody.rebookOf = evId;
mails.length = 0;
const rbBook = await serverA.POST({ request: new Request('http://x/api/book', { method: 'POST', body: JSON.stringify(rbBody) }), clientAddress: '8.8.8.8' });
const rbJ = await rbBook.json();
check('rebooking is flagged', rbBook.status === 200 && rbJ.rebooked === true, JSON.stringify(rbJ));
check('owner alert says rebooked (and still matches the Gmail filter)', mails.some((m) => /^New booking \(rebooked\):/.test(m.subject) && /has rebooked/.test(m.html)));
check('calendar title says rebooked', events.some((e) => /^🔁 Rebooked · /.test(e.summary || '')));
check('rebooking still gets its own check-in text', rbJ.sms === true);
const fake = JSON.parse(body(slots[14].start, 'zed')); fake.rebookOf = evId; fake.phone = '0411 222 333';
const fk = await (await serverA.POST({ request: new Request('http://x/api/book', { method: 'POST', body: JSON.stringify(fake) }), clientAddress: '8.8.8.9' })).json();
check('someone else using the link is not marked as a rebook', fk.rebooked === false, JSON.stringify(fk));

// 5: booking from the enquiry email link cancels the 2-day follow-up
const s4 = slots[10].start;
const withRef = JSON.parse(body(s4, 'fay')); withRef.ref = 'abc12345-nudge';
const r4 = await serverA.POST({ request: new Request('http://x/api/book', { method: 'POST', body: JSON.stringify(withRef) }), clientAddress: '7.7.7.7' });
check('booking via enquiry link cancels the follow-up email', r4.status === 200 && cancels.includes('abc12345-nudge'), cancels.join(','));

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
