/** SMS via ClickSend's REST API (no SDK). Used for the "are you still coming?" reminder. */
import { env } from './env';
import { raiseAlarm } from './alarm';

export const smsConfig = () => {
  const username = env('CLICKSEND_USERNAME');
  const apiKey = env('CLICKSEND_API_KEY');
  // Optional dedicated number (e.g. +614xxxxxxxx). Without it ClickSend picks a random shared
  // number per text, so each text shows up as a new chat on the client's phone.
  const from = (env('CLICKSEND_FROM') || '').replace(/\s/g, '');
  return username && apiKey ? { username, apiKey, from } : null;
};

/** Minutes before the appointment that the reminder goes out. */
export const reminderMinutes = () => Math.max(5, Number(env('SMS_REMINDER_MINUTES') || 30) || 30);

/** Australian mobile in international format (+614…), or null if it doesn't look like one. */
export function toAuMobile(phone: string): string | null {
  const d = phone.replace(/\D/g, '');
  if (/^04\d{8}$/.test(d)) return `+61${d.slice(1)}`;
  if (/^614\d{8}$/.test(d)) return `+${d}`;
  if (/^4\d{8}$/.test(d)) return `+61${d}`;
  return null;
}

/** Last 9 digits, for matching a reply's sender to the booked phone number. */
export const phoneKey = (p: string) => p.replace(/\D/g, '').slice(-9);

/**
 * Queue an SMS with ClickSend. `at` in the future schedules it; ClickSend holds it and sends it then.
 * `ref` comes back with any reply, so we can match the reply to the booking.
 */
export async function scheduleSms(o: { to: string; body: string; at: Date; ref: string }): Promise<string | null> {
  const c = smsConfig();
  if (!c) return null;
  const when = Math.floor(o.at.getTime() / 1000);
  const msg: Record<string, unknown> = { source: 'website', to: o.to, body: o.body, custom_string: o.ref };
  if (c.from) msg.from = c.from;
  if (when > Math.floor(Date.now() / 1000) + 60) msg.schedule = when;
  let res: Response;
  try {
  res = await fetch('https://rest.clicksend.com/v3/sms/send', {
    method: 'POST',
    headers: { authorization: `Basic ${Buffer.from(`${c.username}:${c.apiKey}`).toString('base64')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ messages: [msg] }),
  });
  } catch (e) {
    await raiseAlarm('A text did not send', `To ${o.to}. Could not reach ClickSend: ${String(e)}. Message: ${o.body.slice(0, 160)}`);
    return null;
  }
  const j: any = await res.json().catch(() => ({}));
  const m = j?.data?.messages?.[0];
  if (!res.ok || !m || m.status !== 'SUCCESS') {
    console.error('[sms] send failed', res.status, j?.response_code, m?.status);
    await raiseAlarm('A text did not send', `To ${o.to}. ClickSend said ${res.status} ${j?.response_code ?? ''} ${m?.status ?? ''}. Message: ${o.body.slice(0, 160)}`);
    return null;
  }
  return String(m.message_id);
}
