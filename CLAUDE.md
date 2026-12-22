# CLAUDE.md: Crewbase

## What this is
Crewbase: HR, attendance and leave SaaS for Indian startups and SMBs (10–200 people). Core action: clock in or apply for leave, manager approves, in under a minute.
**Start here: `docs/HANDOFF.md`** (current state, settings, known problems, next steps).
Full product context: `docs/PRD.md` and `docs/REQUIREMENTS.md`. Visual rules: `docs/DESIGN.md`.

## Stack
- Framework: Next.js (App Router), TypeScript (strict)
- Styling: Tailwind CSS v4, tokens in `app/globals.css`; hand-written shadcn-style primitives in `components/ui`
- Icons: lucide-react
- Auth: Supabase Auth (Google sign-in). DB (next): Supabase Postgres with row-level security
- AI: Groq (`openai/gpt-oss-20b`) for the hiring assistant, server-side only (`lib/groq.ts`)
- Tests: Vitest
- Payments (later): Razorpay (India), Stripe (global) · Email: Resend · Hosting: Vercel
- Package manager: npm

## Commands
- Dev: `npm run dev`
- Lint: `npm run lint`
- Typecheck: `npx tsc --noEmit`
- Test: `npm test` (Vitest, files in `tests/`)
- Build: `npm run build`

## Folder structure
```
app/                 routes
  page.tsx           landing
  app/               logged-in product (layout = sidebar shell)
components/ui/       design-system primitives. No one-off styles here.
components/          feature components (shell, dashboard widgets)
lib/                 rules (logic.ts), demo store (store.ts, seed.ts), hiring, auth, supabase
tests/               Vitest tests
docs/                HANDOFF, PRD, REQUIREMENTS, DESIGN, ROADMAP, SECURITY
```

## Coding rules
- Server components by default; `"use client"` only for interactivity.
- Every DB query is scoped to the current org. Never trust IDs from the client.
- Money as integers (paise). Times stored in UTC, shown in the org timezone.
- No new dependencies without asking first. No `any`.
- Keep files under ~200 lines.

## UI rules
- Follow `docs/DESIGN.md`. Use only token classes (`bg-surface`, `text-muted`, `bg-primary`...). No raw hex, no arbitrary values.
- Build screens from `components/ui`. Every data view handles loading, empty and error.
- Must work at 375px and desktop.

## Workflow
- Plan first for anything bigger than one file.
- Before "done": lint, typecheck, test, build.
- Fixing a bug: add a failing test first, then fix it.
- Never print, log or commit secrets.

## Security rules
- Roles and permissions come from `app_metadata` (or a database table with RLS), never from `user_metadata` or the browser-side demo switcher.
- The demo cookie never authorises access to real server data. `DEMO_MODE=off` must close all demo entry points.
- Treat everything read from `user_metadata` as untrusted input (see `toAuthUser`).
- Details and the pre-launch checklist: `docs/SECURITY.md`.

## Lessons learned
- Auth now exists (Supabase, Google sign-in). Demo data is still browser-only until the database step.

