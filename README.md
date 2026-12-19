<img src="public/brand/crewbase-logo-light.svg" alt="Crewbase" height="48">

# Crewbase: HR for growing teams

People, attendance and leave management for startups and small businesses (10–200 employees), built as a fast, self-serve alternative to heavyweight HRMS tools.

**Live demo:** https://crewbase-hrms.vercel.app (no sign-up; use the **View as** switcher in the sidebar to see the Admin, Manager and Employee experience)

## What you can do in the demo
- **Clock in / out** (office or remote) with a live timer; late arrivals are marked against the shift and grace period.
- **Apply for leave**: working days are counted automatically (weekends and holidays skipped), with checks for balance, overlapping requests and half days.
- **Approve or reject** as a manager (direct reports) or admin (everyone); balances, badges and dashboards update instantly.
- **People directory**: search, department filters, add and edit employees with validation, deactivate, profile pages with reporting lines, leave balances and an attendance calendar.
- **Monthly attendance register**: the whole team's month as a grid, exportable to CSV for payroll.
- **Hiring assistant**: add resumes (PDF, Word or pasted text), then chat with an AI to shortlist for a role. It ranks candidates with a score, matched and missing requirements, and a quote from the resume (checked against the resume text). Candidate names are never sent to the AI, and it never decides for you. Runs on Groq (`openai/gpt-oss-20b`); needs `GROQ_API_KEY` on the server (see `.env.example`).
- **Settings**: company name, shift timings, grace period, working days, leave quotas and the holiday calendar.
- **Global search** (Ctrl K), light and dark themes, works on mobile.

## Tech
- Next.js (App Router) + React + TypeScript (strict)
- Tailwind CSS v4 with a token-based design system (`app/globals.css`, `docs/DESIGN.md`) and hand-built UI primitives (`components/ui`)
- Business rules as pure functions (`lib/logic.ts`): day status, leave day counting, balances, approval permissions
- Demo persistence: a small external store over `localStorage` (`lib/store.ts`, `useSyncExternalStore`), with seed data generated relative to today (`lib/seed.ts`)
- Deployed on Vercel

## Architecture note
Screens only talk to `useDemo()` and the functions in `lib/actions.ts`. Moving to a real backend (planned: Postgres with row-level security per company, plus auth) means replacing those two files, not the screens.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000. Run the tests with `npm test`.

## Docs
- `docs/REQUIREMENTS.md`: functional and non-functional requirements
- `docs/PRD.md`: product scope and data model
- `docs/ROADMAP.md`: launch plan
