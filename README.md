# InterviewBuddy — AI-Powered Mock Interview Platform

> Full-stack mock interview marketplace where engineers book 1:1 sessions with experienced interviewers, code together live, practice solo with AI, and receive structured feedback.

**Live Demo:** [interview-buddy-virid.vercel.app](https://interview-buddy-virid.vercel.app/)  
**Demo Video:** [Watch on YouTube](https://www.youtube.com/watch?v=OKFJ9rma03I)

---

## Screenshots

### Explore & Book an Interviewer
![Explore interviewers marketplace](screenshots/explore_page.png)
![Interviewer profile and slot booking calendar](screenshots/explore_detail_page.png)

### Live Video Call, Code Pad & Question Bank
![Interviewer live call room with Question Bank](screenshots/interview_call.png)
![Candidate live call room with real-time chat](screenshots/interview_call_2.png)
![Candidate live call room with synced Code Pad](screenshots/interview-call-code-pad.png)

### Solo AI Practice Studio
![AI Practice Studio configuration](screenshots/AI_practice.png)

### Candidate Appointments & Credits
![Candidate appointments dashboard](screenshots/appointment.png)
![Credits and plan switcher modal](screenshots/credit-and-plan.png)

### Interviewer Dashboard & Earnings
![Interviewer dashboard with live session banner](screenshots/interviewer-dashboard.png)
![Interviewer earnings and withdrawal overview](screenshots/dashboard-earning.png)

---

## Features

- **Expert Marketplace** — Filter interviewers by domain (`Frontend`, `Backend`, `Full Stack`, `DSA`, `System Design`, `Behavioral`, `DevOps`, `Mobile`), inspect verified ratings, and view open calendar dates.
- **Interactive Calendar Scheduling** — Interviewers open specific dates and time windows on a monthly calendar; candidates book 45-minute slots, reschedule, or cancel for an automatic credit refund.
- **HD Video & Live Code Pad** — 1:1 Stream.io video calls with Focus/Split view layouts, screen sharing, recording, persistent chat, and a real-time multi-language Code Pad synced via Stream Call state and Chat events.
- **Interviewer Question Bank** — Live Gemini-powered question generator during calls with difficulty selection and one-click chat sending.
- **24/7 AI Practice Studio** — Solo interview practice with progressive Gemini questions, timer, hints, optional voice input, and instant answer scoring.
- **Automated AI Feedback Reports** — Stream webhook ingests post-call transcripts and generates structured Gemini feedback reports (`Starter` / `Pro` tiers).
- **Role Switching & Credit Ledger** — Switch cleanly between Candidate and Interviewer modes from the navbar, manage plans (Clerk Billing or instant test switcher), and track every credit transaction.
- **Interviewer Earnings & Payouts** — Configure session credit rates and request withdrawals (PayPal, Bank Transfer, UPI) with Arcjet rate limiting and Resend admin approval emails.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Frontend | React 19, Tailwind CSS v4, shadcn/ui, Motion |
| Auth & Billing | Clerk (`@clerk/nextjs` v7 Core 3) |
| Database | PostgreSQL (Neon) + Prisma ORM (`@prisma/adapter-pg`) |
| Video & Chat | Stream.io Video & Chat SDKs |
| AI | Google Gemini (`gemini-2.5-flash`) |
| Security | Arcjet (bot protection & token-bucket rate limiting) |
| Email | Resend + React Email |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- **Node.js 20.9+**
- PostgreSQL database ([Neon](https://neon.tech), Supabase, or local)
- [Clerk](https://clerk.com) account (authentication + optional billing)
- [Stream.io](https://getstream.io) account (video & chat)
- [Google AI Studio](https://aistudio.google.com) API key (Gemini)
- [Arcjet](https://app.arcjet.com) key (rate limiting & bot shield)
- [Resend](https://resend.com) API key (emails)

### Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```env
# Database
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Stream
NEXT_PUBLIC_STREAM_API_KEY=...
STREAM_SECRET_KEY=...

# Gemini
GEMINI_API_KEY=...

# Arcjet
ARCJET_KEY=...

# Resend
RESEND_API_KEY=...

# Admin
ADMIN_PAYOUT_PASSWORD=your-strong-admin-password
ADMIN_EMAIL=your-email@example.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Install & Run Locally

```bash
# 1. Install dependencies (also runs prisma generate via postinstall)
npm install

# 2. Apply database migrations
npx prisma migrate deploy

# 3. (Optional) Seed sample interviewers with open calendar dates
npx tsx prisma/seed-interviewers.js

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Lint

```bash
npm run lint
npm run build
```

---

## Project Structure

```text
app/
  (auth)/                        # Clerk sign-in and sign-up routes
  (main)/
    appointments/                # Candidate live, upcoming, and past sessions
    call/[callId]/               # Live video room, Code Pad, Chat, Question Bank & Brief
    dashboard/                   # Interviewer earnings, appointments, calendar & profile
    explore/                     # Browse and filter interviewers
    interviewers/[id]/           # Interviewer profile, reviews & calendar slot picker
    onboarding/                  # Initial role selection and interviewer setup
    payout/[id]/                 # Password-protected admin payout approval
    practice/                    # 24/7 solo AI Practice Studio
  api/
    checkout/                    # Clerk Billing plan lookup & status endpoint
    webhooks/stream/             # Stream recording & transcription → Gemini feedback
  globals.css                    # Tailwind v4 theme & Stream UI overrides
  layout.js                      # Root layout (ClerkProvider, local fonts, Header)
  page.jsx                       # Landing page
actions/                         # Next.js Server Actions (booking, billing, call, practice, etc.)
components/                      # Shared UI (NavbarClient, PricingSection, CalendarGrid, etc.)
  ui/                            # shadcn/ui primitives
  animate-ui/                    # Motion background & animated code components
emails/                          # React Email templates
hooks/                           # Custom React hooks (useFetch, useControlledState, etc.)
lib/                             # Prisma client, Arcjet helpers, Clerk sync, date helpers
prisma/
  migrations/                    # SQL migration history
  schema.prisma                  # Database models (User, Availability, Booking, Feedback, etc.)
  seed-interviewers.js           # Demo interviewers & 10-day calendar seed script
proxy.js                         # Clerk route protection + Arcjet shield/bot middleware
```

---

## Key Routes

| Route | Description |
|---|---|
| `/` | Landing page with features, role overview, and pricing |
| `/onboarding` | Role selection (Candidate or Interviewer) |
| `/explore` | Browse interviewers by category and rating |
| `/interviewers/[id]` | Interviewer profile, verified reviews, and calendar booking |
| `/appointments` | Candidate sessions with Join, Reschedule, Cancel, and Rate actions |
| `/call/[callId]` | Live video call room with synced Code Pad, Chat, and Question Bank |
| `/practice` | Solo AI mock interview studio powered by Gemini |
| `/dashboard` | Interviewer hub for earnings, appointments, calendar, and rate |
| `/payout/[id]` | Admin payout review & approval page |

---

## License

This project is open for educational and portfolio use.

---

Built by **Sumit Kumar**
