/** Security checks: SMS webhook secret and one-line names. Run: npx vite-node scripts/test-security.ts */
export {};
Object.assign(process.env, { GOOGLE_SERVICE_ACCOUNT_EMAIL: 'a@b', GOOGLE_PRIVATE_KEY: 'k', GOOGLE_CALENDAR_ID: 'c', SMS_WEBHOOK_SECRET: 's3cret-value' });
let fails = 0;
const check = (ok: boolean, label: string) => { console.log(ok ? 'PASS ' : 'FAIL ', label); if (!ok) fails++; };
const calls: string[] = [];
globalThis.fetch = (async (u: string) => { calls.push(String(u)); return new Response('{}', { status: 404 }); }) as any;
const { POST } = await import('../src/server/api/sms-reply.ts');
const post = (q: string) => POST({ request: new Request(`https://x.test/api/sms-reply/${q}`, { method: 'POST', body: 'custom_string=abc123&from=%2B61400000000&body=NO' }) } as any);
check((await post('')).status === 403, 'reply without the key is refused');
check((await post('?key=wrong')).status === 403, 'reply with a wrong key is refused');
check(calls.length === 0, 'refused replies never touch the calendar');
check((await post('?key=s3cret-value')).status === 200, 'reply with the right key is accepted');
delete process.env.SMS_WEBHOOK_SECRET;
check((await post('')).status === 200, 'without the secret set, replies still work as before');
const src = (await import('node:fs')).readFileSync('src/server/api/book.ts', 'utf8');
check(/clean\(body\.name, 100\)\.replace\(\/\\s\+\/g, ' '\)/.test(src), 'booking name is forced onto one line');
console.log(fails ? `\n${fails} failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
