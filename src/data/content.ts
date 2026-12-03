export const processSteps = [
  { n: '01', title: 'Initial consultation', body: 'A relaxed conversation, in person in Norwest, by phone or video. We get to know you and what you are working towards.' },
  { n: '02', title: 'Understanding your goals', body: 'We look beyond the purchase in front of you: your income, plans, timeline and what matters most to you.' },
  { n: '03', title: 'Exploring suitable options', body: 'Graham compares suitable loans from his lender panel and explains the trade-offs clearly, including fees and features.' },
  { n: '04', title: 'Application preparation', body: 'We gather the documents, prepare the application carefully and lodge it with your chosen lender.' },
  { n: '05', title: 'Lender assessment', body: 'The lender assesses the application and property. We stay in contact with them and keep you informed throughout.' },
  { n: '06', title: 'Settlement and ongoing support', body: 'We guide you through to settlement, then check in over time so your loan keeps pace with your life.' },
];

export const audiences = [
  // Audience groups VERIFIED from the "Who We Help" section of the live site; copy refined.
  { title: 'First home buyers', body: 'A clear, step-by-step path to your first set of keys, with every detail of your loan explained.', href: '/services/first-home-buyers/', image: 'keys' as const },
  { title: 'Refinancers', body: 'A considered review of your current loan, its costs and whether a change makes sense.', href: '/services/refinancing/', image: 'refinance' as const },
  { title: 'First-time investors', body: 'Guidance on structure and strategy so your first investment is set up well from day one.', href: '/services/investment-loans/', image: 'investment' as const },
  { title: 'Seasoned investors', body: 'Finance strategy across multiple properties and lenders for investors building long-term wealth.', href: '/services/property-portfolios/', image: 'portfolio' as const },
];

export const homeFaqs = [
  { q: 'What does a mortgage broker actually do?', a: 'A broker helps you understand your borrowing options, compares loans from a panel of lenders, and manages the application process with the lender on your behalf. Graham also stays in touch after settlement so your loan can be reviewed as your circumstances change.' },
  { q: 'How much does it cost to work with Graham?', a: 'Mortgage brokers are generally paid commission by the lender when a loan settles. Before you proceed, you will receive a Credit Guide and Credit Quote setting out any fees and commissions that apply to you.' },
  { q: 'Do you have access to every lender?', a: 'No broker has access to every lender. Graham works with a panel of lenders through his credit licensee, Vow Financial, and will explain which options from that panel may suit you.' },
  { q: 'What should I bring to my first consultation?', a: 'Nothing is required for an initial conversation. If you would like to come prepared, our loan preparation checklist outlines the documents lenders commonly ask for later in the process.' },
  { q: 'Can we meet outside Norwest?', a: 'Yes. Consultations are available in person at our Norwest office, by phone or by video call, so you can meet in whichever way suits you.' },
  { q: 'Will speaking with you affect my credit score?', a: 'An initial conversation does not involve a credit check. A credit enquiry is generally only made when an application is submitted to a lender, and we will discuss this with you first.' },
];

export const checklist = [
  {
    group: 'Identification',
    items: ['Driver licence or passport', 'Medicare card', 'Proof of current residential address'],
  },
  {
    group: 'Income (employed)',
    items: ['Two most recent payslips', 'Most recent PAYG payment summary or income statement', 'Employment contract or letter if you are new in your role'],
  },
  {
    group: 'Income (self-employed)',
    items: ['Two most recent years of personal and business tax returns', 'Notices of assessment', 'Recent BAS statements', 'Your accountant’s details'],
  },
  {
    group: 'Savings and assets',
    items: ['Recent statements for savings and transaction accounts', 'Evidence of genuine savings, if required by the lender', 'Superannuation and share statements', 'Details of other properties you own'],
  },
  {
    group: 'Liabilities',
    items: ['Statements for existing home loans', 'Credit card statements and limits', 'Personal, car or HECS-HELP loan details', 'Buy now, pay later accounts'],
  },
  {
    group: 'The property',
    items: ['Contract of sale (once you have one)', 'Building contract and plans, for construction', 'Rental appraisal or lease, for investment properties'],
  },
];
