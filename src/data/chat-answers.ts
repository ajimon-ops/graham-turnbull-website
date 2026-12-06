/**
 * Pre-written chatbot answers (no AI, no running cost). Every answer is built from the site's own
 * verified data files, so the chat never says anything the site doesn't.
 * `k` = words or phrases that trigger the answer. Longer phrases count for more.
 * To add an answer: add an entry to `core` with a few trigger words and the answer text.
 * Links must be site paths like [Book a free chat](/book/).
 */
import { site, fullAddress } from '../config/site';
import { appointmentTypes, meetingModes } from '../config/booking';
import { services } from './services';
import { homeFaqs, checklist, processSteps } from './content';
import { mentorship } from './mentorship';

/** `w` lowers an answer's weight (e.g. greetings only win when nothing else matches). */
export interface ChatAnswer { k: string[]; a: string; w?: number }

const BOOK = '[Book a free chat](/book/)';
const CALL = `[${site.contact.phone}](${site.contact.phoneHref})`;
const faq = (q: string) => homeFaqs.find((f) => f.q === q)!.a;
const svc = (slug: string) => services.find((s) => s.slug === slug)!;
const svcFaq = (slug: string, q: string) => svc(slug).faqs.find((f) => f.q === q)!.a;

const core: ChatAnswer[] = [
  { k: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'gday', 'g day'],
    w: 0.5, a: `Hi! Ask me about home loans, refinancing, first homes, fees, documents or booking a time with Graham.` },
  { k: ['thanks', 'thank you', 'cheers', 'bye', 'goodbye', 'great', 'perfect'],
    w: 0.5, a: `You're welcome! If anything else comes up, ${BOOK} or call ${CALL}.` },
  { k: ['support', 'help', 'concern', 'concerns', 'concerned', 'worried', 'question', 'questions', 'issue', 'problem', 'speak to someone', 'talk to someone', 'speak to a person', 'talk to a person', 'human', 'urgent'],
    w: 0.6, a: `Happy to help. For questions or concerns, Graham's office can talk it through with you directly. Call ${CALL} (${site.contact.hours}), send your question below, or book a free chat.\n\n[Ask a question](/contact/ask/)\n${BOOK}` },
  { k: ['get started', 'start', 'begin', 'first step', 'next step', 'how does it work', 'process', 'what happens'],
    a: `It starts with a free, no-obligation chat with Graham:\n\n${processSteps.slice(0, 4).map((p) => `- **${p.title}:** ${p.body}`).join('\n')}\n\n${BOOK}` },
  { k: ['cancel', 'reschedule', 'change my booking', 'change booking', 'move my appointment', 'cant make it', 'cancel my appointment', 'cancel my booking'],
    a: `No problem. Call ${CALL} or reply to your confirmation email and we'll sort out a new time.` },
  { k: ['book', 'booking', 'appointment', 'consultation', 'meeting', 'meet graham', 'speak to graham', 'talk to graham', 'see graham', 'free chat', 'schedule'],
    a: `You can pick a time online. The first consultation is free:\n\n${appointmentTypes.map((t) => `- [${t.label}](/book/?type=${t.id}) (${t.minutes} min)`).join('\n')}` },
  { k: ['cost', 'fee', 'fees', 'charge', 'price', 'pay you', 'paid', 'commission', 'free', 'how much do you'],
    a: `${faq('How much does it cost to work with Graham?')} The first consultation is free.\n\n${BOOK}` },
  { k: ['phone number', 'call you', 'call graham', 'call the office', 'phone', 'email', 'contact', 'reach', 'get in touch'],
    a: `Call ${CALL} or email ${site.contact.email}. Hours: ${site.contact.hours}.\n\n[Contact details](/contact/)` },
  { k: ['where', 'address', 'office', 'location', 'located', 'norwest', 'parking', 'directions'],
    a: `Our office is at ${fullAddress}. You can also meet by phone or video call.\n\n[Map and contact details](/contact/)` },
  { k: ['hours', 'open', 'opening', 'close', 'closing', 'closing time', 'what time', 'weekend', 'saturday', 'sunday', 'after hours'],
    a: `We're open ${site.contact.hours}. You can book a time online any time.\n\n${BOOK}` },
  { k: ['video', 'video call', 'zoom', 'online meeting', 'remote', 'phone meeting', 'meet outside', 'interstate', 'in person'],
    a: `${faq('Can we meet outside Norwest?')}\n\nOptions: ${meetingModes.map((m) => m.label).join(', ')}.\n\n${BOOK}` },
  { k: ['what does a broker do', 'mortgage broker', 'broker', 'why use a broker', 'why broker'],
    a: `${faq('What does a mortgage broker actually do?')}\n\n[About Graham](/about/)` },
  { k: ['lender', 'lenders', 'bank', 'banks', 'which banks', 'every lender', 'panel'],
    a: `${faq('Do you have access to every lender?')}\n\n[Services and lenders](/services/)` },
  { k: ['credit score', 'credit check', 'credit file', 'credit history', 'enquiry'],
    a: `${faq('Will speaking with you affect my credit score?')}` },
  { k: ['documents', 'paperwork', 'what do i need', 'bring', 'payslips', 'checklist', 'prepare', 'id'],
    a: `Nothing is needed for a first chat. Later, lenders commonly ask for:\n\n${checklist.map((c) => `- **${c.group}:** ${c.items.slice(0, 3).join(', ')}`).join('\n')}\n\n[Full loan checklist](/tools/loan-checklist/)` },
  { k: ['how much can i borrow', 'borrow', 'borrowing power', 'borrowing capacity', 'afford', 'max loan'],
    a: `${svcFaq('home-loans', 'How much can I borrow?')}\n\n[Repayment calculator](/tools/repayment-calculator/)` },
  { k: ['repayment', 'repayments', 'calculator', 'monthly payment', 'calculate'],
    a: `Try the free repayment calculator to explore numbers. Graham can then give you a realistic picture.\n\n[Repayment calculator](/tools/repayment-calculator/)` },
  { k: ['rate', 'rates', 'interest', 'interest rate', 'cheapest', 'best rate', 'lowest rate'],
    a: `Rates depend on the lender and your situation, so I can't quote one here. Graham compares options from his lender panel on a free chat.\n\n${BOOK}` },
  { k: ['fixed', 'variable', 'fix or variable', 'split loan'],
    a: `${svcFaq('home-loans', 'Should I fix or go variable?')}\n\n${BOOK}` },
  { k: ['deposit', 'how much deposit', '20%', 'lmi', 'mortgage insurance'],
    a: `${svcFaq('first-home-buyers', 'How much deposit do I need?')}\n\n[First home buyers](/services/first-home-buyers/)` },
  { k: ['pre approval', 'preapproval', 'pre-approval', 'conditional approval'],
    a: `${svcFaq('first-home-buyers', 'What is pre-approval?')}\n\n[Book: First Home Buyer Consultation](/book/?type=first-home)` },
  { k: ['hecs', 'help debt', 'student loan'],
    a: `${svcFaq('first-home-buyers', 'Can I buy with a HECS-HELP debt?')}` },
  { k: ['equity', 'use my equity', 'equity release'],
    a: `${svcFaq('investment-loans', 'Can I use equity in my home to buy an investment property?')}\n\n[Refinancing and equity](/services/refinancing/)` },
  { k: ['tax', 'accountant', 'negative gearing', 'trust structure'],
    a: `${svcFaq('investment-loans', 'Do you give tax advice?')}` },
  { k: ['bad credit', 'default', 'defaults', 'credit issues', 'poor credit', 'bankrupt'],
    a: `Each lender has its own policies, so Graham would need to look at your situation. A first chat doesn't involve a credit check.\n\n${BOOK}` },
  { k: ['advice', 'should i buy', 'which loan should', 'recommend', 'approved', 'will i get approved'],
    a: `I can only give general information, not personal advice. Graham can look at your situation on a free chat.\n\n${BOOK}` },
  { k: ['mentorship', 'mentor', 'mentoring', 'coaching', 'education portal', 'gt mentorship'],
    a: `GT Mentorship gives first home buyers and investors monthly 1-to-1 sessions with Graham, ongoing support, lesson plans and a personal strategy. The $${mentorship.fee} commitment fee is fully refunded once your property settles.\n\n[GT Mentorship](/mentorship/)` },
  { k: ['about graham', 'who is graham', 'experience', 'graham', 'qualified', 'licence', 'license', 'licensed', 'vow'],
    a: `${site.owner} is a ${site.role} based in Norwest. Credit licensee: ${site.compliance.licensee}, Australian Credit Licence ${site.compliance.licenseeAcl}.\n\n[About Graham](/about/)` },
  { k: ['reviews', 'review', 'testimonials', 'what do clients say', 'feedback'],
    a: `You can read what clients say on our reviews page.\n\n[Client reviews](/reviews/)` },
  { k: ['which service', 'not sure', 'what loan suits', 'quiz', 'find my path', 'confused'],
    a: `Not sure where to start? The short quiz points you to the service that fits.\n\n[Find your path](/tools/find-your-path/)` },
  { k: ['services', 'what do you do', 'what loans', 'types of loans'],
    a: `Graham helps with:\n\n${services.map((s) => `- [${s.title}](/services/${s.slug}/)`).join('\n')}` },
  { k: ['complaint', 'complain', 'unhappy', 'dispute'],
    a: `We're sorry to hear that. Here's how to raise a complaint.\n\n[Complaints](/complaints/)` },
  { k: ['privacy', 'my data', 'delete my information', 'personal information'],
    a: `You can ask for a copy of your information, or ask us to correct or delete it.\n\n[Privacy request](/data-request/)` },
  { k: ['unsubscribe', 'stop emails', 'stop texts', 'stop messages'],
    a: `You can unsubscribe here.\n\n[Unsubscribe](/unsubscribe/)` },
  { k: ['credit guide'],
    a: `[Credit Guide](/credit-guide/)` },
  { k: ['are you a bot', 'are you human', 'real person', 'who are you', 'robot', 'ai'],
    a: `I'm the website's automatic assistant with set answers. For a real person, call ${CALL} (${site.contact.hours}).` },
  { k: ['tfn', 'tax file number', 'password', 'card number', 'account number', 'bank details'],
    a: `Please don't share sensitive details like tax file numbers, passwords or account numbers here.` },
];

