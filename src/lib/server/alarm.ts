/**
 * Failure alarm. When an email, text or calendar call fails, this sends a high-priority
 * email so someone finds out straight away instead of the failure going unnoticed.
 * Recipient: ALARM_EMAIL env var, else the address AJ asked for (5 Dec 2026).
 */
import { env } from './env';

const DEFAULT_TO = 'aaryan.ajimon@gmail.com';
const recent = new Map<string, number>();
const QUIET_MS = 10 * 60 * 1000; // same problem: at most one alarm per 10 minutes per server

const escHtml = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

export async function raiseAlarm(what: string, detail: string): Promise<void> {
  try {
    const apiKey = env('RESEND_API_KEY');
    const from = env('EMAIL_FROM');
    const to = env('ALARM_EMAIL') ?? DEFAULT_TO;
    console.error(`[ALARM] ${what}: ${detail}`);
    if (!apiKey || !from) return;
    const last = recent.get(what) ?? 0;
    if (Date.now() - last < QUIET_MS) return;
    recent.set(what, Date.now());
    const when = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', dateStyle: 'full', timeStyle: 'short' }).format(new Date());
    const text = `URGENT: something on the GT Financial website just failed.\n\nWhat failed: ${what}\nWhen: ${when} (Sydney time)\nDetails: ${detail}\n\nWhat to do: check the booking calendar and your alert inbox, and contact the client directly if needed. If this keeps happening, check the Resend, ClickSend and Google settings in Vercel.`;
    const html = `<div style="font-family:-apple-system,Segoe UI,sans-serif;max-width:560px;margin:0 auto;border:3px solid #c0392b;border-radius:10px;overflow:hidden">
<div style="background:#c0392b;color:#fff;padding:16px 20px;font-size:18px;font-weight:700">🚨 URGENT: website failure</div>
<div style="padding:20px;color:#16191c;font-size:15px;line-height:1.5">
<p style="margin:0 0 12px"><strong>What failed:</strong> ${escHtml(what)}</p>
<p style="margin:0 0 12px"><strong>When:</strong> ${escHtml(when)} (Sydney time)</p>
<p style="margin:0 0 12px"><strong>Details:</strong> ${escHtml(detail)}</p>
<p style="margin:16px 0 0;padding:12px;background:#fdf0ee;border-radius:6px">Check the booking calendar and your alert inbox, and contact the client directly if needed. If this keeps happening, check the Resend, ClickSend and Google settings in Vercel.</p>
</div></div>`;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from, to: [to],
        subject: `🚨 URGENT – HIGH PRIORITY: GT Financial website failure: ${what}`,
        text, html,
        headers: { 'X-Priority': '1 (Highest)', 'X-MSMail-Priority': 'High', Importance: 'high', Priority: 'urgent' },
      }),
    });
  } catch (e) {
    console.error('[ALARM] could not send alarm email', e);
  }
}
