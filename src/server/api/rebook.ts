import type { APIRoute } from 'astro';
import { appointmentTypes, meetingModes } from '../../config/booking';
import { config } from '../../lib/server/env';
import { getEvent } from '../../lib/server/google';
import { json, rateLimited } from '../../lib/server/validate';

export const prerender = false;

/**
 * Details for the rebook link (/book/?r=<event id>) texted after a client replies NO,
 * so the booking form opens already filled in and they only pick a new time.
 * Only works for a website booking that has been cancelled, so a live booking's details
 * can't be read this way.
 */
export const GET: APIRoute = async ({ url, clientAddress }) => {
  if (rateLimited(`rebook:${clientAddress}`, 20)) return json({ error: 'Too many requests' }, 429);
  const id = url.searchParams.get('r') || '';
  const g = config.google();
  if (!g || !/^[a-z0-9_]{1,1024}$/i.test(id)) return json({ found: false }, 404);
  try {
    const ev = await getEvent(g, id);
    if (!ev || ev.status !== 'cancelled' || ev.extendedProperties?.private?.source !== 'website') return json({ found: false }, 404);
    const p = ev.extendedProperties?.private || {};
    const line = (k: string) => (new RegExp(`^${k}: (.+)$`, 'm').exec(ev.description || '')?.[1] || '').trim();
    const type = appointmentTypes.find((t) => t.id === p.type) ?? appointmentTypes.find((t) => (ev.summary || '').startsWith(`${t.label}:`));
    const mode = meetingModes.find((m) => m.id === p.mode) ?? meetingModes.find((m) => m.label === line('Meeting'));
    return json({ found: true, name: line('Name'), email: line('Email'), phone: line('Phone'), type: type?.id || '', mode: mode?.id || '' });
  } catch (e) {
    console.error('[rebook]', e);
    return json({ found: false }, 404);
  }
};
