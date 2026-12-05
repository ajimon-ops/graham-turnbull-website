/** Transactional email via Resend's HTTP API (no SDK). */
import { config } from './env';
import { raiseAlarm } from './alarm';

export interface Mail { to: string; subject: string; text: string; html: string; replyTo?: string; ics?: string; scheduledAt?: Date }

export async function sendMail(m: Mail): Promise<boolean> {
  return (await sendMailId(m)) !== null;
}

/** Sends (or schedules, with scheduledAt) an email and returns Resend's id, or null if it failed. */
export async function sendMailId(m: Mail): Promise<string | null> {
  const c = config.resend();
  if (!c) return null;
  let res: Response;
  try {
  res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${c.apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: c.from, to: [m.to], subject: m.subject, text: m.text, html: m.html,
      reply_to: m.replyTo,
      scheduled_at: m.scheduledAt?.toISOString(),
      attachments: m.ics ? [{ filename: 'consultation.ics', content: Buffer.from(m.ics).toString('base64') }] : undefined,
    }),
  });
  } catch (e) {
    await raiseAlarm('An email did not send', `Subject "${m.subject}" to ${m.to}. Could not reach Resend: ${String(e)}`);
    return null;
  }
  if (!res.ok) {
    const why = await res.text().catch(() => '');
    console.error('[email] send failed', res.status, why);
    await raiseAlarm('An email did not send', `Subject "${m.subject}" to ${m.to}. Resend said ${res.status}: ${why.slice(0, 300)}`);
    return null;
  }
  const j = await res.json().catch(() => ({}));
  return typeof j?.id === 'string' ? j.id : '';
}

/** Cancels a scheduled email. Quietly does nothing if it was already sent or cancelled. */
export async function cancelMail(id: string): Promise<void> {
  const c = config.resend();
  if (!c || !id) return;
  const res = await fetch(`https://api.resend.com/emails/${encodeURIComponent(id)}/cancel`, { method: 'POST', headers: { authorization: `Bearer ${c.apiKey}` } });
  if (!res.ok) console.warn('[email] cancel skipped', res.status);
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

export function layout(title: string, rows: [string, string][], intro: string, footer = '') {
  const body = rows.map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;color:#77706a;font-size:13px;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;font-size:15px;color:#16191c">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  return `<!doctype html><html><body style="margin:0;background:#f3eee5;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:40px 24px"><p style="font-family:Georgia,serif;font-style:italic;font-size:22px;margin:0 0 24px;color:#16191c">Graham Turnbull Financial Services</p><div style="background:#fff;padding:32px"><h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 12px;color:#16191c">${esc(title)}</h1><p style="font-size:15px;line-height:1.6;color:#343a3f;margin:0 0 20px">${intro}</p><table role="presentation" style="border-collapse:collapse;width:100%">${body}</table></div><p style="font-size:12px;line-height:1.6;color:#77706a;margin-top:24px">${footer}</p></div></body></html>`;
}

export function ics(o: { uid: string; start: string; end: string; summary: string; description: string; location: string }) {
  const f = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escI = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GT Financial Services//Booking//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${o.uid}`, `DTSTAMP:${f(new Date().toISOString())}`, `DTSTART:${f(o.start)}`, `DTEND:${f(o.end)}`, `SUMMARY:${escI(o.summary)}`, `DESCRIPTION:${escI(o.description)}`, `LOCATION:${escI(o.location)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
