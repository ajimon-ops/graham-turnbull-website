/** Failure alarm test (fakes Resend and ClickSend). Run: npx vite-node scripts/test-alarm.ts */
export {};
Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'Test <a@example.com>', NOTIFY_EMAIL: 'owner@example.com', CLICKSEND_USERNAME: 'u', CLICKSEND_API_KEY: 'k' });
delete process.env.ALARM_EMAIL;
const calls: { url: string; body: any }[] = [];
globalThis.fetch = (async (u: string, init?: RequestInit) => {
  const body = JSON.parse(String(init!.body));
  calls.push({ url: String(u), body });
  if (String(u).includes('clicksend')) return new Response(JSON.stringify({ response_code: 'INSUFFICIENT_CREDIT', data: { messages: [{ status: 'INSUFFICIENT_CREDIT' }] } }), { status: 200 });
  if (String(body.subject).startsWith('🚨')) return new Response(JSON.stringify({ id: 'alarm' }), { status: 200 });
  return new Response('{"message":"domain not verified"}', { status: 403 });
}) as any;
const { sendMail } = await import('../src/lib/server/email.ts');
const { scheduleSms } = await import('../src/lib/server/sms.ts');
let fails = 0;
const check = (ok: boolean, label: string, extra: unknown = '') => { console.log(ok ? 'PASS ' : 'FAIL ', label, ok ? '' : extra); if (!ok) fails++; };

const sent = await sendMail({ to: 'client@example.com', subject: 'Your consultation', text: 'x', html: 'x' });
const a1 = calls.find((c) => String(c.body.subject).startsWith('🚨'));
check(sent === false, 'failed email still reports failure');
check(!!a1 && a1.body.to[0] === 'aaryan.ajimon@gmail.com', 'alarm emailed to aaryan.ajimon@gmail.com', a1?.body.to);
check(!!a1 && /URGENT/.test(a1.body.subject) && /HIGH PRIORITY/.test(a1.body.subject), 'alarm subject is urgent, high priority', a1?.body.subject);
check(a1?.body.headers?.['X-Priority']?.startsWith('1') && a1?.body.headers?.Importance === 'high', 'alarm has high-priority headers', a1?.body.headers);
check(/Your consultation/.test(a1?.body.text) && /client@example.com/.test(a1?.body.text), 'alarm says which email failed');

const before = calls.filter((c) => String(c.body.subject).startsWith('🚨')).length;
await sendMail({ to: 'other@example.com', subject: 'Second', text: 'x', html: 'x' });
check(calls.filter((c) => String(c.body.subject).startsWith('🚨')).length === before, 'repeat failure within 10 min does not spam');

const id = await scheduleSms({ to: '+61400000000', body: 'Hi Sam, still coming?', at: new Date(), ref: 'ev1' });
const a2 = calls.filter((c) => String(c.body.subject).startsWith('🚨')).at(-1);
check(id === null && /text did not send/.test(a2?.body.subject) && /INSUFFICIENT_CREDIT/.test(a2?.body.text), 'failed text raises its own alarm', a2?.body.subject);

console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed');
process.exit(fails ? 1 : 0);
