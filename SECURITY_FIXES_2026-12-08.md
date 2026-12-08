# Security, database & rebrand pass — 8 Dec 2026

Branch: `security-and-rebrand`. All 200 tests pass, `next build` passes.

## Do these 4 things to go live

1. **Run the database migration** — Supabase → SQL Editor → paste
   `supabase/migrations/20261208000000_security_hardening.sql` → Run.
   It is safe to run twice. It was tested on Postgres 16 against a copy of the
   current (broken) schema.
2. **Vercel → Settings → Environment Variables** (Production), then redeploy:
   - `SUPABASE_SERVICE_ROLE_KEY` — **required**. The browser can no longer write
     to the database, so every write goes through the server with this key.
   - `JWT_SECRET` — a new random string, 40+ characters (signs login sessions).
     Setting it logs everyone out once.
   - `NEXT_PUBLIC_APP_URL` — your real domain (Stripe redirects use it).
   - `STRIPE_WEBHOOK_SECRET`, `FLOUCI_APP_SECRET`, `KONNECT_WEBHOOK_KEY`,
     `KYC_WEBHOOK_SECRET` — webhooks refuse to run without them (fail closed).
3. **Check who is an admin.** Until now anyone with the public anon key could
   edit the database. Run the three review queries at the end of the migration
   and fix any admin, balance or approved KYC you don't recognise.
4. **Merge** `security-and-rebrand` into `main`.

## What was wrong and what changed

| # | Severity | Problem | Fix |
|---|---|---|---|
| 1 | Critical | Migration `20260823…` sorts after `005` and re-created `allow_all_*` policies: the anon key could read and write every table (users, orders, KYC, messages, audit log) | New migration drops every open policy, enables RLS everywhere, revokes all browser writes; old file no longer creates them |
| 2 | Critical | `users_public_read` exposed e-mails, password hashes and balances; `users_self_update` let a user set their own `walletBalance` and `role` | `User` readable only through safe columns; no browser updates |
| 3 | Critical | Sign-up accepted `role=ADMIN` from the form | Only CLIENT / FREELANCER allowed |
| 4 | Critical | Buyer sent the order price; a 450 TND gig could be bought for 1 TND | Price computed on the server from gig + package (`lib/pricing.ts`); milestones must add up |
| 5 | Critical | If escrow funding failed the order still went ACTIVE (balance just clamped to 0) | Order is cancelled and the buyer gets a 402 |
| 6 | Critical | Wallet RPCs wrote to the legacy `users` table, so they always failed and the app fell back to a non-atomic read-then-write (double-spend) | New `WalletLedger` table + `credit_wallet` / `debit_wallet` / `execute_escrow_release` on `"User"` with row locks and idempotency; production never falls back |
| 7 | Critical | SECURITY DEFINER wallet functions were executable by anon | Only `service_role` can execute; `search_path` pinned |
| 8 | Critical | Plaintext passwords accepted at login and stored in `User.password` | Migration bcrypt-hashes them and clears the column; login accepts bcrypt only |
| 9 | High | New clients got 5,000 TND free on sign-up | Balance starts at 0 |
| 10 | High | `user_metadata.role` (editable by the user) granted ADMIN in `auth()` and the gig API | Role always comes from the database |
| 11 | High | Middleware let any cookie shaped `a.b` into `/dashboard` | HMAC verified in middleware (Web Crypto) |
| 12 | High | Any logged-in user could open another freelancer's gig editor; gig/profile APIs took any field | Ownership check; zod whitelists; https-only links |
| 13 | High | On a DB error the app answered with seeded fake users (incl. an admin) and silently "saved" to memory | In production the memory fallback is read-empty and write-throws |
| 14 | High | Password hash returned by every user lookup (pages, APIs) | Stripped unless the login asks for it |
| 15 | Medium | Stripe checkout: any user could pay any order, redirect URL from `Origin` header, unpaid sessions accepted | Buyer + PENDING check, fixed app URL, `payment_status === 'paid'`, amount must match |
| 16 | Medium | Flouci / Konnect webhooks activated orders without checking the amount | Amount and state checked; payment creation needs login |
| 17 | Medium | No rate limit on login / sign-up | IP rate limit + progressive lockout |
| 18 | Medium | Platform treasury id in code didn't exist in the DB | Migration creates it |
| 19 | Low | Chat partner list exposed e-mails; `'unsafe-eval'` in production CSP; sessions lasted 30 days | Removed; dev-only; 7 days |

New tests: `__tests__/security_hardening_dec2026.test.ts`.

## Rebrand (Asteria identity v3.0)

- Founder's Asteria Freelance lockup (SVG files, never retyped) in nav, footer,
  dashboard, login/register, loading screen; new favicon / app icon / OG image
  from the star mark.
- Product tokens from Brand Guidelines p.17: teal-900 `#11606E`, teal-400
  `#60C8D4`, ink `#12201F`, ink-soft `#4B5C5C`, line `#E2E8E7`, surface-alt
  `#F5F8F8`, surface-dark-2 `#0B4A55`; brand navy/ivory/aqua for marketing.
- Type: Instrument Serif for display headings, Manrope for product UI,
  JetBrains Mono for slates — self-hosted (no Google Fonts request).
- Lattice pattern (Freelance's division pattern), frame marks and slate on the
  hero; 10 px controls / 16 px cards; focus = 2 px teal-400 + soft halo.
- Old 3D "wave A" logo and three.js removed (−65 packages).
