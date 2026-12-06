/** Canned chatbot answers. Run: npx vite-node scripts/test-chat-answers.ts */
import { chatAnswers, chatFallback } from '../src/data/chat-answers';
import { bestAnswer } from '../src/lib/chat-match';
let fails = 0;
const cases: [string, RegExp][] = [
  ['How do I get started?', /free, no-obligation/],
  ['Do you help first home buyers?', /First Home Buyers/],
  ['How do brokers get paid?', /commission/],
  ['What documents will I need?', /loan-checklist/],
  ['hi', /^Hi!/],
  ['hi what are your fees', /commission/],
  ['how much can i borrow', /realistic picture/],
  ['whats your phone number', /1300 686 877/],
  ['where is your office', /Columbia/],
  ['are you open on saturday', /Monday to Friday/],
  ['what interest rate can i get', /can't quote/],
  ['tell me about mentorship', /\$500/],
  ['mentorshp', /\$500/],
  ['i want to refinance my loan', /Refinancing/],
  ['im self employed', /Low Doc/],
  ['how much deposit do i need', /Lenders Mortgage Insurance/],
  ['can i buy with hecs', /many buyers do/],
  ['should i fix or go variable', /certainty/],
  ['will this affect my credit score', /credit check/],
  ['can we do a video call', /video call/],
  ['i need to cancel my appointment', /new time/],
  ['are you a real person', /automatic assistant/],
  ['how much can I borrow for a build', /expected value on completion/],
  ['can I book a time', /Book|book/],
  ['what is this I need support pls I hv concerns and question', /Happy to help/],
  ['i have a question', /Happy to help/],
  ['can i talk to someone', /Happy to help/],
  ['I have a question about refinancing', /Refinancing/],
  ['help me with my first home', /First Home Buyers/],
  ['when is closing time', /Monday to Friday/],
  ['what is the meaning of life', /don't have a set answer/],
  ['who won the footy', /don't have a set answer/],
];
for (const [q, re] of cases) { const a = bestAnswer(q, chatAnswers, chatFallback); const ok = re.test(a); if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', q, ok ? '' : '→ ' + a.slice(0, 90)); }
const links = chatAnswers.flatMap((x) => [...x.a.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]));
const bad = links.filter((l) => !/^\/[\w\-./?=]*$/.test(l) && !/^tel:/.test(l));
if (bad.length) { fails++; console.log('FAIL bad links', bad); } else console.log('PASS all', links.length, 'links are site paths');
console.log(fails ? `\n${fails} failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
