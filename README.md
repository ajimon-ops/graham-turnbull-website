# Graham Turnbull Financial Services: website

A multi-page marketing site for Graham Turnbull (GT Financial Services), a mortgage broker in Norwest, Sydney. It includes online booking through Google Calendar, a contact form, a repayment calculator, a "find your path" questionnaire and a loan preparation checklist.

**Before launch, read [BUSINESS-VERIFICATION.md](./BUSINESS-VERIFICATION.md).** It lists every detail that Graham and Vow Financial still need to confirm.

## Stack

- [Astro](https://astro.build) 7 (static pages, plus three server API routes on Vercel)
- GSAP + ScrollTrigger and Lenis for motion. All motion respects `prefers-reduced-motion`.
- Self-hosted fonts: Instrument Serif and Geist
- Google Calendar API (service account) for live booking, and Resend for email

## Run locally

```bash
npm install
cp .env.example .env     # fill in what you have; everything is optional locally
npm run dev              # http://localhost:4321
```

With no credentials, booking and contact run in **demo mode**. They're clearly labelled, and nothing is sent or booked.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with API routes |
| `npm run build` | Production build for Vercel (`.vercel/output`) |
| `npm run build:static` | Static-only build (no API routes) into `dist/` |
| `node scripts/make-preview.mjs` | Turns `dist/` into a portable `preview/` folder (relative links, demo mode forced, `noindex`) |
| `npm run check` | Type check |

## Deploy (Vercel)

1. Push this repo to GitHub and import it in Vercel. The framework is detected as Astro.
2. Add the environment variables from `.env.example` in Vercel → Project → Settings → Environment Variables.
3. Set `PUBLIC_SITE_URL` to the final domain. It's used for canonical URLs, the sitemap and structured data.
4. Keep `PUBLIC_SHOW_PLACEHOLDERS=true` until every item in BUSINESS-VERIFICATION.md is resolved.
5. Set `PUBLIC_LAUNCHED=true` only at launch. Until then every page carries a noindex tag, so preview links stay out of Google.

## Booking modes

The booking API picks its mode from the credentials it finds:

| Mode | Needs | Behaviour |
|---|---|---|
| **live** | Google service account + Resend | Checks real free/busy, re-checks before inserting, creates the calendar event, and emails the client and Graham. The client sees "Confirmed". |
| **request** | Resend only | Emails the request to Graham. The client sees "Request received", **never** "confirmed". |
| **demo** | nothing | Shows a labelled demo confirmation. Nothing is sent. |

### Google Calendar setup

1. In Google Cloud Console, create a project and enable the **Google Calendar API**.
2. Create a **service account** and a JSON key. Put `client_email` in `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `private_key` in `GOOGLE_PRIVATE_KEY`. Keep the `\n` escapes.
3. In Graham's Google Calendar → Settings → *Share with specific people*, add the service account email with **"Make changes to events"**.
4. Set `GOOGLE_CALENDAR_ID` to that calendar's ID (often Graham's email address).

### Resend setup

1. Create a Resend account and verify the sending domain (e.g. `gtfinancialservices.com.au`).
2. Set `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `GT Financial Services <bookings@gtfinancialservices.com.au>`) and `NOTIFY_EMAIL` (where Graham receives enquiries).

Never commit `.env`. Secrets are only read on the server.

### SMS check-in setup (ClickSend)
Shortly before each booked appointment (30 minutes by default), the client gets a text asking them to reply YES or NO. Replies show on the calendar event (✅ Confirmed / ❌ Can't make it) and are emailed to `NOTIFY_EMAIL`.
1. Create a ClickSend account and copy your username and API key (Dashboard > Developers > API Credentials).
2. Set `CLICKSEND_USERNAME` and `CLICKSEND_API_KEY` in Vercel, then redeploy. Optional: `SMS_REMINDER_MINUTES`, and `CLICKSEND_FROM` (a dedicated ClickSend number) so every text arrives in the same chat.
3. In ClickSend, add an inbound SMS rule that forwards replies to the URL `https://<your-site>/api/sms-reply/`.
4. Only Australian mobile numbers (04…) get a text. If an appointment is cancelled in the calendar, the queued text still goes out; cancel it in ClickSend (Messaging > Scheduled).

## Managing availability

Edit **`src/config/booking.ts`**:

- `appointmentTypes`: names, durations and descriptions
- `meetingModes`: office, phone or video
- `availability.weekly`: opening hours per weekday
- `stepMinutes`, `bufferMinutes`, `minNoticeHours`, `horizonDays`
- `blackoutDates`: holidays and leave (`YYYY-MM-DD`)

Times are always Sydney time (DST handled in `src/lib/slots.ts`). In live mode, anything already in Graham's calendar is blocked automatically.

## Editing content

| What | Where |
|---|---|
| Business details, compliance numbers, socials | `src/config/site.ts` |
| Services | `src/data/services.ts` |
| Reviews (verbatim from Google) | `src/data/testimonials.ts` |
| Process steps, FAQs, checklist | `src/data/content.ts` |
| Photos and alt text | `src/assets/photos/` and `src/lib/images.ts` (credits in `credits.json`) |
| Design tokens and styles | `src/styles/global.css` |
| Motion | `src/scripts/app.ts` |

### Regenerate the checklist PDF

```bash
pip install reportlab
python3 scripts/make-checklist-pdf.py   # writes public/downloads/loan-preparation-checklist.pdf
```

Keep it in sync with `checklist` in `src/data/content.ts`.

## Compliance notes

- No approval, rate or savings claims. Calculator results are labelled as estimates.
- Forms never ask for tax file numbers, bank details, ID numbers or other sensitive data.
- Legal pages (`/privacy/`, `/credit-guide/`, `/complaints/`, `/terms/`) are **drafts** and need the licensee's approved versions.

## AI chatbot

A chat button sits bottom right on every page (`src/components/ChatWidget.astro`). It answers from the site's own content only (`src/lib/server/chat-knowledge.ts`), links visitors to the right page, and nudges them to book. It gives general information only, never personal advice.

Setup: add `ANTHROPIC_API_KEY` in Vercel (Settings > Environment Variables), then redeploy. Server code: `src/server/api/chat.ts` (Claude Opus 5.5, low effort, streamed, with automatic fallback if a reply is declined).