// One answer per service, triggered by its name.
const serviceWords: Record<string, string[]> = {
  'home-loans': ['home loan', 'home loans', 'mortgage', 'buy a house', 'buying a home', 'owner occupier'],
  'first-home-buyers': ['first home', 'first home buyer', 'first time buyer', 'first property', 'first house', 'first apartment', 'grant', 'scheme', 'fhog'],
  'investment-loans': ['investment', 'investment loan', 'investor', 'investing', 'rental property', 'invest'],
  'refinancing': ['refinance', 'refinancing', 'refi', 'switch loan', 'better deal', 'current loan'],
  'property-portfolios': ['portfolio', 'multiple properties', 'several properties'],
  'construction-loans': ['construction', 'build', 'building', 'knock down', 'builder', 'land'],
  'smsf-loans': ['smsf', 'super', 'superannuation', 'self managed super'],
  'low-doc-loans': ['self employed', 'self-employed', 'low doc', 'abn', 'sole trader', 'business owner', 'contractor'],
  'commercial-equipment': ['commercial', 'equipment', 'business loan', 'business finance', 'warehouse', 'shop'],
  'car-loans': ['car', 'car loan', 'vehicle', 'novated', 'dealer finance'],
};
const bookType: Record<string, string> = { 'first-home-buyers': 'first-home', 'investment-loans': 'investment', 'property-portfolios': 'investment', 'refinancing': 'refinance' };
const serviceAnswers: ChatAnswer[] = services.map((s) => ({
  k: serviceWords[s.slug] ?? [s.title.toLowerCase()],
  a: `**${s.title}:** ${s.short}\n\n[${s.title}](/services/${s.slug}/)\n[Book a free chat](/book/?type=${bookType[s.slug] ?? 'general'})`,
}));

// Every FAQ on the site, matched on its own question words.
const STOP = new Set('a an the i my me we you your our is are do does can will would should what how much many which who when where why to of for in on with and or it be use using get have has there this that about any'.split(' '));
const words = (q: string) => q.toLowerCase().replace(/[^a-z0-9% ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const faqAnswers: ChatAnswer[] = [...homeFaqs, ...services.flatMap((s) => s.faqs)].map((f) => ({ k: [f.q.toLowerCase().replace(/[?’']/g, ''), ...words(f.q)], a: f.a, w: 0.4 }));

export const chatAnswers: ChatAnswer[] = [...core, ...serviceAnswers, ...faqAnswers];

export const chatFallback = `I don't have a set answer for that one, but Graham's office can help. Call ${CALL}, send your question to the office, or book a free chat.\n\n${BOOK}\n[Ask a question](/contact/ask/)`;
