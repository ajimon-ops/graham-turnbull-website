# Business verification checklist

Everything on the new website that **must be confirmed by Graham (and, where noted, by Vow Financial) before launch.**

- **Audit date:** 3 December 2026
- **Sources checked:** https://gtfinancialservices.com.au/ (home, `/financial-services/`, `/testimonals/`, `/gt-mentorship/`, `/resources/`, `/get-started/`). https://grahamturnbullfinancialservices.com.au/ **did not resolve** from any tool or browser. Confirm whether this domain is registered and where it should point.

Unverified details appear on the site as dashed **"◇ … to confirm"** markers. They're controlled by `PUBLIC_SHOW_PLACEHOLDERS`. Set it to `false` only after every item below is resolved. Business details live in **`src/config/site.ts`**.

---

## 1. Regulatory and compliance (blocking: must be resolved before launch)

| # | Item | Status | Where it's used | Action |
|---|------|--------|-----------------|--------|
| 1.1 | **Graham's Australian Credit Representative (ACR) number** | ❌ Not published anywhere found | Footer, About, Credit Guide | Supply the number. Set `compliance.creditRepNumber`. |
| 1.2 | **Confirm Graham is a Credit Representative of Vow Financial** (not an independent ACL holder) | ⚠️ Inferred from live-site footer: "Credit Licensee Vow Financial Pty Ltd ACN 138 789 161, Australian Credit Licence 390261" | Hero trust line, footer, Trust section, About | Confirm the exact relationship and wording with Vow Financial. |
| 1.3 | Vow Financial Pty Ltd, ACN 138 789 161, ACL 390261 | ✅ Copied from live site | Throughout | Re-check against ASIC's Professional Register. |
| 1.4 | **ABN** for the business | ❌ Not found | Footer | Supply the ABN and set `compliance.abn`. |
| 1.5 | **Legal entity / trading name** (e.g. "XYZ Pty Ltd trading as GT Financial Services") | ❌ Not found | Footer, Privacy | Confirm and set `compliance.businessEntity`. |
| 1.6 | **Credit Guide (PDF)** | ❌ Not linked on the live site | `/credit-guide/` | Obtain the licensee-approved Credit Guide and set `compliance.creditGuideUrl`. |
| 1.7 | **Privacy policy and credit reporting policy** | ❌ None found on the live site | `/privacy/` (placeholder structure only) | Replace with the Vow-approved policy. |
| 1.8 | **Complaints / IDR process** | ⚠️ Drafted with AFCA's public contact details | `/complaints/` | Vow compliance to confirm the IDR contacts, timeframes and wording. Re-verify AFCA details at afca.org.au. |
| 1.9 | **Website terms** | ⚠️ Drafted | `/terms/` | Licensee or lawyer review. |
| 1.10 | **General advice disclaimer, calculator disclaimer, "approval not guaranteed" wording** | ⚠️ Drafted conservatively | Footer, calculator, service pages | Vow compliance sign-off. Many licensees mandate specific wording. |
| 1.11 | **Website approval by licensee** | ❌ | Whole site | Most aggregators require marketing/website approval before go-live. Submit the preview link to Vow. |
| 1.12 | **Use of client testimonials** | ⚠️ | Home, About, `/reviews/` | Confirm the licensee's policy on testimonials. Confirm each review is still live on Google. |

## 2. Claims found on the current site (not published on the new site until confirmed)

| # | Claim on live site | Issue | New site |
|---|--------------------|-------|----------|
| 2.1 | "with over 16 years of experience in the finance and mortgage industries" | Needs confirmation | Shown as placeholder ("years in finance to confirm"). Set `pendingClaims.yearsExperience`. |
| 2.2 | "Over the past 6 years, he has helped close to 10,000 home buyers" | **Conflicts** with the mentorship page ("helping hundreds of individuals"). A client count is a material claim. | **Removed.** No client counts or animated counters are used. Only add one with documented evidence. |
| 2.3 | "fully licensed and qualified Mortgage Broker and Financial Strategist" | "Fully licensed" may misdescribe a credit representative. "Financial Strategist" may imply financial advice. | Not used. Uses "Mortgage Broker & Finance Strategist". **Confirm "Finance Strategist" is acceptable to Vow.** |
| 2.4 | Qualifications (e.g. Cert IV / Diploma of Finance & Mortgage Broking) and memberships (MFAA / FBAA) | None stated anywhere | Placeholder on About page. |
| 2.5 | "We offer competitive rates" (car loans), "best rates" (refinancers) | Comparative rate claims | Removed. |
| 2.6 | Construction: "may lend up to 100% of the building costs" | Specific lending claim | Removed. |
| 2.7 | Lenders: ANZ, AMP, Bankwest, Macquarie, Westpac, Mezy (logos on live site) | Need to be current panel lenders | Listed as text on `/services/` as "Lenders Graham works with include…". **Confirm the list is current.** No logos are used. |

