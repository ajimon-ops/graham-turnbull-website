/** Server-only environment access. Never import this file from client code. */
export function env(name: string): string | undefined {
  const v = (typeof process !== 'undefined' ? process.env[name] : undefined) ?? (import.meta.env as Record<string, string | undefined>)[name];
  return v && v.trim() !== '' ? v : undefined;
}

export const config = {
  google: () => {
    const email = env('GOOGLE_SERVICE_ACCOUNT_EMAIL');
    const key = env('GOOGLE_PRIVATE_KEY')?.replace(/\\n/g, '\n');
    const calendarId = env('GOOGLE_CALENDAR_ID');
    return email && key && calendarId ? { email, key, calendarId } : null;
  },
  resend: () => {
    const apiKey = env('RESEND_API_KEY');
    const from = env('EMAIL_FROM');
    const notify = env('NOTIFY_EMAIL');
    return apiKey && from && notify ? { apiKey, from, notify } : null;
  },
};
