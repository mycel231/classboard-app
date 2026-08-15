# classboard

A class schedule and assignment tracker, backed by Supabase.

## Backend

The database schema already exists in your Supabase project (`mycel231's Project`, region ap-southeast-1):

- `classes` — name, day, start/end time, location, color
- `assignments` — title, due date, status, optional link to a class

Both tables have row-level security enabled, scoped to `auth.uid()`, so each signed-in user only sees their own data.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy the env template and fill in your project's URL and anon key (Supabase dashboard → Project Settings → API):
   ```
   cp .env.local.example .env.local
   ```
3. In the Supabase dashboard, go to **Authentication → Providers → Email** and make sure "Confirm email" / magic link sign-in is enabled (it is by default). No extra config needed for the email OTP flow used here.
4. Run the dev server:
   ```
   npm run dev
   ```
5. Open http://localhost:3000, enter your email, and click the link Supabase sends you.

## Notes

- Auth is passwordless (magic link) — no separate sign-up flow needed, first sign-in creates the account.
- All reads/writes go straight to Supabase via `@supabase/supabase-js`; there's no separate API layer yet.
- Next step for automation: once this is deployed, n8n (or Supabase's own scheduled Edge Functions) can read/write these same tables — see the schema above for what to hook into.
