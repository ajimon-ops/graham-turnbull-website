/**
 * Services published on the site.
 * Every service below is listed on Graham's current site (gtfinancialservices.com.au/financial-services/).
 * Copy has been rewritten for clarity and compliance; the original wording is kept in `sourceCopy`
 * so Graham can compare. No service promises approval, rates or savings.
 */

export type ImageKey =
  | 'hero' | 'heroDetail' | 'interiorLiving' | 'interiorKitchen' | 'keys' | 'familyHome'
  | 'streetscape' | 'investment' | 'refinance' | 'construction' | 'office' | 'portfolio'
  | 'commercial' | 'sydney' | 'textureStone' | 'doorway';

export interface Service {
  slug: string;
  title: string;
  short: string;
  headline: string;
  intro: string;
  suitableFor: string[];
  considerations: string[];
  process: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
  image: ImageKey;
  bookingType: 'first-home' | 'investment' | 'refinance' | 'general';
  group: 'Home' | 'Invest' | 'Business';
  sourceCopy: string;
}

const standardProcess = (focus: string) => [
  { title: 'A conversation first', body: `We talk through where you are now, what you're hoping to achieve and the ${focus} questions on your mind. No paperwork, no obligation.` },
  { title: 'Options, explained', body: 'Graham compares suitable options from the lenders on his panel and explains the trade-offs in plain English: structure, features, fees and ongoing costs.' },
  { title: 'Application, handled', body: 'Once you choose a direction, we prepare and lodge the application and keep in contact with the lender so you are not chasing anyone.' },
  { title: 'Settlement and beyond', body: 'We guide you through to settlement, then stay in touch so your loan keeps pace with your life.' },
];

