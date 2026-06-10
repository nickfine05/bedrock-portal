# Bedrock Commerce — Creator Deal Portal

An operating partner's internal ledger with a portal wrapped around it. Two
sides: **creators** review and respond to brand deals; a single **admin** (you)
manages creators and deals. Scoped for ~10 creators.

- **Next.js 14** (App Router, TypeScript)
- **Supabase** (Postgres + Auth + Row Level Security)
- **Tailwind** for layout only — every color/font comes from the Bedrock token
  layer in `src/app/globals.css`, not Tailwind defaults.

---

## 1. Prerequisites

- Node 18.18+ (tested on 20/22)
- A Supabase project (free tier is fine) — https://supabase.com

## 2. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in `.env.local` from **Supabase → Project Settings → API**:

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key | public |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key | **secret, server-only** |
| `ADMIN_EMAIL` | your email | the single admin |

The service-role key is required: creating creator logins from the admin side
calls Supabase's `auth.admin` API, which the anon key cannot do. It is read only
in server code and is never sent to the browser.

## 3. Apply the database schema

Open **Supabase → SQL Editor**, paste the contents of
`supabase/migrations/0001_init.sql`, and run it. This creates both tables, the
`updated_at` trigger, and all RLS policies + column grants.

> Using the Supabase CLI instead? `supabase db push` will apply the migration.

## 4. Create your admin login

The admin is just a Supabase auth user whose email equals `ADMIN_EMAIL`.
In **Supabase → Authentication → Users → Add user**, create a user with that
email and a password (mark email as confirmed). That's your admin account.

## 5. Install & run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- Log in with `ADMIN_EMAIL` → routed to **/admin**.
- Log in as a creator → routed to **/portal**.
- A valid login with no creator record → **/no-access**.

## 6. (Optional) Seed test data

Creates two creators with logins and a spread of deals across every status:

```bash
node scripts/seed.mjs
```

It prints each creator's email + temp password. Reruns are safe (it reuses
existing users and re-inserts their deals).

---

## How it works

### Roles & routing
`/` inspects the session: logged out → `/login`, `ADMIN_EMAIL` → `/admin`,
anyone else → `/portal`. `middleware.ts` keeps the Supabase session fresh on
every request; page-level guards (`requireAdmin`, the portal layout) enforce
authorization.

### Security model
- **RLS is deny-by-default** on both tables. A creator can read only their own
  creator row and their own deals (`current_creator_id()` maps `auth.uid()` →
  `creators.id`).
- **Creator writes are column-locked.** `revoke all` then
  `grant update (status, creator_counter_amount, creator_counter_notes)` means a
  creator can only ever change those three fields, on their own rows — enforced
  in Postgres, not just the UI.
- **Admin is not in the client policies.** Admin reads/writes run server-side
  with the service-role client (which bypasses RLS), gated by `ADMIN_EMAIL`.
  The privileged surface never reaches the browser or the JWT.

### Deal flow
`pending` (admin creates) → creator **accepts / declines / counters** → if
accepted or countered it lands in the admin **attention feed** → admin
**confirms** → `confirmed`. The admin can also edit terms and bounce a deal back
to `pending`/`negotiating`.

### The numbers
Creator's take = `retainer × (1 − platform_cut_pct/100)`. Platform cut =
`retainer × platform_cut_pct/100`. "Active retainers" and "platform cut / month"
aggregate over **confirmed** deals. `creators.monthly_fee` is the flat platform
fee a creator pays (shown on the admin roster; not part of retainer math).

---

## Deploy to Vercel

1. Push this repo to GitHub and import it at https://vercel.com/new.
2. Add the four env vars from `.env.local` in **Project → Settings →
   Environment Variables** (Production + Preview). `SUPABASE_SERVICE_ROLE_KEY`
   and `ADMIN_EMAIL` must **not** be prefixed `NEXT_PUBLIC_`.
3. Deploy. Apply the migration (step 3) against your Supabase project if you
   haven't already.

```bash
# or from the CLI
vercel
vercel --prod
```

---

## Design system

`src/app/globals.css` is the single source of truth. Square corners (2px only on
buttons/inputs), 1px `#232321` hairlines, three fonts with strict jobs
(Source Serif 4 for headlines **and numbers**, Inter for body, JetBrains Mono
for metadata), aged-sage accent rationed to identity/hero figures, a fixed ~1.2%
grain overlay, and the reusable Operating Ledger panel. No shadows, gradients,
icon libraries, or emoji.
