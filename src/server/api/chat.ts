import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../lib/server/env';
import { rateLimited } from '../../lib/server/validate';
import { SYSTEM_PROMPT } from '../../lib/server/chat-knowledge';
import { site } from '../../config/site';

export const prerender = false;

/**
 * Website chatbot. Takes the conversation, streams back plain text.
 * Needs ANTHROPIC_API_KEY in Vercel; without it the widget shows a friendly fallback.
 */
const MAX_TURNS = 16;
const MAX_CHARS = 1200;
const FALLBACK = `Sorry, I can't answer right now. You can [book a free chat](/book/) or call ${site.contact.phone}.`;

let client: Anthropic | null = null;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const key = env('ANTHROPIC_API_KEY');
  if (!key) return new Response(JSON.stringify({ off: true }), { status: 503, headers: { 'content-type': 'application/json' } });
  if (rateLimited(`chat:${clientAddress}`, 30)) return text(`You've sent a lot of messages. Please [book a free chat](/book/) or call ${site.contact.phone}.`);

  let body: { messages?: unknown };
  try { body = await request.json(); } catch { return new Response('Bad request', { status: 400 }); }
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const messages: Anthropic.Beta.BetaMessageParam[] = raw
    .filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, MAX_CHARS) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') return new Response('Bad request', { status: 400 });

  client ??= new Anthropic({ apiKey: key });
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let sent = false;
      try {
        const s = client!.beta.messages.stream({
          model: 'claude-opus-5-5',
          max_tokens: 2000,
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          output_config: { effort: 'low' },
          system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
          messages,
        });
        for await (const ev of s) {
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
            controller.enqueue(enc.encode(ev.delta.text));
            sent = true;
          }
        }
        const final = await s.finalMessage();
        if (!sent || final.stop_reason === 'refusal') controller.enqueue(enc.encode((sent ? '\n\n' : '') + FALLBACK));
      } catch (e) {
        if (e instanceof Anthropic.RateLimitError) console.error('[chat] rate limited');
        else if (e instanceof Anthropic.APIError) console.error('[chat] api', e.status, e.message);
        else console.error('[chat]', e);
        controller.enqueue(enc.encode((sent ? '\n\n' : '') + FALLBACK));
      }
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
};

const text = (t: string) => new Response(t, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