export const services: Service[] = [
  {
    slug: 'home-loans',
    title: 'Home Loans',
    short: 'Finance for the home you want to live in, structured around the life you live.',
    headline: 'The right home loan is the one that fits your life, not just today’s rate.',
    intro: 'Buying a home is likely one of the largest financial commitments you will make. Graham helps you understand your borrowing position, compares options across his lender panel and explains how features like offset accounts, redraw and fixed or variable splits may suit your situation.',
    suitableFor: ['Owner-occupiers buying their next home', 'Upsizers and downsizers', 'Buyers who want guidance on loan structure, not just a rate'],
    considerations: ['Your deposit and any equity you already hold', 'How fixed, variable or split loans may suit your plans', 'Features such as offset accounts and redraw, and what they cost', 'Upfront and ongoing fees, not just the headline rate'],
    process: standardProcess('home loan'),
    faqs: [
      { q: 'How much can I borrow?', a: 'It depends on your income, expenses, existing debts, deposit and each lender’s own assessment. Graham can give you a realistic picture after an initial conversation, and the repayment estimator on this site can help you explore numbers in the meantime.' },
      { q: 'Should I fix or go variable?', a: 'There is no single right answer. It depends on your need for certainty, flexibility and your plans for the property. Graham will explain how each option, or a split, may work for you.' },
      { q: 'Does it cost me anything to use a broker?', a: 'Brokers are generally paid a commission by the lender. Any fees or commissions relevant to you are disclosed in the Credit Guide and Credit Quote you will receive before we proceed.' },
    ],
    image: 'interiorLiving',
    bookingType: 'general',
    group: 'Home',
    sourceCopy: 'Buying your home is possibly the biggest expense you will incur in your life. That is why you need a market-leading professional to guide you through the process.',
  },
  {
    slug: 'first-home-buyers',
    title: 'First Home Buyers',
    short: 'A calm, step-by-step path from first conversation to front door.',
    headline: 'Your first home, explained properly from the very first step.',
    intro: 'Buying your first home comes with a lot of new language and a lot of moving parts. Graham walks you through each stage, from understanding your borrowing power and deposit to government schemes you may be eligible for and what happens on settlement day, so you can make decisions with confidence.',
    suitableFor: ['First home buyers in Sydney and across NSW', 'Buyers who want to understand the process before they start searching', 'Buyers exploring government schemes and grants they may be eligible for'],
    considerations: ['Deposit, stamp duty and other upfront costs', 'Government schemes and concessions you may be eligible for', 'Pre-approval and what it does (and does not) mean', 'Lenders Mortgage Insurance and how it may apply'],
    process: [
      { title: 'Understand your position', body: 'We look at your income, savings and goals to understand what a realistic purchase range may look like.' },
      { title: 'Explore your options', body: 'Graham explains suitable loan options and any schemes you may be eligible for, in plain English.' },
      { title: 'Pre-approval', body: 'Where appropriate, we seek a conditional pre-approval so you can search with more confidence.' },
      { title: 'Found the one', body: 'When you find a property, we work with the lender towards formal approval and keep you informed at every step.' },
      { title: 'Settlement day', body: 'We help coordinate settlement and stay on hand for the questions that come after you move in.' },
    ],
    faqs: [
      { q: 'How much deposit do I need?', a: 'It varies by lender, property and your circumstances. Some buyers purchase with less than 20% deposit, which may involve Lenders Mortgage Insurance or a government scheme. Graham can explain the options that may apply to you.' },
      { q: 'What is pre-approval?', a: 'A conditional indication from a lender of how much they may lend you, subject to conditions such as a valuation of the property. It is not a guarantee of final approval.' },
      { q: 'Can I buy with a HECS-HELP debt?', a: 'Yes, many buyers do. Your repayments are considered as part of a lender’s serviceability assessment. Graham can explain how it may affect your borrowing capacity.' },
    ],
    image: 'keys',
    bookingType: 'first-home',
    group: 'Home',
    sourceCopy: 'GT Financial Services will take every possible step and measure to explain each step of purchasing your first home. We will guide you through the whole loan process. Every effort will be made to find you the right lender/bank, the right product, loan structure, interest rate, etc.',
  },
  {
    slug: 'investment-loans',
    title: 'Investment Loans',
    short: 'Structure is everything when you borrow to invest.',
    headline: 'When you borrow to invest, structure matters as much as the rate.',
    intro: 'The way an investment loan is structured can affect your cash flow, your flexibility and your ability to keep investing. Graham helps you think through loan structure and ownership considerations with your accountant, so your finance supports your longer-term plans.',
    suitableFor: ['First-time property investors', 'Owner-occupiers considering their first investment', 'Investors reviewing how their existing loans are set up'],
    considerations: ['Loan structure and how it may affect future borrowing', 'Interest-only versus principal and interest', 'Using equity from an existing property', 'Ownership structure, to discuss with your accountant or tax adviser'],
    process: standardProcess('investment'),
    faqs: [
      { q: 'Can I use equity in my home to buy an investment property?', a: 'Often, yes, depending on your property’s value, your existing loan and the lender’s assessment. Graham can explain how equity release may work in your situation.' },
      { q: 'Do you give tax advice?', a: 'No. Graham can explain how loan structures work, but tax and ownership structure questions should be discussed with your accountant or a registered tax adviser.' },
    ],
    image: 'investment',
    bookingType: 'investment',
    group: 'Invest',
    sourceCopy: 'Of all the things to consider when borrowing to invest, it is the structure that is the most important. With the wrong loan or ownership structure in place, it is possible to end up losing a lot of money by paying too much in interest and not getting all the tax deductions that may be available to you.',
  },
  {
    slug: 'refinancing',
    title: 'Refinancing & Equity Release',
    short: 'A considered review of the loan you already have.',
    headline: 'A loan that suited you five years ago may not suit you today.',
    intro: 'Lending markets change, and so do your circumstances. Graham reviews your current loan against suitable alternatives, explains any costs of switching, and helps you decide whether refinancing, restructuring or releasing equity is worth it.',
    suitableFor: ['Borrowers coming off a fixed rate', 'Homeowners who want a second opinion on their current loan', 'Owners looking to access equity for renovations or investment', 'Borrowers wanting to consolidate debts'],
    considerations: ['Discharge, break and establishment costs', 'Whether your current lender may reprice your loan', 'Features you use (and pay for) today', 'How long you plan to hold the property'],
    process: standardProcess('refinancing'),
    faqs: [
      { q: 'Will refinancing save me money?', a: 'Not always. Savings depend on rates, fees, break costs and your loan’s features. Graham will show you the full picture, including costs, before you decide.' },
      { q: 'How long does refinancing take?', a: 'It varies by lender and complexity, typically several weeks. Graham will give you a realistic expectation at the start.' },
    ],
    image: 'refinance',
    bookingType: 'refinance',
    group: 'Home',
    sourceCopy: 'The finance market has changed to a great extent in recent months. GT Financial Services recognises the changes and the latest options that have been introduced into the market.',
  },
  {
    slug: 'property-portfolios',
    title: 'Property Portfolio Finance',
    short: 'Long-term finance strategy for serious investors.',
    headline: 'Building a portfolio is a long game. Your finance should be planned that way.',
    intro: 'Growing a property portfolio means thinking several purchases ahead. Graham works with established investors on finance strategy across multiple properties and lenders, so each loan supports the next step rather than limiting it.',
    suitableFor: ['Investors with two or more properties', 'Investors planning their next several purchases', 'Investors with complex income or multiple lenders'],
    considerations: ['Spreading lending across lenders', 'Serviceability as the portfolio grows', 'Cross-collateralisation and how to avoid unintended links', 'Cash flow buffers and risk'],
    process: standardProcess('portfolio'),
    faqs: [
      { q: 'Is there a limit to how many properties I can finance?', a: 'Each lender has its own policies and serviceability rules. Strategy around which lender to use, and when, can matter. Graham can talk through your plans.' },
    ],
    image: 'portfolio',
    bookingType: 'investment',
    group: 'Invest',
    sourceCopy: 'We specialise in building large property portfolios for those of you who are seriously looking to start or continue building your property investment portfolio. We make the most difficult loan scenario look seamless. Understanding the needs and requirements of each client before we identify the right lender is what we consider one of our biggest strengths.',
  },
  {
    slug: 'construction-loans',
    title: 'Construction Loans',
    short: 'Finance that releases funds as your build progresses.',
    headline: 'Build or renovate with finance that moves at the pace of your project.',
    intro: 'A construction loan typically releases funds to your builder in stages as work progresses, so you generally pay interest only on what has been drawn. Graham helps you understand how progress payments work and stays across them with the lender throughout the build.',
    suitableFor: ['Land and build purchases', 'Knock-down rebuilds', 'Major renovations', 'House and land packages'],
    considerations: ['Your building contract and progress payment schedule', 'Valuation on completion (“as if complete”)', 'Contingency for variations and delays', 'Interest during construction'],
    process: [
      { title: 'Plan the finance', body: 'We review your land, plans and building contract to understand what finance may be suitable.' },
      { title: 'Approval', body: 'The lender assesses your application and the proposed build, including an “as if complete” valuation.' },
      { title: 'Progress payments', body: 'Funds are released to your builder in stages. We help coordinate each draw with the lender.' },
      { title: 'Completion', body: 'On completion the loan typically converts to a standard home or investment loan.' },
    ],
    faqs: [
      { q: 'How much can I borrow for a build?', a: 'It depends on the lender, your contract, the property’s expected value on completion and your ability to service the loan. Graham will explain what may apply to your project.' },
    ],
    image: 'construction',
    bookingType: 'general',
    group: 'Home',
    sourceCopy: 'If you are planning to build or renovate a property, a construction loan enables you to pay your builder in instalments as the building progresses. The lending institution may lend up to 100% of the building costs once they are happy with the future value of the property and your ability to service the new loan. We will assist you with obtaining the most suitable construction loan.',
  },
  {
    slug: 'smsf-loans',
    title: 'SMSF Loans',
    short: 'Property lending within a self-managed super fund.',
    headline: 'Property in your super fund, financed with care.',
    intro: 'Borrowing through a self-managed super fund involves specific rules and lender policies. Graham works alongside your accountant and financial adviser to arrange suitable SMSF lending through lenders on his panel.',
    suitableFor: ['SMSF trustees considering a property purchase', 'Trustees reviewing an existing SMSF loan'],
    considerations: ['SMSF lending is subject to strict superannuation rules', 'You should obtain advice from a licensed financial adviser and accountant', 'Lender policies, deposit requirements and costs differ from standard loans'],
    process: standardProcess('SMSF'),
    faqs: [
      { q: 'Can you advise whether an SMSF property purchase is right for me?', a: 'No. Whether to buy property in your SMSF is a financial advice decision for a licensed financial adviser. Graham can assist with the lending once that decision has been made.' },
    ],
    image: 'streetscape',
    bookingType: 'investment',
    group: 'Invest',
    sourceCopy: 'We make the process as seamless as possible for you. We have a panel of lenders and will pick the best one that suits your requirements under the SMSF umbrella.',
  },
  {
    slug: 'low-doc-loans',
    title: 'Self-Employed & Low Doc Loans',
    short: 'Lending options when your paperwork doesn’t tell the whole story.',
    headline: 'Self-employed? Your income deserves to be understood.',
    intro: 'Self-employed borrowers often have income that doesn’t fit a standard payslip. Where your tax returns are not yet completed, or don’t reflect your current income, some lenders offer alternative documentation options. Graham can explain what may be available and what each lender will need.',
    suitableFor: ['Business owners and sole traders', 'Contractors and freelancers', 'Borrowers whose recent income has changed'],
    considerations: ['Alternative documentation such as BAS or accountant’s declarations', 'Pricing and deposit requirements may differ', 'Lender policy varies considerably'],
    process: standardProcess('self-employed lending'),
    faqs: [
      { q: 'Are low doc loans more expensive?', a: 'They can be, depending on the lender and your circumstances. Graham will explain the costs and alternatives clearly before you decide.' },
    ],
    image: 'office',
    bookingType: 'general',
    group: 'Business',
    sourceCopy: 'Low document loans are popular with many self-employed people who either do not have tax returns completed at the time they need finance or their historical income does not give a true reflection of their current income. We help in securing low document loans',
  },
  {
    slug: 'commercial-equipment',
    title: 'Commercial & Equipment Finance',
    short: 'Finance for commercial property and business equipment.',
    headline: 'Finance for the premises and equipment your business runs on.',
    intro: 'Whether you are buying commercial premises or financing equipment, Graham can help you explore suitable options and prepare your application.',
    suitableFor: ['Business owners buying their premises', 'Commercial property investors', 'Businesses financing equipment or fit-outs'],
    considerations: ['Commercial loans are assessed differently from home loans', 'Shorter terms and different deposit requirements may apply', 'Business financials and lease terms matter'],
    process: standardProcess('commercial'),
    faqs: [
      { q: 'What do I need for a commercial loan?', a: 'Requirements vary, but often include business financials, details of the property or equipment and any lease information. We will give you a tailored list.' },
    ],
    image: 'commercial',
    bookingType: 'general',
    group: 'Business',
    sourceCopy: 'If you are in the market looking for a loan to purchase a property for commercial purposes and acquire an equipment lease, GT Financial Services will help make that possible. We help in getting all types of commercial loans with competitive rates.',
  },
  {
    slug: 'car-loans',
    title: 'Car Loans',
    short: 'Vehicle finance for a new car or lease renewal.',
    headline: 'Your next car, financed without the showroom pressure.',
    intro: 'Whether you are renewing a lease or buying a new vehicle, Graham can help you compare suitable finance options so you understand the costs before you sign.',
    suitableFor: ['Personal vehicle purchases', 'Lease renewals', 'Business vehicle finance'],
    considerations: ['Comparison rates and total cost', 'Balloon or residual payments', 'Fees and early repayment terms'],
    process: standardProcess('vehicle finance'),
    faqs: [
      { q: 'Should I take dealer finance?', a: 'It is worth comparing. Graham can help you understand how dealer finance compares with other options available to you.' },
    ],
    image: 'doorway',
    bookingType: 'general',
    group: 'Business',
    sourceCopy: 'If you are in the market looking to either renew your car lease or purchase a new car, we offer competitive rates.',
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
