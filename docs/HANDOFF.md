# Crewbase: handoff (last updated 22 Dec 2026)

Everything needed to pick this project up on another device or in a new AI session.
No keys or secrets are in this file. Read this, then `CLAUDE.md`, then `docs/SECURITY.md`.

## Where things are
| What | Where |
|---|---|
| Live site | https://crewbase-hrms.vercel.app (demo: "See the demo" or `/demo`) |
| Code | https://github.com/KinshukSaini/CrewBase-HRMS, branch `main` (latest commit `1b83d7a`) |
| Hosting | Vercel project `crewbase-hrms` (team `kinshuksainis-projects`) |
| Folder on the first PC | `C:\Users\akbro\Desktop\coding\SaaS\HRMS` |

GitHub, the first PC and the live site all had the same code at handoff.

## What it is
Crewbase: HR software (like Keka, but lighter) for Indian startups and SMBs of 10–200 people. People, attendance, leave,
and an AI hiring assistant. Right now it is an **interview demo** (for WorkWall), not yet a real SaaS: company data lives in each
visitor's browser. The plan after the demo: marketing and cold emails to startups.

Product docs: `docs/PRD.md` (scope), `docs/REQUIREMENTS.md` (functional + non-functional), `docs/ROADMAP.md` (2-week plan),
`docs/DESIGN.md` (design system).

## Stack
- Next.js 16.5 (App Router, `cacheComponents` on, `proxy.ts` instead of middleware), React 19, TypeScript strict
- Tailwind CSS 4 with colour tokens in `app/globals.css`; own UI pieces in `components/ui`; lucide icons
- Supabase Auth (Google sign-in) via `@supabase/ssr`
- Groq API (`openai/gpt-oss-20b`) for the hiring assistant; `unpdf` and `mammoth` read PDF and Word resumes
- Vitest for tests; Vercel for hosting

## What works
- **Landing page**, light and dark themes (dark = charcoal, never pure black), new logo (teal "C" with a dot).
- **Demo mode**: `/demo` opens the app on a fake company ("Brightleaf Labs", 13 people) stored in `localStorage`.
  A "View as" switcher shows Admin, Manager and Employee views. Settings → "Reset demo data" restarts it.
- **Product tour**: starts once per browser for new demo visitors; replay with "Take the tour" in the sidebar. Steps and text are in
  `lib/tour.ts`; they point at `data-tour="..."` labels on the screens.
- **Dashboard** per role; **People** (search, add/edit with checks, deactivate, CSV export for admins, profile pages);
  **Attendance** (clock in/out, late marking with grace period, team view, monthly register with CSV export);
  **Leave** (apply with working-day counting, balances, approve/reject, cancel); **Settings** (shift, work week, quotas, holidays).
- **Sign-in** (built by Kinshuk): Google via Supabase, onboarding form, profile API. Works locally only once Supabase keys are set;
  **not configured on the live site yet**.
- **Hiring** (Admin/Manager only): 12 fictional candidates; add resumes as PDF, Word, text or pasted text; chat to shortlist.
  Resumes are condensed once into short profiles so 25 candidates fit Groq's free limit. Answers show a score, matched and missing
  requirements, and a quote checked against the resume. Candidate names (full, first and surname) are hidden from the AI.
- **Tests**: `npm test` runs 72 tests in `tests/` (leave, attendance, permissions, hiring, auth, tour). They catch 8 deliberately
  broken rules. Not covered: screens, real Google sign-in, AI ranking quality.

## How the code is organised
- Screens only use `useDemo()` (`components/demo-provider.tsx`) and the functions in `lib/actions.ts`; business rules are pure
  functions in `lib/logic.ts`. Moving to a real database means replacing the store (`lib/store.ts`), not the screens.
