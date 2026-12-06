import type { APIRoute } from 'astro';
import { config, env } from '../../lib/server/env';
import { timingSafeEqual } from 'node:crypto';
import { raiseAlarm } from '../../lib/server/alarm';
import { getEvent, patchEvent, deleteEvent } from '../../lib/server/google';
import { sendMail, layout } from '../../lib/server/email';
import { phoneKey, scheduleSms, smsConfig, toAuMobile } from '../../lib/server/sms';

export const prerender = false;

/**
 * ClickSend forwards replies to the "are you still coming?" text here (Inbound rule → URL).
 * The reply carries the calendar event id we attached when sending. We only act when the
 * event exists, came from the website, and the reply is from the phone number on the booking.
 */
const PREFIX = /^(✅ Confirmed · |❌ Can't make it · |💬 Replied · )/u;

async function readBody(request: Request): Promise<Record<string, string>> {
  const raw = await request.text();
  try { const j = JSON.parse(raw); if (j && typeof j === 'object') return j; } catch {}
  return Object.fromEntries(new URLSearchParams(raw));
}

export const POST: APIRoute = async ({ request }) => {
  const ok = () => new Response('ok', { status: 200 });
  // Only ClickSend knows the secret (it's in the inbound rule URL as ?key=...), so nobody else can fake a reply.
  const secret = env('SMS_WEBHOOK_SECRET');
  if (secret && !sameSecret(new URL(request.url).searchParams.get('key') || '', secret)) return new Response('Forbidden', { status: 403 });
  const g = config.google();
  if (!g) return ok();
  let b: Record<string, string>;
  try { b = await readBody(request); } catch { return ok(); }
  const id = String(b.custom_string || '').trim();
  const from = String(b.from || '');
  const text = String(b.body || b.message || '').trim().slice(0, 300);
  if (!id || !from || !text || !/^[a-z0-9_]+$/i.test(id)) return ok();

  // Reply to the rebook text (sent after a NO). The booking is already gone, so just tell the owner.
  if (id.endsWith('_rb')) { await rebookReply(g, id.slice(0, -3), from, text); return ok(); }

  try {
    const ev = await getEvent(g, id);
    if (!ev || ev.status === 'cancelled' || ev.extendedProperties?.private?.source !== 'website') return ok();
    const booked = /Phone: (.+)/.exec(ev.description || '')?.[1] || '';
    if (!booked || phoneKey(booked) !== phoneKey(from)) return ok();

    const word = text.toUpperCase().replace(/[^A-Z' ]/g, '').trim();
    const yes = /^(Y|YES|YEP|YEAH|YA|CONFIRM|CONFIRMED|OK|OKAY|SURE)\b/.test(word);
    const no = /^(N|NO|NOPE|NAH|CANCEL|CANT|CAN'T|CANNOT)\b/.test(word);
    const tag = yes ? "✅ Confirmed · " : no ? "❌ Can't make it · " : '💬 Replied · ';
    const title = (ev.summary || '').replace(PREFIX, '');
    const stamp = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date());
    // NO = they can't come, so the booking is removed and the time is free to book again.
    if (no) await deleteEvent(g, id);

    // NO: text them straight back with a link to pick a new time.
    let rebookSent = false;
    if (no && smsConfig()) {
      const first = (/Name: (.+)/.exec(ev.description || '')?.[1] || '').trim().split(/\s+/)[0];
      const to = toAuMobile(booked) || from;
      const link = `${new URL(request.url).origin}/book/?r=${id}`; // opens the form with their details filled in
      try {
        rebookSent = !!(await scheduleSms({ to, at: new Date(), ref: `${id}_rb`, body: `No worries${first ? `, ${first}` : ''}. Pick a time later that suits you here: ${link} Not interested anymore? Just reply NO THANKS. - GT Financial Services` }));
      } catch (e) { console.error('[sms-reply] rebook text', e); }
    }
    else await patchEvent(g, id, { summary: tag + title, description: `${ev.description || ''}\n\nSMS reply (${stamp}): ${text}` });

    const r = config.resend();
    if (r) {
      const name = /Name: (.+)/.exec(ev.description || '')?.[1] || 'Your client';
      const when = ev.start?.dateTime ? new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(ev.start.dateTime)) : '';
      const headline = yes ? `${name} confirmed they're coming` : no ? `${name} can't make it` : `${name} replied to the reminder`;
      const note = no ? `Their booking has been removed from your calendar, so the time is free to book again.${rebookSent ? ' We’ve texted them a link to pick a new time.' : ' Give them a call if you’d like to rebook them.'}` : yes ? 'No action needed.' : 'Their reply didn’t say yes or no, so you may want to check in.';
      try {
        await sendMail({ to: r.notify, subject: `Booking reply: ${headline}`, text: `${headline}.\nAppointment: ${when}\nPhone: ${booked}\nReply: ${text}\n\n${note}`, html: layout(headline, [['Appointment', when], ['Phone', booked], ['Their reply', text]], note) });
      } catch (e) { console.error('[sms-reply] email', e); }
    }
  } catch (e) { console.error('[sms-reply]', e); await raiseAlarm('A text reply could not be processed', `Reply "${text}" from ${from}. The calendar may not show it. Error: ${String(e).slice(0, 300)}`); }
  return ok();
};

async function rebookReply(g: NonNullable<ReturnType<typeof config.google>>, eventId: string, from: string, text: string) {
  try {
    const ev = await getEvent(g, eventId).catch(() => null); // usually still readable after delete
    const booked = /Phone: (.+)/.exec(ev?.description || '')?.[1] || '';
    if (booked && phoneKey(booked) !== phoneKey(from)) return;
    const name = /Name: (.+)/.exec(ev?.description || '')?.[1] || from;
    const word = text.toUpperCase().replace(/[^A-Z' ]/g, '').trim();
    const out = /^(NO|NAH|NOPE|NOT INTERESTED|STOP|UNSUBSCRIBE)\b/.test(word);
    const headline = out ? `${name} isn't interested anymore` : `${name} replied to the rebook text`;
    const note = out ? 'They asked not to be contacted. No more automatic texts will go to them.' : 'Have a look at their reply and give them a call if needed.';
    const r = config.resend();
    if (r) await sendMail({ to: r.notify, subject: `Booking reply: ${headline}`, text: `${headline}.\nPhone: ${booked || from}\nReply: ${text}\n\n${note}`, html: layout(headline, [['Phone', booked || from], ['Their reply', text]], note) });
  } catch (e) { console.error('[sms-reply] rebook', e); }
}

function sameSecret(given: string, secret: string) {
  const a = Buffer.from(given), b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
