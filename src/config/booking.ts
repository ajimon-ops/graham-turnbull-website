/**
 * BOOKING CONFIGURATION — Graham edits this file to manage availability.
 * All times are Sydney local time (Australia/Sydney).
 *
 * When BOOKING_PROVIDER=google, busy times from Graham's Google Calendar are
 * subtracted from these hours, and every booking is re-checked against the
 * calendar immediately before it is created, preventing double bookings.
 */

export const TIMEZONE = 'Australia/Sydney';

export const appointmentTypes = [
  { id: 'first-home', label: 'First Home Buyer Consultation', minutes: 45, blurb: 'Deposit, borrowing power, schemes and the steps to your first home.' },
  { id: 'investment', label: 'Investment Property Consultation', minutes: 45, blurb: 'Structure, equity and strategy for your next investment.' },
  { id: 'refinance', label: 'Refinancing Discussion', minutes: 30, blurb: 'A review of your current loan and whether a change makes sense.' },
  { id: 'general', label: 'General Mortgage Enquiry', minutes: 30, blurb: 'Anything else: construction, self-employed, commercial and more.' },
] as const;

export type AppointmentTypeId = (typeof appointmentTypes)[number]['id'];

export const meetingModes = [
  { id: 'office', label: 'In person, Norwest office' },
  { id: 'phone', label: 'Phone call' },
  { id: 'video', label: 'Video call' },
] as const;

export const availability = {
  /** Weekly hours. 0 = Sunday … 6 = Saturday. Times are 24h "HH:MM". */
  weekly: {
    1: [{ start: '09:00', end: '12:30' }, { start: '13:30', end: '17:00' }],
    2: [{ start: '09:00', end: '12:30' }, { start: '13:30', end: '17:00' }],
    3: [{ start: '09:00', end: '12:30' }, { start: '13:30', end: '17:00' }],
    4: [{ start: '09:00', end: '12:30' }, { start: '13:30', end: '17:00' }],
    5: [{ start: '09:00', end: '12:30' }, { start: '13:30', end: '16:00' }],
  } as Record<number, { start: string; end: string }[]>,
  /** Interval between offered start times, in minutes. */
  slotStepMinutes: 30,
  /** Gap kept clear after each appointment, in minutes. */
  bufferMinutes: 15,
  /** Earliest booking: this many hours from now. */
  minNoticeHours: 18,
  /** How far ahead people can book, in days. */
  horizonDays: 28,
  /** Dates Graham is unavailable (YYYY-MM-DD), e.g. leave and public holidays. */
  blackoutDates: [
    '2026-12-25', '2026-12-26', '2026-12-28', '2027-01-01', '2027-01-26',
  ],
};