## 3. Contact details (verified from the live site footer, confirm still current)

| Item | Value | Status |
|------|-------|--------|
| Phone | 1300 686 877 | ✅ Live site |
| Email | admin@gtfinancialservices.com.au | ✅ Live site |
| Address | Nexus Building, Level 5, 4 Columbia Court, Norwest NSW 2153 | ✅ Live site ("Nexus Building, L5, 4 Columbia Ct"). Confirm whether a suite number should be added. |
| Hours | Monday to Friday, 9:00 am – 5:00 pm | ✅ Live site |
| After-hours appointments | "may be available on request" (Contact page) | ⚠️ Supported by a client review mentioning after-hours work. Confirm Graham is happy to say this. |
| Meeting options | In person, phone, video | ⚠️ Confirm Graham offers video calls. |

## 4. Social media (linked from the live site footer)

| Platform | URL | Status |
|----------|-----|--------|
| LinkedIn | https://www.linkedin.com/company/gtfinancialservices | ✅ Linked on live site; confirm active |
| Facebook | https://www.facebook.com/gtfinancialservice | ✅ Linked on live site; confirm active |
| Instagram | https://www.instagram.com/gt.financialservices/ | ✅ Linked on live site; confirm active |
| YouTube | https://www.youtube.com/@gtfinancialservices | ✅ Linked on live site; confirm active |
| Google Business Profile | Live site links to a Google search, not a profile | ❌ Supply the Business Profile URL to add a "Leave a review" link and map pin. |

## 5. Testimonials

- 36 reviews copied **word for word** from `/testimonals/` on the live site, each labelled there as "Google Review". Spelling and punctuation are unchanged. Two duplicates were merged (Rugesh / Rugesh Naidu; Toegamau ×2).
- No reviews were written or edited.
- The **"topic" tag** on each review (First home / Investing / Refinancing…) was assigned by us from the review text, for filtering. Check you're comfortable with them.
- Some reviews mention team members **Anna** and **Shalom**. Confirm they're happy to be named.
- One review says Graham "is the best at providing financial advice". Graham provides credit assistance, not financial advice. **Check with Vow whether this review should be excluded.** It's currently on `/reviews/` only, not featured.
- Featured order is set in `src/data/testimonials.ts` (`featuredOrder`).

## 6. Photography and brand

| Item | Status |
|------|--------|
| **Photos of Graham** | ❌ None available. The site shows a styled "Portrait of Graham to be supplied" placeholder on Home and About. **Highest-impact item to supply:** a professional headshot plus an environmental portrait at the Norwest office. |
| Team photos | ❌ None. The site doesn't show a team. |
| Stock photography | ✅ 16 images, Unsplash License (free for commercial use). No people's faces. Credits are in `src/assets/photos/credits.json` and on `/terms/`. |
| Logo | ⚠️ The existing logo (blue/amber PNG, 300 px) wasn't reused because it's low-resolution and off-palette. The new site uses an evolved "GT" monogram. **Confirm Graham is happy with the evolved mark, or supply a vector logo.** |
| Brand name | ✅ AJ chose "Graham Turnbull Financial Services", with "GT Financial Services" kept as the trading name. |

## 7. Content Graham should review

