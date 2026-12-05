export {};
/** Privacy and unsubscribe requests. Run: npx vite-node scripts/test-request.ts */
Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'Test <a@b.co>', NOTIFY_EMAIL: 'owner@example.com' });
const mails: any[] = []; const cancels: string[] = [];
globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.endsWith('/cancel')) { cancels.push(url.split('/emails/')[1].split('/')[0]); return new Response('{}'); }
  mails.push(JSON.parse(String(init!.body))); return new Response('{"id":"x"}');
}) as typeof fetch;
let failed = 0;
const check = (n: string, ok: boolean, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${d}`); if (!ok) failed++; };
const api = await import('../src/server/api/request.ts');
let ip = 0;
const post = async (b: any) => { const r = await api.POST({ request: new Request('http://x/api/request', { method: 'POST', body: JSON.stringify({ startedAt: '0', ...b }) }), clientAddress: `1.1.1.${++ip}` } as any); return { status: r.status, json: await r.json() }; };
let r = await post({ kind: 'delete', name: 'Sam Lee', email: 'sam@example.com' });
check('delete request accepted', r.status === 200 && r.json.status === 'sent');
check('owner told about the request', mails.some((m) => m.to[0] === 'owner@example.com' && /^Privacy request: Delete my information/.test(m.subject)));
check('requester gets a receipt', mails.some((m) => m.to[0] === 'sam@example.com' && /received/.test(m.subject)));
r = await post({ kind: 'delete', name: 'Sam Lee' });
check('needs an email or mobile', r.status === 422);
r = await post({ kind: 'bogus', name: 'Sam', email: 'sam@example.com' });
check('unknown request type refused', r.status === 422);
mails.length = 0;
r = await post({ kind: 'unsubscribe', ref: 'abcd1234-nudge' });
check('one-click unsubscribe cancels the follow-up email', r.status === 200 && cancels.includes('abcd1234-nudge'), cancels.join());
r = await post({ kind: 'unsubscribe', phone: '0400 000 000' });
check('unsubscribe by mobile tells the owner', r.status === 200 && mails.some((m) => /Unsubscribe/.test(m.subject)));
const contact = await import('../src/server/api/contact.ts');
mails.length = 0;
await contact.POST({ request: new Request('http://gt.example/api/contact', { method: 'POST', body: JSON.stringify({ name: 'Sam Lee', email: 'sam@example.com', topic: (await import('../src/config/forms')).contactTopics[0], message: 'Hello there, a question', consent: true, startedAt: '0' }) }), clientAddress: '2.2.2.2' } as any);
check('question reply has an unsubscribe link', mails.some((m) => /Thanks for your question/.test(m.subject) && /\/unsubscribe\/\?e=/.test(m.text)));
check('follow-up email has an unsubscribe link', mails.some((m) => /Still keen/.test(m.subject) && /\/unsubscribe\//.test(m.html)));
console.log(failed ? `\n${failed} failed` : '\nAll checks passed'); process.exit(failed ? 1 : 0);
