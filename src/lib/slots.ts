/**
 * Slot generation shared by the server (/api/availability) and the browser
 * (demo-mode fallback). Pure functions, no dependencies.
 */
import { availability, TIMEZONE, appointmentTypes, type AppointmentTypeId } from '../config/booking';

export interface Slot { start: string; end: string; label: string }
export interface Day { date: string; slots: Slot[] }
export interface Busy { start: string; end: string }

/** Offset in minutes of `tz` from UTC at the given instant. */
function tzOffset(at: Date, tz = TIMEZONE): number {
  const parts = new Intl.DateTimeFormat('en-AU', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(at);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** Convert a wall-clock time in Sydney to a UTC Date (DST-safe). */
export function sydneyToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let off = tzOffset(new Date(guess));
  let utc = guess - off * 60000;
  const off2 = tzOffset(new Date(utc));
  if (off2 !== off) utc = guess - off2 * 60000;
  return new Date(utc);
}

/** YYYY-MM-DD for an instant, in Sydney time. */
export function sydneyDate(at: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

export function sydneyWeekday(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n, 12));
  return t.toISOString().slice(0, 10);
}

export const timeLabel = (at: Date) =>
  new Intl.DateTimeFormat('en-AU', { timeZone: TIMEZONE, hour: 'numeric', minute: '2-digit', hour12: true }).format(at).replace(' ', ' ').toLowerCase();

export function durationFor(type: string): number {
  return appointmentTypes.find((t) => t.id === (type as AppointmentTypeId))?.minutes ?? 30;
}

/**
 * Build available slots for the booking horizon.
 * `busy` intervals (e.g. from Google Calendar free/busy) are excluded, including the buffer.
 */
export function buildDays(opts: { type: string; now?: Date; busy?: Busy[]; days?: number }): Day[] {
  const now = opts.now ?? new Date();
  const minutes = durationFor(opts.type);
  const buffer = availability.bufferMinutes * 60000;
  const earliest = now.getTime() + availability.minNoticeHours * 3600000;
  const busy = (opts.busy ?? []).map((b) => [new Date(b.start).getTime(), new Date(b.end).getTime()] as const);
  const out: Day[] = [];
  const today = sydneyDate(now);
  const horizon = opts.days ?? availability.horizonDays;
  for (let i = 0; i <= horizon; i++) {
    const date = addDays(today, i);
    const windows = availability.weekly[sydneyWeekday(date)];
    if (!windows || availability.blackoutDates.includes(date)) continue;
    const slots: Slot[] = [];
    for (const w of windows) {
      const wStart = sydneyToUtc(date, w.start).getTime();
      const wEnd = sydneyToUtc(date, w.end).getTime();
      for (let t = wStart; t + minutes * 60000 <= wEnd; t += availability.slotStepMinutes * 60000) {
        const s = t, e = t + minutes * 60000;
        if (s < earliest) continue;
        const clash = busy.some(([bs, be]) => s < be + buffer && e + buffer > bs);
        if (clash) continue;
        slots.push({ start: new Date(s).toISOString(), end: new Date(e).toISOString(), label: timeLabel(new Date(s)) });
      }
    }
    if (slots.length) out.push({ date, slots });
  }
  return out;
}

/** True if a requested slot is still valid under the rules (used to re-validate on submit). */
export function isSlotOffered(type: string, start: string, busy: Busy[] = [], now = new Date()): boolean {
  return buildDays({ type, now, busy }).some((d) => d.slots.some((s) => s.start === start));
}
