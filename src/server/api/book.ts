import type { APIRoute } from 'astro';
import { randomUUID } from 'node:crypto';
import { appointmentTypes, meetingModes, availability, SMS_DEMO_SEND_NOW } from '../../config/booking';
import { isSlotOffered, durationFor, sydneyDate, sydneyToUtc, addDays } from '../../lib/slots';
import { config } from '../../lib/server/env';
import { freeBusy, createEvent, listEvents, deleteEvent } from '../../lib/server/google';
import { sendMail, cancelMail, layout, ics, esc } from '../../lib/server/email';
import { smsConfig, scheduleSms, toAuMobile, reminderMinutes } from '../../lib/server/sms';
import { clean, isEmail, isPhone, json, rateLimited, looksAutomated, type Errors } from '../../lib/server/validate';
import { site, fullAddress } from '../../config/site';

export const prerender = false;
const locks = new Set<string>();

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (rateLimited(`book:${clientAddress}`, 6)) return json({ error: 'Too many requests. Please call us instead.' }, 429);
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  if (looksAutomated(body)) return json({ status: 'requested' }); // silently drop bots

  const type = clean(body.type, 40);
  const mode = clean(body.mode, 20);
  const start = clean(body.start, 40);
  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 30);
  const message = clean(body.message, 1000);
  const enquiryRef = clean(body.ref, 80);
  const consent = body.consent === true;

  const errors: Errors = {};
  const t = appointmentTypes.find((x) => x.id === type);
  const m = meetingModes.find((x) => x.id === mode);
  if (!t) errors.type = 'Please choose an appointment type.';
  if (!m) errors.mode = 'Please choose how you’d like to meet.';
  if (!start || Number.isNaN(Date.parse(start))) errors.start = 'Please choose a time.';
  if (name.length < 2) errors.name = 'Please enter your name.';
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
  if (!isPhone(phone)) errors.phone = 'Please enter a valid phone number.';
  if (!consent) errors.consent = 'Please confirm you’ve read the privacy policy.';
  if (Object.keys(errors).length) return json({ errors }, 422);

  const minutes = durationFor(type);
  const end = new Date(Date.parse(start) + minutes * 60000).toISOString();
  const when = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(start));
  const bookingId = randomUUID();
  const location = mode === 'office' ? fullAddress : m!.label;
  const rows: [string, string][] = [['Appointment', t!.label], ['When', `${when} (Sydney time)`], ['Duration', `${minutes} minutes`], ['Meeting', m!.label], ['Name', name], ['Email', email], ['Phone', phone], ['Notes', message || '—']];
  const g = config.google();

  let status: 'confirmed' | 'requested' | 'demo' = 'demo';
  let eventId = '';

  if (g) {
    if (locks.has(start)) return json({ error: 'That time was just taken. Please choose another.' , code: 'slot_taken' }, 409);
    locks.add(start);
    try {
      const today = sydneyDate(new Date());
      const busy = await freeBusy(g, sydneyToUtc(today, '00:00'), sydneyToUtc(addDays(today, availability.horizonDays + 1), '00:00'));
      if (!isSlotOffered(type, start, busy)) return json({ error: 'Sorry, that time is no longer available. Please choose another.', code: 'slot_taken' }, 409);
      const created = await createEvent(g, {
        start, end, bookingId, location, type, mode,
        summary: `${t!.label}: ${name}`,
        description: `Booked via website\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nMeeting: ${m!.label}\n\nNotes:\n${message || '—'}\n\nBooking ID: ${bookingId}`,
      });
      // One consultant: if two people grabbed the same time at the same instant (on different
      // servers), keep only the first booking and undo ours so a slot is never double booked.
      const overlapping = await listEvents(g, new Date(start), new Date(end));
      const others = overlapping.filter((e) => e.id !== created.id);
      const mine = overlapping.find((e) => e.id === created.id);
      const beatUs = others.some((e) => !e.start?.dateTime || !mine?.created || !e.created || e.created < mine.created || (e.created === mine.created && e.id < created.id));
      if (beatUs) {
        await deleteEvent(g, created.id);
        return json({ error: 'Sorry, that time was just taken. Please choose another.', code: 'slot_taken' }, 409);
      }
      status = 'confirmed';
      eventId = created.id;
    } catch (e) {
      console.error('[book] google', e);
      return json({ error: 'We couldn’t confirm your booking just now. Please try again or call us.' }, 502);
    } finally { locks.delete(start); }
  } else {
    if (!isSlotOffered(type, start)) return json({ error: 'Sorry, that time is no longer available. Please choose another.', code: 'slot_taken' }, 409);
    status = config.resend() ? 'requested' : 'demo';
  }

  if (status === 'demo') return json({ status, bookingId: null });

  // They booked, so stop the 2-day "still keen?" email from their enquiry.
  if (/^[a-z0-9-]{8,64}$/i.test(enquiryRef)) { try { await cancelMail(enquiryRef); } catch (e) { console.error('[book] cancel nudge', e); } }

  // Text the client shortly before the appointment asking them to confirm they're still coming.
  // Replies come back to /api/sms-reply/ and are marked on the calendar event.
  let smsAt = '';
  const mobile = toAuMobile(phone);
  if (status === 'confirmed' && smsConfig() && mobile) {
    try {
      const at = SMS_DEMO_SEND_NOW ? new Date() : new Date(Date.parse(start) - reminderMinutes() * 60000);
      const sameDay = sydneyDate(at) === sydneyDate(new Date(start));
      const time = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit' }).format(new Date(start));
      const day = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(start));
      const first = name.split(/\s+/)[0];
      const place = mode === 'office' ? ' at our Norwest office' : mode === 'phone' ? ' by phone' : ' by video call';
      const body = `Hi ${first}, it's GT Financial Services. Your ${t!.label.toLowerCase()} with Graham is ${sameDay ? `at ${time} today` : `on ${day} at ${time}`}${place}. Are you still coming? Reply YES to confirm or NO if you can't make it.`;
      if (await scheduleSms({ to: mobile, body, at, ref: eventId })) smsAt = at.toISOString();
    } catch (e) { console.error('[book] sms', e); }
  }
  if (smsAt) rows.push(['SMS check-in', SMS_DEMO_SEND_NOW ? 'Sent now (demo mode), asking them to reply YES or NO' : `Sent ${reminderMinutes()} min before, asking them to reply YES or NO`]);

  const r = config.resend();
  // Calendar connected but email not set up yet: the booking is still confirmed in the calendar
  if (!r) return json({ status, bookingId, emailed: false, sms: !!smsAt });
  const icsFile = status === 'confirmed' ? ics({ uid: `${bookingId}@gtfinancialservices.com.au`, start, end, summary: `${t!.label} with Graham Turnbull`, description: `${m!.label}. Questions? Call ${site.contact.phone}.`, location }) : undefined;
  // Email failures must never undo a booking that's already in the calendar
  try {
  await sendMail({
    to: r.notify, replyTo: email,
    subject: `${status === 'confirmed' ? 'New booking' : 'Booking request'}: ${t!.label} — ${name}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: layout(status === 'confirmed' ? 'New booking from the website' : 'New booking request (please confirm)', rows, status === 'confirmed' ? 'This appointment has been added to your calendar.' : 'Calendar integration is not active. Please contact the client to confirm this time.'),
  });
  } catch (e) { console.error('[book] alert email', e); }
  let emailed = false;
  try {
  emailed = await sendMail({
    to: email, replyTo: r.notify, ics: icsFile,
    subject: status === 'confirmed' ? `Your consultation with Graham Turnbull: ${when}` : 'We’ve received your consultation request',
    text: status === 'confirmed' ? `Hi ${name},\n\nYour ${t!.label.toLowerCase()} is confirmed for ${when} (Sydney time).\n\nNeed to change it? Call ${site.contact.phone} or reply to this email.` : `Hi ${name},\n\nThanks for your request for ${when} (Sydney time). Graham's office will be in touch to confirm. This time is not yet confirmed.\n\nQuestions? Call ${site.contact.phone}.`,
    html: layout(
      status === 'confirmed' ? 'Your consultation is confirmed' : 'We’ve received your request',
      rows.slice(0, 4),
      status === 'confirmed' ? `Hi ${esc(name)}, we look forward to speaking with you. A calendar invitation is attached.` : `Hi ${esc(name)}, thanks for your request. Graham’s office will be in touch to confirm your time. <strong>Your appointment is not yet confirmed.</strong>`,
      `Need to change your appointment? Call ${site.contact.phone} or reply to this email. ${site.name} · ${fullAddress}`,
    ),
  });
  } catch (e) { console.error('[book] client email', e); }
  return json({ status, bookingId, emailed, sms: !!smsAt });
};
