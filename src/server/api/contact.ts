import type { APIRoute } from 'astro';
import { config } from '../../lib/server/env';
import { sendMail, layout, esc } from '../../lib/server/email';
import { clean, isEmail, isPhone, json, rateLimited, looksAutomated, type Errors } from '../../lib/server/validate';
import { site } from '../../config/site';
import { contactTopics } from '../../config/forms';

export const prerender = false;
const topics = contactTopics;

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
  await sendMail({ to: email, replyTo: site.contact.email, subject: 'Thanks for getting in touch', text: `Hi ${name},\n\nThanks for your message. Graham's office will be in touch soon.\n\n${site.name}\n${site.contact.phone}`, html: layout('Thanks for getting in touch', [], `Hi ${esc(name)}, thanks for your message. Graham’s office will be in touch soon.`, `${site.name} · ${site.contact.phone}`) });
  return json({ status: 'sent' });
};
