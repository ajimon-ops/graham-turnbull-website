/**
 * Minimal Google Calendar client using a service account (no SDK dependency).
 * Setup: create a service account, share Graham's calendar with its email
 * ("Make changes to events"), and set GOOGLE_* env vars. See README.
 */
import { createSign } from 'node:crypto';
import type { Busy } from '../slots';

type Creds = { email: string; key: string; calendarId: string };
let cached: { token: string; exp: number } | null = null;

const b64url = (s: string | Buffer) => Buffer.from(s).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

async function token(c: Creds): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({ iss: c.email, scope: 'https://www.googleapis.com/auth/calendar', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const jwt = `${header}.${claim}.${b64url(signer.sign(c.key))}`;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!res.ok) throw new Error(`Google auth failed (${res.status})`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: now + j.expires_in };
  return j.access_token;
}

export async function freeBusy(c: Creds, timeMin: Date, timeMax: Date): Promise<Busy[]> {
  const res = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
    method: 'POST',
    headers: { authorization: `Bearer ${await token(c)}`, 'content-type': 'application/json' },
    body: JSON.stringify({ timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), timeZone: 'Australia/Sydney', items: [{ id: c.calendarId }] }),
  });
  if (!res.ok) throw new Error(`Google free/busy failed (${res.status})`);
  const j = (await res.json()) as { calendars: Record<string, { busy?: Busy[]; errors?: unknown[] }> };
  const cal = j.calendars[c.calendarId];
  if (!cal || cal.errors?.length) throw new Error('Calendar not accessible to service account');
  return cal.busy ?? [];
}

export async function createEvent(c: Creds, ev: { start: string; end: string; summary: string; description: string; location?: string; bookingId: string; type?: string; mode?: string }) {
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.calendarId)}/events`, {
    method: 'POST',
    headers: { authorization: `Bearer ${await token(c)}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      summary: ev.summary,
      description: ev.description,
      location: ev.location,
      start: { dateTime: ev.start, timeZone: 'Australia/Sydney' },
      end: { dateTime: ev.end, timeZone: 'Australia/Sydney' },
      extendedProperties: { private: { bookingId: ev.bookingId, source: 'website', ...(ev.type ? { type: ev.type } : {}), ...(ev.mode ? { mode: ev.mode } : {}) } },
      reminders: { useDefault: true },
    }),
  });
  if (!res.ok) throw new Error(`Google event insert failed (${res.status})`);
  return (await res.json()) as { id: string; htmlLink: string };
}

type CalEvent = { id: string; status?: string; transparency?: string; created?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string } };

/** Events that overlap a time window (expanded, so recurring events count). */
export async function listEvents(c: Creds, timeMin: Date, timeMax: Date): Promise<CalEvent[]> {
  const q = new URLSearchParams({ timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), singleEvents: 'true', maxResults: '50' });
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.calendarId)}/events?${q}`, {
    headers: { authorization: `Bearer ${await token(c)}` },
  });
  if (!res.ok) throw new Error(`Google events list failed (${res.status})`);
  const j = (await res.json()) as { items?: CalEvent[] };
  return (j.items ?? []).filter((e) => e.status !== 'cancelled' && e.transparency !== 'transparent');
}

export async function deleteEvent(c: Creds, id: string) {
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.calendarId)}/events/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { authorization: `Bearer ${await token(c)}` },
  });
  if (!res.ok && res.status !== 410) throw new Error(`Google event delete failed (${res.status})`);
}

export type FullEvent = { id: string; summary?: string; description?: string; status?: string; start?: { dateTime?: string }; extendedProperties?: { private?: Record<string, string> } };

/** One event by id, or null if it no longer exists. */
export async function getEvent(c: Creds, id: string): Promise<FullEvent | null> {
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.calendarId)}/events/${encodeURIComponent(id)}`, {
    headers: { authorization: `Bearer ${await token(c)}` },
  });
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`Google event get failed (${res.status})`);
  return (await res.json()) as FullEvent;
}

/** Update an event's title and/or description. */
export async function patchEvent(c: Creds, id: string, patch: { summary?: string; description?: string }) {
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.calendarId)}/events/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { authorization: `Bearer ${await token(c)}`, 'content-type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`Google event patch failed (${res.status})`);
}
