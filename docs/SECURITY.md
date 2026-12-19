# Security notes

What is protected today, what is not, and what must change before real company data goes live.

## How sign-in works now
- Google sign-in through Supabase Auth. The server verifies every request with `supabase.auth.getUser()`
  (never trusts the cookie alone). `proxy.ts` and `app/app/layout.tsx` both redirect signed-out users.
- Only the public Supabase key is used in this app. There is no service-role key anywhere in the code.

## Roles
- A signed-in user's role comes from **`app_metadata.role`** (`admin`, `manager` or `employee`). Users cannot edit
  `app_metadata`; only the Supabase dashboard or the service role can. No role set = `employee`.
- The "View as" switcher exists only in demo mode. Signed-in users see a read-only role label.
- Give yourself admin (Supabase dashboard > SQL editor), then reload:
  ```sql
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
  where email = 'you@example.com';
  ```
- Never store roles or permissions in `user_metadata`: the signed-in user can change it from the browser.

## Profile data (known limit)
- Profile fields (name, title, department, manager...) are stored in `user_metadata`, which the user can edit
  directly with the public key. So the checks in `/api/profile` (HR-owned fields locked for non-admins, field
  validation) are enforced for normal use but can be bypassed by a determined signed-in user.
- Reads are defensive: `toAuthUser` trims, length-caps and format-checks everything it reads.
- Before real data: move profiles to a Postgres table with row-level security, for example:
  ```sql
  create table profiles (
    id uuid primary key references auth.users on delete cascade,
    org_id uuid not null,
    name text not null check (char_length(name) between 2 and 120),
    title text, department text, manager_id uuid references profiles(id),
    join_date date, birthday text, phone text
  );
  alter table profiles enable row level security;
  -- members read their own org; users update only their own non-HR columns; admins (from app_metadata) manage the org
  ```
  (Planned, not applied.)

## Demo mode
- `GET /demo` gives every visitor a `crewbase_demo` cookie that opens `/app` on fake, browser-only data. The cookie
  is **not** a credential, so forging it gains nothing beyond what `/demo` already gives.
- **Rule:** the demo cookie must never authorise a request that touches real server data.
- When real data is live, set `DEMO_MODE=off`. That closes `/demo`, ignores existing demo cookies and hides the
  demo button, with no code change.

## Redirects
- `next` parameters go through `sanitizeNextPath` (same-site relative paths only).
- Set `NEXT_PUBLIC_SITE_URL` in production so redirect URLs never depend on the `Host` header.

## Secrets
- `.env*` is git-ignored (except `.env.example`), as is `client_secret*.json`. Keys belong in `.env.local` and the
  host's environment settings only. The Groq key (`GROQ_API_KEY`) is read on the server only.
