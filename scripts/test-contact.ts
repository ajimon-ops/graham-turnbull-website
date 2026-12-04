/** Contact form auto-reply test (fakes Resend). Run: npx vite-node scripts/test-contact.ts */
Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'Test <a@example.com>', NOTIFY_EMAIL: 'owner@example.com' });
const mails: any[] = [];
let n = 0;
globalThis.fetch = (async (_u: string, init?: RequestInit) => { mails.push(JSON.parse(String(init!.body))); return new Response(JSON.stringify({ id: `id-0000000${++n}` }), { status: 200 }); }) as any;
const { POST } = await import('../src/server/api/contact.ts');
const res = await POST({ clientAddress: '1.1.1.1', request: new Request('https://gt.example.app/api/contact/', { method: 'POST', body: JSON.stringify({ name: 'Sam Lee', email: 'sam@example.com', topic: 'Refinancing', message: 'Can I refinance with a small deposit?', consent: true }) }) } as any);
const reply = mails.find((m) => m.to[0] === 'sam@example.com' && !m.scheduled_at);
const nudge = mails.find((m) => m.scheduled_at);
const hours = nudge ? (Date.parse(nudge.scheduled_at) - Date.now()) / 3600e3 : 0;
console.log(nudge && (hours > 47.9 || (hours > 0.04 && hours <= 0.05)) && /Still keen/.test(nudge.subject) ? 'PASS  2-day follow-up scheduled' : 'FAIL  follow-up', nudge?.subject, hours);
const ok = res.status === 200 && mails.length === 3 && hours > 0.04 && reply?.subject === 'Thanks for your question, Sam' && reply.text.includes('https://gt.example.app/book/?e=id-0000000') && reply.html.includes('/book/?e=id-0000000');
console.log(ok ? 'PASS  instant reply sent with booking link' : 'FAIL', reply?.subject, '\n' + reply?.text);
process.exit(ok ? 0 : 1);