- **About page copy** (`src/pages/about.astro`), including the four principles. It's written in Graham's voice from his existing site and his reviews. He should check it reads as him.
- **Home introduction** ("Hello, I'm Graham…") on `src/pages/index.astro`.
- **Service descriptions** (`src/data/services.ts`). Original wording is kept in `sourceCopy` for comparison. In particular, confirm Graham still offers **SMSF loans, car loans and commercial/equipment finance** (all listed on the live site).
- **FAQs** (`src/data/content.ts`), especially the answers on cost and broker remuneration.
- **Loan preparation checklist** (`src/data/content.ts` and `scripts/make-checklist-pdf.py`).
- **GT Mentorship** program: deliberately **left off** the new site (AJ's decision, 3 Dec 2026).
- **Existing blog articles** at `/resources/` (≈30 posts) haven't been migrated. Decide whether to migrate them, or set up 301 redirects to avoid losing search traffic.

## 8. Before switching the domain

- [ ] Set up 301 redirects from old URLs (`/financial-services/`, `/testimonals/`, `/gt-mentorship/`, `/get-started/`, `/resources/…`) to their new equivalents.
- [ ] Port the existing Google Tag Manager container (`GTM-KQRVVT2V`) if analytics are still needed. Add a cookie/analytics notice if so.
- [ ] Find out what the live site's "Member Login" (`/login/`) is for. Mentorship portal? Client document portal? One client review mentions an online document-upload portal.
- [ ] Configure Google Calendar and Resend credentials (see README).
- [ ] Set `PUBLIC_SHOW_PLACEHOLDERS=false` once every ❌ and ⚠️ above is resolved.

## 7. Assumed details to confirm with Graham (found in the 3 December 2026 review)

These are on the new site but are not stated on Graham's current website or in his reviews. AJ is asking Graham about each one.

| # | Detail | Where it appears | Basis |
|---|--------|------------------|-------|
| 7.1 | Meetings by phone or video | Hero ("In person, by phone or video"), roadmap step 1, Contact page | Assumed. Live site only gives a phone number and the Norwest address. |
| 7.2 | Support after settlement | Hero ("Support after settlement"), About ("stays with you after the loan settles"), roadmap step 6, service pages | Assumed. One review says the client will keep using Graham. |
| 7.3 | "Business vehicle finance" | Car Loans page | Assumed. Live site only mentions renewing a car lease or buying a new car. |
| 7.4 | After-hours appointments | Contact page | Based on one review. |
| 7.5 | "Many" clients come by referral / return for several purchases | About page | A few reviews say this; "many" is a generalisation. |
| 7.6 | "Credit Representative of Vow Financial" | Hero trust line | Inferred; live site only names Vow as credit licensee (see 1.2). |
| 7.7 | First home buyers "across NSW" | First Home Buyers page | Assumed. |
| 7.8 | Topic tags on reviews | Reviews | Chosen by us from the review text (see section 5). |

General explanations (brokers are usually paid by lender commission, construction progress payments, when credit checks happen) are standard industry information, not claims about Graham, but still need Vow's sign-off (see 1.10).

## 8. Full review of Graham's current site (4 December 2026)

Every page on gtfinancialservices.com.au was read: home, Financial Services, Testimonals, GT Mentorship, Get Started, Login, the three Resources pages and all 30 blog posts. `/contact/` and `/about-us/` are linked from blog posts but return errors (broken links on his site).

### Things his site confirms for the assumed items in section 7
| # | Item | What his site says |
|---|------|--------------------|
| 7.1 | Phone or video meetings | **Phone: yes.** Phone consultations, a "15 minute discovery call" and Calendly booking. **Video: not found anywhere.** In-person meetings aren't stated either; the Norwest office appears only as an address. |
| 7.2 | Support after settlement | **Partly backed.** The "Why You Need a Mortgage Broker on Your Team" post says support continues after the loan is approved and they keep regular contact. No annual reviews mentioned. |
| 7.4 | After-hours appointments | Not offered anywhere. Only one client review mentions after-hours work. |
| 7.3 | Business vehicle finance | Not found. Car loans cover lease renewal or a new car only. |
| 7.6 | "Credit Representative" wording | Not found. Footer names Vow Financial as "Credit Licensee". |
| 7.7 | "Across NSW" | Not stated. His Get Started form lets you pick any Australian state, and images are tagged "Sydney Mortgage Broker" and "The Hills District". |

### Also confirmed by his site
- Consultations are free ("free consultation" in several posts).
- Brokers are paid by lender commission, not the client (2021 first home post).
- Government grants are part of the first-home process; his guide says they help with grant applications.
- He recommends using a solicitor rather than a conveyancer.

### On his site but not on the new site
- **GT Mentorship** ($500 commitment fee refunded at settlement, monthly 1-to-1 sessions). Left off on purpose (AJ, 3 Dec 2026).
- **Resources / blog:** about 30 articles (first home guides, grants, stamp duty, equity, investing, RBA updates).
- **Client login / portal** (`/login/`), mentioned in a review as the way to upload documents.
- **"Get Started" discovery call:** 15 minutes, booked through a form or Calendly. The new site offers 30 to 45 minute consultations instead. **Confirm with Graham which he wants.**
- The first home guide's extra steps: solicitor reviews the contract, signing the loan documents, getting the keys.
- Team mentions: "Graham and his team"; reviews name Anna and Shalom.

### Problems on his current site (not copied to the new site)
- "Close to 10,000 home buyers" (homepage) vs "hundreds of individuals" (Mentorship page).
- 2023 posts call the business "GT Group of Services".
- A second email, graham@gtfinancialservices.com.au, appears in 2023 posts alongside admin@.
- A 2023 post offers "retirement planning and other financial products", which goes beyond credit assistance. Check with Vow before ever reusing it.
- Broken links to `/contact/` and `/about-us/`.

