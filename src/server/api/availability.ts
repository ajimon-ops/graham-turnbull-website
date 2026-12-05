import type { APIRoute } from 'astro';
import { buildDays, addDays, sydneyDate, sydneyToUtc } from '../../lib/slots';
import { availability, appointmentTypes } from '../../config/booking';
import { config } from '../../lib/server/env';
import { raiseAlarm } from '../../lib/server/alarm';
import { freeBusy } from '../../lib/server/google';
import { json } from '../../lib/server/validate';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const type = url.searchParams.get('type') ?? 'general';
  if (!appointmentTypes.some((t) => t.id === type)) return json({ error: 'Unknown appointment type' }, 400);
  const g = config.google();
  if (!g) return json({ mode: config.resend() ? 'request' : 'demo', days: buildDays({ type }) });
  try {
    const today = sydneyDate(new Date());
    const busy = await freeBusy(g, sydneyToUtc(today, '00:00'), sydneyToUtc(addDays(today, availability.horizonDays + 1), '00:00'));
    return json({ mode: 'live', days: buildDays({ type, busy }) });
  } catch (e) {
    console.error('[availability]', e);
    await raiseAlarm('Booking page cannot show times', `Google Calendar could not be read, so visitors cannot book. Error: ${String(e).slice(0, 300)}`);
    return json({ error: 'Availability is temporarily unavailable. Please call us or try again shortly.' }, 503);
  }
};
