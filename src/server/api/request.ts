import type { APIRoute } from 'astro';
import { config } from '../../lib/server/env';
import { sendMail, cancelMail, layout } from '../../lib/server/email';
import { clean, isEmail, isPhone, json, rateLimited, looksAutomated, type Errors } from '../../lib/server/validate';
import { site } from '../../config/site';

export const prerender = false;

/**
 * Privacy requests (copy, correct or delete my data) and unsubscribe requests.
 * Each one emails Graham's office so a person actions it, and sends the requester a receipt.
 * An unsubscribe link from our emails (?e=<id>) also cancels the scheduled follow-up email straight away.
 */
const KINDS: Record<string, string> = {
  copy: 'Send me a copy of my information',
  correct: 'Correct my information',
  delete: 'Delete my information',
  other: 'Something else about my privacy',
  unsubscribe: 'Unsubscribe from emails and texts',
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`request:${clientAddress}`, 5)) return json({ error: 'Too many requests. Please call us instead.' }, 429);
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  if (looksAutomated(body)) return json({ status: 'sent' });

  const kind = clean(body.kind, 20);
  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 30);
  const details = clean(body.details, 1500);
  const ref = clean(body.ref, 80);

  // One-click unsubscribe from an email link: stop the scheduled follow-up now.
  let cancelled = false;
  if (kind === 'unsubscribe' && /^[a-z0-9-]{8,64}$/i.test(ref)) {
    try { await cancelMail(ref); cancelled = true; } catch (e) { console.error('[request] cancel', e); }
  }

  const errors: Errors = {};
  if (!KINDS[kind]) errors.kind = 'Please choose what you’d like us to do.';
  if (kind !== 'unsubscribe' && name.length < 2) errors.name = 'Please enter your name.';
  if (email && !isEmail(email)) errors.email = 'Please enter a valid email address.';
  if (phone && !isPhone(phone)) errors.phone = 'Please enter a valid phone number.';
  if (!email && !phone && !cancelled) errors.email = 'Please enter the email or phone number we have for you.';
  if (Object.keys(errors).length) return json({ errors }, 422);

  const r = config.resend();
  if (!r) return json({ status: cancelled ? 'sent' : 'demo' });
  const what = KINDS[kind];
  const rows: [string, string][] = [['Request', what], ['Name', name || '—'], ['Email', email || '—'], ['Phone', phone || '—'], ['Details', details || '—'], ...(cancelled ? [['Follow-up email', 'Cancelled automatically'] as [string, string]] : [])];
  const note = kind === 'unsubscribe'
    ? 'Please stop all marketing emails and texts to this person. Booking confirmations they ask for can still be sent.'
    : 'Please respond within 30 days. Check who they are before sending or changing any information.';
  const ok = await sendMail({ to: r.notify, replyTo: email || undefined, subject: `Privacy request: ${what}${name ? ` — ${name}` : ''}`, text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${note}`, html: layout(`Privacy request: ${what}`, rows, note) });
  if (!ok && !cancelled) return json({ error: 'Your request couldn’t be sent just now. Please email or call us.' }, 502);

  if (email) {
    const first = name.split(/\s+/)[0];
    const body = kind === 'unsubscribe'
      ? 'You’ve been unsubscribed. We won’t send you any more follow-up emails or texts.'
      : `We’ve received your request (${what.toLowerCase()}). We’ll respond within 30 days, and we may contact you first to confirm it’s you.`;
    try { await sendMail({ to: email, replyTo: r.notify, subject: kind === 'unsubscribe' ? 'You’ve been unsubscribed' : 'We’ve received your privacy request', text: `Hi${first ? ` ${first}` : ''},\n\n${body}\n\nQuestions? Call ${site.contact.phone} or email ${site.contact.email}.\n\n${site.name}`, html: layout(kind === 'unsubscribe' ? 'You’ve been unsubscribed' : 'We’ve received your request', [], `Hi${first ? ` ${first}` : ''}, ${body}`, `${site.name} · ${site.contact.phone}`) }); } catch (e) { console.error('[request] receipt', e); }
  }
  return json({ status: 'sent' });
};
