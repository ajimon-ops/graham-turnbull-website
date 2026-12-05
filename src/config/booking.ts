/**
 * BOOKING CONFIGURATION — Graham edits this file to manage availability.
 * All times are Sydney local time (Australia/Sydney).
 *
 * When BOOKING_PROVIDER=google, busy times from Graham's Google Calendar are
 * subtracted from these hours, and every booking is re-checked against the
 * calendar immediately before it is created, preventing double bookings.
 */

export const TIMEZONE = 'Australia/Sydney';

/**
 * DEMO SWITCH: when true, the "are you still coming?" text is sent the moment someone books,
 * instead of 30 minutes before. Set back to false before real clients use the site.
 */
// DEMO SWITCH: true = check-in SMS sends at booking and the enquiry follow-up email after 3 min. Set false before real clients.
export const SMS_DEMO_SEND_NOW = true;

export const appointmentTypes = [
  { id: 'first-home', label: 'First Home Buyer Consultation', minutes: 45, blurb: 'Deposit, borrowing power, schemes and the steps to your first home.' },
  { id: 'investment', label: 'Investment Property Consultation', minutes: 45, blurb: 'Structure, equity and strategy for your next investment.' },
  { id: 'refinance', label: 'Refinancing Discussion', minutes: 30, blurb: 'A review of your current loan and whether a change makes sense.' },
  { id: 'general', label: 'General Mortgage Enquiry', minutes: 30, blurb: 'Anything else: construction, self-employed, commercial and more.' },
  { id: 'mentorship', label: 'GT Mentorship Interview', minutes: 30, blurb: 'Apply for GT Mentorship: a chat about your finances and property goals.' },
] as const;

export type AppointmentTypeId = (typeof appointmentTypes)[number]['id'];

/**
 * Short "what to have ready" list shown after booking, per appointment type.
 * phone: true means it's fine to show it on your phone or forward it by email.
 * General preparation guidance only; Graham can edit these freely.
 */
export const prepChecklists: Record<AppointmentTypeId, { item: string; phone?: boolean }[]> = {
  'first-home': [
    { item: 'Photo ID (driver licence or passport)' },
    { item: 'Your last 2 payslips', phone: true },
    { item: '3 months of savings statements showing your deposit', phone: true },
    { item: 'A rough list of debts: cards, car loan, HECS/HELP', phone: true },
  ],
  investment: [
    { item: 'Your last 2 payslips, or latest tax return', phone: true },
    { item: 'Loan statements for any property you already own', phone: true },
    { item: 'Rental income: a lease or recent rental statement for each', phone: true },
    { item: 'Your goal: how many properties, and over what time' },
  ],
  refinance: [
    { item: 'Latest statement for your current home loan', phone: true },
    { item: 'Your last 2 payslips', phone: true },
    { item: 'A rough value for your property (an online estimate is fine)', phone: true },
    { item: 'What you want: lower repayments, cash out, or a fixed rate' },
  ],
  general: [
    { item: 'Your last 2 payslips, or 2 years of tax returns if self-employed', phone: true },
    { item: 'Statements for any loans or cards you have', phone: true },
    { item: 'A few notes on what you want to do' },
  ],
  mentorship: [
    { item: 'A rough idea of your income, savings and debts', phone: true },
    { item: 'Your goal: first home or investment, and roughly when' },
    { item: 'Any questions you want Graham to answer' },
  ],
};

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