- Signed-in users: role comes from Supabase **`app_metadata.role`** (users can't edit it); default `employee`. Profile fields
  live in `user_metadata` (user-editable, so treated as untrusted).
- Hiring: browser → `/api/hiring/parse` and `/api/hiring/chat` (`app/api/hiring/`) → `lib/groq.ts`. Guarded by
  `lib/hiring-guard.ts` (signed-in staff or demo session, per-IP rate limit). AI output is checked in `lib/hiring-validate.ts` and scored in `lib/hiring-score.ts`.

## Settings (names only; values are never written down)
| Variable | Where it's set now | Purpose |
|---|---|---|
| `GROQ_API_KEY` | Vercel Production ✅, not in local `.env.local` | Hiring assistant |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Not set anywhere | Google sign-in |
| `NEXT_PUBLIC_SITE_URL` | Not set | Fixed base URL for sign-in redirects (set in production) |
| `DEMO_MODE` | Not set (= on) | Set to `off` once real company data exists |
| `GOOGLE_API_KEY` | Local `.env.local` only | Added by Kinshuk; no code uses it |

`.env.example` lists them. A Groq key was pasted into the original chat: **if that key is still the one in Vercel, revoke it in
the Groq console and add a new one.**

## Set up on a new device
```powershell
git clone https://github.com/KinshukSaini/CrewBase-HRMS.git
cd CrewBase-HRMS
npm install
copy .env.example .env.local   # then fill in the values you need
npm test
npm run dev                    # http://localhost:3000, open /demo
```
Deploying needs the Vercel CLI: `npm install --global vercel@latest`, then `vercel login` and `vercel link`
(choose project `crewbase-hrms`). Deploy with `vercel deploy --prod`.
GitHub is **not** connected to Vercel yet, so pushing does not deploy; deploys are manual.

## Decisions made (and why)
- Folder `HRMS` holds everything for this SaaS. Working name "Crewbase" (easy to change).
- 2-week build deadline (25 Dec 2026), then marketing. Payroll and in-app billing were cut from that scope.
- AI: Groq free tier with a small open model, to cost nothing until the product is real. Claude Haiku via the Anthropic API
  (about ₹1–5 a day for a demo) was the recommended paid upgrade.
- No new npm packages without asking (rule in `CLAUDE.md`). Kinshuk added Supabase, unpdf and mammoth; Vitest was added on request.
- Work on a branch, merge into `main` only when asked; commits end with a `Co-Authored-By` line.

## Known problems
- **AI ranking: fixed and live since 25 Dec.** The AI now only lists requirements and marks each candidate
  met / partly / no; `lib/hiring-score.ts` works out the score for every candidate and checks listed skills and total years
  itself. Marks for softer requirements (e.g. "fintech background") still come from the AI and can vary.
- **No real database**: demo data is per browser; signed-in users are layered onto demo employees.
- **Profile data in `user_metadata`** can be edited by a determined user; move to a Postgres table with row-level security
  (SQL sketch in `docs/SECURITY.md`).
- Rate limiting is in-memory per server instance (weak on serverless).
- Name hiding skips name parts under 3 letters (e.g. "Li").

## Next steps (suggested order)
1. Rotate the Groq key if needed (see above).
2. Done: hiring ranking fix and product tour are live.
3. Add Supabase keys to Vercel (and `NEXT_PUBLIC_SITE_URL`) so Google sign-in works live.
4. Connect the GitHub repo to Vercel for automatic deploys.
5. Real database for employees, attendance and leave (Supabase Postgres with row-level security); then turn `DEMO_MODE` off
   for real customers.
6. Then the roadmap: invites and email notifications, reports, billing (Razorpay), payroll later.

## Tools on the first PC (Claude Code setup)
Vercel CLI 69.5 (logged in), `claude` CLI, and the Vercel plugin for Claude Code are installed. The Vercel MCP connection
still needs sign-in: run `claude`, then `/mcp` → `plugin:vercel:vercel` → Authenticate. A new device needs its own setup.

## Prompt for a new AI session
> I'm continuing work on Crewbase (an HR SaaS) in this repo. Read `docs/HANDOFF.md`, `CLAUDE.md` and `docs/SECURITY.md` first,
> then run `npm test`. Next I want to: <your task>.
