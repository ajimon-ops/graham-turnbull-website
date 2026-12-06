/** Picks the best pre-written chat answer for a question. Runs in the browser; no server, no cost. */
import type { ChatAnswer } from '../data/chat-answers';

const norm = (s: string) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9%]+/g, ' ').trim()} `;

function near(a: string, b: string): boolean {
  if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export function bestAnswer(question: string, answers: ChatAnswer[], fallback: string): string {
  const text = norm(question);
  const tokens = text.trim().split(' ');
  let best = 0, pick = '';
  for (const ans of answers) {
    let phrases = 0, singles = 0;
    for (const raw of ans.k) {
      const k = norm(raw).trim();
      if (!k) continue;
      if (k.includes(' ')) { if (text.includes(` ${k} `)) phrases += 2 + k.split(' ').length; continue; }
      if (tokens.some((t) => t === k || (k.length >= 4 && t.startsWith(k)) || near(t, k))) singles += 1.5;
    }
    // A weight only scales single-word hits, so an exact question still wins outright.
    const score = phrases + singles * (ans.w ?? 1);
    if (score > best) { best = score; pick = ans.a; }
  }
  return best >= 0.75 ? pick : fallback;
}
