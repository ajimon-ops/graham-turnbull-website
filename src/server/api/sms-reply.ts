import type { APIRoute } from 'astro';
import { config } from '../../lib/server/env';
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
  const g = config.google();
  if (!g) return ok();
  let b: Record<string, string>;
  try { b = await readBody(request); } catch { return ok(); }
  const id = String(b.custom_string || '').trim();
  const from = String(b.from || '');
  const text = String(b.body || b.message || '').trim().slice(0, 300);
  if (!id || !from || !text || !/^[a-z0-9_]+$/i.test(id)) return ok();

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
      const link = `${new URL(request.url).origin}/book/`;
      try {
        rebookSent = !!(await scheduleSms({ to, at: new Date(), ref: `${id}-rebook`, body: `No worries${first ? `, ${first}` : ''}. Pick a new time that suits you here: ${link} - GT Financial Services` }));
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
  } catch (e) { console.error('[sms-reply]', e); }
  return ok();
};
