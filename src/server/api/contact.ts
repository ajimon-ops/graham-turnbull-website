import type { APIRoute } from 'astro';
import { config } from '../../lib/server/env';
import { sendMail, sendMailId, layout, esc } from '../../lib/server/email';
import { clean, isEmail, isPhone, json, rateLimited, looksAutomated, type Errors } from '../../lib/server/validate';
import { site } from '../../config/site';
import { contactTopics } from '../../config/forms';
import { SMS_DEMO_SEND_NOW as DEMO } from '../../config/booking';

export const prerender = false;
const topics = contactTopics;
// Demo mode: the 2-day follow-up arrives after 3 minutes so it can be tested.
const NUDGE_HOURS = DEMO ? 0.05 : 48;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`contact:${clientAddress}`, 5)) return json({ error: 'Too many requests. Please call us instead.' }, 429);
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  if (looksAutomated(body)) return json({ status: 'sent' });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 30);
  const topic = clean(body.topic, 60);
  const preferred = clean(body.preferred, 20);
  const message = clean(body.message, 2000);
  const errors: Errors = {};
  if (name.length < 2) errors.name = 'Please enter your name.';
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
  if (phone && !isPhone(phone)) errors.phone = 'Please enter a valid phone number.';
  if (!topics.includes(topic)) errors.topic = 'Please choose a topic.';
  if (message.length < 10) errors.message = 'Please tell us a little more (at least 10 characters).';
  if (body.consent !== true) errors.consent = 'Please confirm you’ve read the privacy policy.';
  if (Object.keys(errors).length) return json({ errors }, 422);

  const r = config.resend();
  if (!r) return json({ status: 'demo' });
  const rows: [string, string][] = [['Name', name], ['Email', email], ['Phone', phone || '—'], ['Topic', topic], ['Preferred contact', preferred || '—'], ['Message', message]];
  const ok = await sendMail({ to: r.notify, replyTo: email, subject: `Website enquiry: ${topic} — ${name}`, text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'), html: layout('New website enquiry', rows, 'Sent from the contact form.') });
  if (!ok) return json({ error: 'Your message couldn’t be sent just now. Please email or call us.' }, 502);
  // Instant reply to questions: short, no answers made up, and a nudge to book a free chat.
  const first = name.split(/\s+/)[0];
  const origin = new URL(request.url).origin;
  // Nudge 2 days later if they haven't booked. Booking through the link (?e=id) cancels it.
  const nudgeUrl = (id: string) => `${origin}/book/${id ? `?e=${encodeURIComponent(id)}` : ''}`;
  let nudgeId = '';
  try {
    nudgeId = (await sendMailId({
      to: email, replyTo: r.notify, scheduledAt: new Date(Date.now() + NUDGE_HOURS * 3600e3),
      subject: `Still keen for that free chat, ${first}?`,
      text: `Hi ${first},\n\nJust following up on your question. A free chat with Graham is the quickest way to a clear answer for your situation. Pick a time that suits you:\n${nudgeUrl('')}\n\nOr call ${site.contact.phone} (Mon to Fri, 9am to 5pm).\n\n${site.name}\n\nUnsubscribe: ${origin}/unsubscribe/`,
      html: layout(`Still keen for that free chat, ${first}?`, [], `Just following up on your question. A <strong>free chat with Graham</strong> is the quickest way to a clear answer for your situation.<br><br><a href="${esc(nudgeUrl(''))}" style="display:inline-block;background:#16191c;color:#fff;text-decoration:none;padding:12px 22px;font-size:15px">Pick a time that suits you</a><br><br>Or call <a href="${site.contact.phoneHref}" style="color:#16191c">${site.contact.phone}</a> (Mon to Fri, 9am to 5pm).`, `${site.name} · ${site.contact.phone} · <a href="${origin}/unsubscribe/" style="color:#77706a">Unsubscribe</a>`),
    })) || '';
  } catch (e) { console.error('[contact] nudge', e); }
  const bookUrl = nudgeUrl(nudgeId);
  const unsubUrl = `${origin}/unsubscribe/${nudgeId ? `?e=${encodeURIComponent(nudgeId)}` : ''}`;
  await sendMail({
    to: email, replyTo: r.notify,
    subject: `Thanks for your question, ${first}`,
    text: `Hi ${first},\n\nThanks for your question. Graham's office will come back to you on it soon.\n\nThe quickest way to a clear answer for your situation is a free chat with Graham. Pick a time that suits you:\n${bookUrl}\n\nRather talk now? Call ${site.contact.phone} (Mon to Fri, 9am to 5pm).\n\n${site.name}\n\nDon't want a follow-up email? ${unsubUrl}`,
    html: layout(`Thanks for your question, ${first}`, [], `Graham’s office will come back to you on it soon.<br><br>The quickest way to a clear answer for your situation is a <strong>free chat with Graham</strong>.<br><br><a href="${esc(bookUrl)}" style="display:inline-block;background:#16191c;color:#fff;text-decoration:none;padding:12px 22px;font-size:15px">Pick a time that suits you</a><br><br>Rather talk now? Call <a href="${site.contact.phoneHref}" style="color:#16191c">${site.contact.phone}</a> (Mon to Fri, 9am to 5pm).`, `${site.name} · ${site.contact.phone} · <a href="${esc(unsubUrl)}" style="color:#77706a">Don’t want a follow-up? Unsubscribe</a>`),
  });
  return json({ status: 'sent' });
};
