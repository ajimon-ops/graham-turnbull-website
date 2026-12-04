/** Contact form auto-reply test (fakes Resend). Run: npx vite-node scripts/test-contact.ts */
Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'Test <a@example.com>', NOTIFY_EMAIL: 'owner@example.com' });
const mails: any[] = [];
globalThis.fetch = (async (_u: string, init?: RequestInit) => { mails.push(JSON.parse(String(init!.body))); return new Response('{"id":"e"}', { status: 200 }); }) as any;
const { POST } = await import('../src/server/api/contact.ts');
const res = await POST({ clientAddress: '1.1.1.1', request: new Request('https://gt.example.app/api/contact/', { method: 'POST', body: JSON.stringify({ name: 'Sam Lee', email: 'sam@example.com', topic: 'Refinancing', message: 'Can I refinance with a small deposit?', consent: true }) }) } as any);
const reply = mails.find((m) => m.to[0] === 'sam@example.com');
const ok = res.status === 200 && mails.length === 2 && reply?.subject === 'Thanks for your question, Sam' && reply.text.includes('https://gt.example.app/book/') && reply.html.includes('https://gt.example.app/book/');
console.log(ok ? 'PASS  instant reply sent with booking link' : 'FAIL', reply?.subject, '\n' + reply?.text);
process.exit(ok ? 0 : 1);
