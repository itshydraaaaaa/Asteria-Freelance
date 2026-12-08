-- ═══════════════════════════════════════════════════════════════════════════
-- Asteria Freelance · fresh database (8 Dec 2026)
--
-- One script for a brand-new Supabase project. It creates every table the app
-- uses (lib/db.ts, lib/ledger.ts, lib/rateLimit.ts, lib/idempotency.ts) with
-- the exact column names the code reads and writes, then locks everything
-- down. Run 20261208000000_security_hardening.sql right after it.
--
-- Access model: the browser never writes. Every write goes through the
-- Next.js server with SUPABASE_SERVICE_ROLE_KEY. The browser (anon key) can
-- only read public catalogue data (gigs, jobs, reviews, public profile fields).
-- IDs are TEXT because the app mixes Supabase auth UUIDs and prefixed ids
-- (gig_…, ord_…, job_…).
-- ═══════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ── Users ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."User" (
  "id"             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "email"          TEXT UNIQUE,
  "name"           TEXT NOT NULL DEFAULT 'User',
  "role"           TEXT NOT NULL DEFAULT 'CLIENT' CHECK ("role" IN ('CLIENT', 'FREELANCER', 'ADMIN')),
  "password"       TEXT,                  -- legacy, always NULL (hashes live in password_hash)
  "password_hash"  TEXT,
  "image"          TEXT,
  "bio"            TEXT DEFAULT '',
  "skills"         TEXT[] DEFAULT '{}',
  "languages"      TEXT[] DEFAULT '{}',
  "hourlyRate"     NUMERIC(10,2),
  "location"       TEXT,
  "website"        TEXT,
  "settings"       JSONB DEFAULT '{}'::jsonb,
  "walletBalance"  NUMERIC(14,2) NOT NULL DEFAULT 0,
  "verifiedStatus" TEXT NOT NULL DEFAULT 'UNSUBMITTED'
                   CHECK ("verifiedStatus" IN ('UNSUBMITTED', 'PENDING', 'APPROVED', 'REJECTED', 'BANNED')),
  "rating"         NUMERIC(3,2) NOT NULL DEFAULT 5.0,
  "reviewCount"    INTEGER NOT NULL DEFAULT 0,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_role_idx ON public."User" ("role");

-- ── Gigs (services) ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."Gig" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "title"        TEXT NOT NULL,
  "description"  TEXT NOT NULL DEFAULT '',
  "category"     TEXT NOT NULL DEFAULT 'Other',
  "price"        NUMERIC(12,2) NOT NULL CHECK ("price" > 0),
  "deliveryDays" INTEGER NOT NULL DEFAULT 3,
  "tags"         TEXT[] DEFAULT '{}',
  "image"        TEXT,
  "gallery"      TEXT[] DEFAULT '{}',
  "freelancerId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE,
  "featured"     BOOLEAN NOT NULL DEFAULT false,
  "status"       TEXT NOT NULL DEFAULT 'ACTIVE',
  "rating"       NUMERIC(3,2) NOT NULL DEFAULT 5.0,
  "reviewCount"  INTEGER NOT NULL DEFAULT 0,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gig_freelancer_idx ON public."Gig" ("freelancerId");
CREATE INDEX IF NOT EXISTS gig_category_idx ON public."Gig" ("category");

-- ── Jobs & proposals ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."Job" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "title"        TEXT NOT NULL,
  "description"  TEXT NOT NULL DEFAULT '',
  "category"     TEXT NOT NULL DEFAULT 'Other',
  "budget"       NUMERIC(12,2) NOT NULL DEFAULT 0,
  "deliveryDays" INTEGER NOT NULL DEFAULT 7,
  "skills"       TEXT[] DEFAULT '{}',
  "status"       TEXT NOT NULL DEFAULT 'OPEN' CHECK ("status" IN ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CLOSED')),
  "clientId"     TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_client_idx ON public."Job" ("clientId");

CREATE TABLE IF NOT EXISTS public."Proposal" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "jobId"        TEXT NOT NULL REFERENCES public."Job"("id") ON DELETE CASCADE,
  "freelancerId" TEXT NOT NULL REFERENCES public."User"("id") ON DELETE CASCADE,
  "coverLetter"  TEXT NOT NULL DEFAULT '',
  "price"        NUMERIC(12,2) NOT NULL DEFAULT 0,
  "deliveryDays" INTEGER NOT NULL DEFAULT 3,
  "status"       TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS proposal_job_idx ON public."Proposal" ("jobId");
CREATE INDEX IF NOT EXISTS proposal_freelancer_idx ON public."Proposal" ("freelancerId");

-- ── Orders, milestones, reviews ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."Order" (
  "id"                     TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "gigId"                  TEXT REFERENCES public."Gig"("id") ON DELETE SET NULL,
  "buyerId"                TEXT NOT NULL REFERENCES public."User"("id"),
  "sellerId"               TEXT NOT NULL REFERENCES public."User"("id"),
  "amount"                 NUMERIC(14,2) NOT NULL CHECK ("amount" > 0),
  "status"                 TEXT NOT NULL DEFAULT 'ACTIVE',
  "escrowStatus"           TEXT NOT NULL DEFAULT 'HELD',
  "deliveryNote"           TEXT,
  "disputeReason"          TEXT,
  "requiresSecondApproval" BOOLEAN NOT NULL DEFAULT false,
  "createdAt"              TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_buyer_idx ON public."Order" ("buyerId");
CREATE INDEX IF NOT EXISTS order_seller_idx ON public."Order" ("sellerId");

CREATE TABLE IF NOT EXISTS public."Milestone" (
  "id"         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "orderId"    TEXT NOT NULL REFERENCES public."Order"("id") ON DELETE CASCADE,
  "title"      TEXT NOT NULL,
  "percentage" INTEGER NOT NULL DEFAULT 100,
  "amount"     NUMERIC(14,2) NOT NULL DEFAULT 0,
  "status"     TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'FUNDED', 'SUBMITTED', 'RELEASED')),
  "position"   INTEGER NOT NULL DEFAULT 0,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS milestone_order_idx ON public."Milestone" ("orderId");

CREATE TABLE IF NOT EXISTS public."Review" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "gigId"        TEXT,
  "orderId"      TEXT,
  "authorId"     TEXT REFERENCES public."User"("id") ON DELETE SET NULL,
  "freelancerId" TEXT REFERENCES public."User"("id") ON DELETE CASCADE,
  "rating"       NUMERIC(2,1) NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "comment"      TEXT,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS review_freelancer_idx ON public."Review" ("freelancerId");

-- ── KYC, reports, audit ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."Verification" (
  "id"              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"          TEXT NOT NULL UNIQUE REFERENCES public."User"("id") ON DELETE CASCADE,
  "fullName"        TEXT,
  "dob"             TEXT,
  "country"         TEXT,
  "documentType"    TEXT,
  "documentNumber"  TEXT,
  "idFrontPath"     TEXT,
  "idBackPath"      TEXT,
  "selfiePath"      TEXT,
  "idFrontUrl"      TEXT,
  "idBackUrl"       TEXT,
  "selfieUrl"       TEXT,
  "status"          TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED')),
  "rejectionReason" TEXT,
  "reviewedBy"      TEXT,
  "reviewedAt"      TIMESTAMPTZ,
  "submittedAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."Report" (
  "id"               TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "reporterId"       TEXT,
  "reporterName"     TEXT,
  "targetType"       TEXT,
  "targetId"         TEXT,
  "targetTitle"      TEXT,
  "orderId"          TEXT,
  "reason"           TEXT NOT NULL DEFAULT 'DISPUTE',
  "description"      TEXT DEFAULT '',
  "status"           TEXT NOT NULL DEFAULT 'UNRESOLVED',
  "resolutionAction" TEXT,
  "resolutionNotes"  TEXT,
  "resolvedBy"       TEXT,
  "resolvedAt"       TIMESTAMPTZ,
  "createdAt"        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."AuditLog" (
  "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "adminId"   TEXT NOT NULL,
  "adminName" TEXT NOT NULL DEFAULT '',
  "action"    TEXT NOT NULL,
  "targetId"  TEXT,
  "details"   TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auditlog_created_idx ON public."AuditLog" ("createdAt" DESC);

-- ── Messaging & notifications ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."Conversation" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "participant1" TEXT NOT NULL,
  "participant2" TEXT NOT NULL,
  "lastMessage"  TEXT DEFAULT '',
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS conversation_p1_idx ON public."Conversation" ("participant1");
CREATE INDEX IF NOT EXISTS conversation_p2_idx ON public."Conversation" ("participant2");

CREATE TABLE IF NOT EXISTS public."Message" (
  "id"             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "conversationId" TEXT REFERENCES public."Conversation"("id") ON DELETE CASCADE,
  "senderId"       TEXT NOT NULL,
  "receiverId"     TEXT,
  "content"        TEXT NOT NULL DEFAULT '',
  "msgType"        TEXT NOT NULL DEFAULT 'TEXT',
  "offerData"      JSONB,
  "isRead"         BOOLEAN NOT NULL DEFAULT false,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS message_sender_idx ON public."Message" ("senderId");
CREATE INDEX IF NOT EXISTS message_receiver_idx ON public."Message" ("receiverId");

CREATE TABLE IF NOT EXISTS public."Notification" (
  "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"    TEXT NOT NULL,
  "title"     TEXT NOT NULL,
  "message"   TEXT NOT NULL DEFAULT '',
  "type"      TEXT NOT NULL DEFAULT 'SYSTEM',
  "link"      TEXT,
  "isRead"    BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notification_user_idx ON public."Notification" ("userId", "createdAt" DESC);

-- ── Money: withdrawals (ledger + RPCs come from the hardening migration) ──
CREATE TABLE IF NOT EXISTS public.withdrawals (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id         TEXT NOT NULL,
  amount          NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  method          TEXT NOT NULL DEFAULT 'BANK_RIB',
  account_details TEXT,
  status          TEXT NOT NULL DEFAULT 'PENDING',
  admin_notes     TEXT,
  reviewed_by     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS withdrawals_user_idx ON public.withdrawals (user_id);

-- ── Platform plumbing ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.rate_limit_log (
  id         BIGSERIAL PRIMARY KEY,
  user_id    TEXT NOT NULL,
  endpoint   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_limit_lookup_idx ON public.rate_limit_log (user_id, endpoint, created_at DESC);

CREATE TABLE IF NOT EXISTS public.idempotency_keys (
  key        TEXT PRIMARY KEY,
  endpoint   TEXT NOT NULL,
  user_id    TEXT,
  response   JSONB NOT NULL DEFAULT '{}'::jsonb,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.processed_requests (
  idempotency_key TEXT PRIMARY KEY,
  endpoint        TEXT NOT NULL,
  user_id         TEXT,
  result          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Read policies for signed-in users (server bypasses RLS) ────────────────
ALTER TABLE public."Order"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Milestone"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Proposal"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Message"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Conversation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals    ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_party_read ON public."Order";
CREATE POLICY order_party_read ON public."Order" FOR SELECT TO authenticated
  USING (auth.uid()::text IN ("buyerId", "sellerId"));

DROP POLICY IF EXISTS milestone_party_read ON public."Milestone";
CREATE POLICY milestone_party_read ON public."Milestone" FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public."Order" o WHERE o."id" = "orderId" AND auth.uid()::text IN (o."buyerId", o."sellerId")));

DROP POLICY IF EXISTS proposal_party_read ON public."Proposal";
CREATE POLICY proposal_party_read ON public."Proposal" FOR SELECT TO authenticated
  USING (auth.uid()::text = "freelancerId"
         OR EXISTS (SELECT 1 FROM public."Job" j WHERE j."id" = "jobId" AND j."clientId" = auth.uid()::text));

DROP POLICY IF EXISTS verification_self_read ON public."Verification";
CREATE POLICY verification_self_read ON public."Verification" FOR SELECT TO authenticated
  USING (auth.uid()::text = "userId");

DROP POLICY IF EXISTS message_party_read ON public."Message";
CREATE POLICY message_party_read ON public."Message" FOR SELECT TO authenticated
  USING (auth.uid()::text IN ("senderId", "receiverId"));

DROP POLICY IF EXISTS notification_self_read ON public."Notification";
CREATE POLICY notification_self_read ON public."Notification" FOR SELECT TO authenticated
  USING (auth.uid()::text = "userId");

DROP POLICY IF EXISTS conversation_party_read ON public."Conversation";
CREATE POLICY conversation_party_read ON public."Conversation" FOR SELECT TO authenticated
  USING (auth.uid()::text IN ("participant1", "participant2"));

DROP POLICY IF EXISTS withdrawals_self_read ON public.withdrawals;
CREATE POLICY withdrawals_self_read ON public.withdrawals FOR SELECT TO authenticated
  USING (auth.uid()::text = user_id);

-- ── Storage buckets ────────────────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NULL THEN RETURN; END IF;
  -- private KYC documents
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES ('kyc-documents', 'kyc-documents', false, 10485760, ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
  ON CONFLICT (id) DO UPDATE SET public = false;
  -- public gig images and avatars (uploaded by the server only)
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES ('gigs', 'gigs', true, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
         ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg','image/png','image/webp','image/gif'])
  ON CONFLICT (id) DO NOTHING;
END $$;

-- Now run supabase/migrations/20261208000000_security_hardening.sql

-- ════════ PART 2: security hardening ════════
-- ═══════════════════════════════════════════════════════════════════════════
-- Asteria Freelance · Security & data-integrity hardening (8 Dec 2026)
--
-- Why this exists
--   * 20260823083000_add_missing_columns.sql sorts AFTER 005 and re-created
--     "allow_all_*" policies (FOR ALL TO anon USING (true)) on every table, so
--     anyone holding the public anon key could read/write users, orders,
--     verifications, messages and audit logs straight through the REST API.
--   * "users_public_read" + "users_self_update" exposed e-mails, password
--     hashes and balances, and let a signed-in user UPDATE their own
--     "walletBalance" and "role".
--   * SECURITY DEFINER wallet functions were executable by PUBLIC/anon.
--   * credit_wallet/debit_wallet wrote to the legacy users/wallet_transactions
--     tables, not to "User", so every call failed and the app silently used a
--     non-atomic fallback (double-spend risk).
--   * Some passwords were stored in plaintext in "User".password.
--
-- What it does (idempotent: safe to run more than once)
--   1. Drops every wide-open write policy in schema public.
--   2. Enables RLS on every public table.
--   3. Browser roles (anon / authenticated) lose all write privileges; all
--      writes go through the Next.js server using the service-role key.
--      Public catalogue tables stay readable; "User" exposes safe columns only.
--   4. Hashes any plaintext passwords with bcrypt and clears the column.
--   5. New canonical ledger: "WalletLedger" + atomic credit/debit/escrow RPCs
--      working on "User"."walletBalance" with row locks.
--   6. Locks down every SECURITY DEFINER function to service_role and pins
--      search_path.
--
-- Run: Supabase Dashboard → SQL Editor → paste → Run
--      (or `supabase db push` from the repo).
-- REQUIRED: SUPABASE_SERVICE_ROLE_KEY must be set in Vercel, otherwise the
--           server can no longer write.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── 1. Drop wide-open policies ─────────────────────────────────────────────
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (
        policyname LIKE 'allow_all_%'
        OR policyname ILIKE 'Allow all operations%'
        OR (cmd IN ('ALL', 'INSERT', 'UPDATE', 'DELETE') AND (qual = 'true' OR with_check = 'true'))
        OR policyname = 'users_public_read'
        OR policyname = 'users_self_update'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

-- ── 2. RLS on every table ──────────────────────────────────────────────────
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;

-- ── 3. Privileges for browser roles ────────────────────────────────────────
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE SELECT ON ALL TABLES IN SCHEMA public FROM anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon, authenticated;

-- Views run with their owner's rights by default and skip RLS: close them.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT viewname FROM pg_views WHERE schemaname = 'public' LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', r.viewname);
    BEGIN
      EXECUTE format('ALTER VIEW public.%I SET (security_invoker = true)', r.viewname);
    EXCEPTION WHEN others THEN NULL;
    END;
  END LOOP;
END $$;

-- Public catalogue: readable by everyone (RLS policies still apply).
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['Gig', 'Job', 'Review'] LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', lower(t) || '_public_read', t);
      EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true)', lower(t) || '_public_read', t);
    END IF;
  END LOOP;
END $$;

-- "User": only non-sensitive columns are readable from the browser.
DO $$
DECLARE cols text;
BEGIN
  IF to_regclass('public."User"') IS NULL THEN RETURN; END IF;

  REVOKE ALL ON public."User" FROM anon, authenticated;

  SELECT string_agg(format('%I', column_name), ', ')
    INTO cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'User'
    AND column_name NOT IN (
      'email', 'password', 'password_hash', 'walletBalance', 'phone',
      'stripeCustomerId', 'dob', 'address', 'documentNumber', 'status'
    );

  IF cols IS NOT NULL THEN
    EXECUTE format('GRANT SELECT (%s) ON public."User" TO anon, authenticated', cols);
  END IF;

  DROP POLICY IF EXISTS "user_public_profile_read" ON public."User";
  CREATE POLICY "user_public_profile_read" ON public."User"
    FOR SELECT TO anon, authenticated USING (true);
END $$;

-- ── 4. Passwords: bcrypt only ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

DO $$
DECLARE crypto_schema text;
BEGIN
  IF to_regclass('public."User"') IS NULL THEN RETURN; END IF;

  ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS password_hash TEXT;

  -- pgcrypto lives in "extensions" on Supabase, but may be elsewhere
  SELECT n.nspname INTO crypto_schema
    FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace
   WHERE e.extname = 'pgcrypto';

  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = 'User' AND column_name = 'password') THEN
    -- already-bcrypt values move to password_hash
    UPDATE public."User" SET password_hash = password
     WHERE password_hash IS NULL AND password ~ '^\$2[aby]\$';
    -- plaintext values are hashed in place (pgcrypto bf = bcrypt, read by bcryptjs)
    EXECUTE format(
      'UPDATE public."User" SET password_hash = %1$I.crypt(password, %1$I.gen_salt(''bf'', 12))
        WHERE password_hash IS NULL AND password IS NOT NULL AND password <> ''''',
      crypto_schema);
    -- nothing readable stays behind
    UPDATE public."User" SET password = NULL WHERE password IS NOT NULL;
  END IF;
END $$;

-- ── 5. Canonical wallet ledger ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public."WalletLedger" (
  id                    TEXT PRIMARY KEY DEFAULT ('wl_' || replace(gen_random_uuid()::text, '-', '')),
  user_id               TEXT NOT NULL,
  order_id              TEXT,
  milestone_id          TEXT,
  type                  TEXT NOT NULL CHECK (type IN
                          ('DEPOSIT','FUND_ESCROW','RELEASE','REFUND','PLATFORM_FEE','WITHDRAWAL','ADJUSTMENT')),
  amount                NUMERIC(14,2) NOT NULL,
  balance_after         NUMERIC(14,2) NOT NULL,
  note                  TEXT,
  idempotency_key       TEXT UNIQUE,
  exchange_rate_applied NUMERIC,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wallet_ledger_user_idx  ON public."WalletLedger" (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS wallet_ledger_order_idx ON public."WalletLedger" (order_id);

ALTER TABLE public."WalletLedger" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."WalletLedger" FROM anon, authenticated;
GRANT SELECT ON public."WalletLedger" TO authenticated;
DROP POLICY IF EXISTS "wallet_ledger_self_read" ON public."WalletLedger";
CREATE POLICY "wallet_ledger_self_read" ON public."WalletLedger"
  FOR SELECT TO authenticated USING (user_id = auth.uid()::text);

-- Balances can never go negative (NOT VALID: existing rows are reported, not blocked)
DO $$
BEGIN
  IF to_regclass('public."User"') IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_wallet_non_negative') THEN
    ALTER TABLE public."User"
      ADD CONSTRAINT user_wallet_non_negative CHECK ("walletBalance" >= 0) NOT VALID;
  END IF;
END $$;

-- Platform treasury account used by the code (lib/ledger.ts)
DO $$
BEGIN
  INSERT INTO public."User" (id, email, name, role, "walletBalance", "verifiedStatus")
  VALUES ('00000000-0000-4000-8000-000000000000', 'treasury@asteria.local',
          'Asteria Platform Reserve', 'ADMIN', 0, 'APPROVED')
  ON CONFLICT (id) DO NOTHING;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'Treasury row not inserted: %', SQLERRM;
END $$;

-- Old uuid-typed functions point at the legacy tables: replace them.
DROP FUNCTION IF EXISTS public.credit_wallet(uuid, numeric, text, uuid, uuid, text, text);
DROP FUNCTION IF EXISTS public.debit_wallet(uuid, numeric, text, uuid, uuid, text, text);

CREATE OR REPLACE FUNCTION public.ledger_apply(
  p_user_id         TEXT,
  p_delta           NUMERIC,
  p_type            TEXT,
  p_order_id        TEXT DEFAULT NULL,
  p_milestone_id    TEXT DEFAULT NULL,
  p_note            TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_balance NUMERIC;
  v_row     "WalletLedger";
BEGIN
  -- serialise every mutation for this user
  SELECT COALESCE("walletBalance", 0) INTO v_balance
    FROM "User" WHERE id::text = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND: %', p_user_id;
  END IF;

  -- idempotency is checked under the lock so retries never double-apply
  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_row FROM "WalletLedger" WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN RETURN to_jsonb(v_row); END IF;
  END IF;

  IF v_balance + p_delta < 0 THEN
    RAISE EXCEPTION 'INSUFFICIENT_FUNDS: balance % TND, requested % TND', v_balance, -p_delta;
  END IF;

  v_balance := round(v_balance + p_delta, 2);
  UPDATE "User" SET "walletBalance" = v_balance WHERE id::text = p_user_id;

  INSERT INTO "WalletLedger" (user_id, order_id, milestone_id, type, amount, balance_after, note, idempotency_key)
  VALUES (p_user_id, p_order_id, p_milestone_id, p_type, round(p_delta, 2), v_balance, p_note, p_idempotency_key)
  RETURNING * INTO v_row;

  RETURN to_jsonb(v_row);
END $$;

CREATE OR REPLACE FUNCTION public.credit_wallet(
  p_user_id TEXT, p_amount NUMERIC, p_type TEXT,
  p_order_id TEXT DEFAULT NULL, p_milestone_id TEXT DEFAULT NULL,
  p_note TEXT DEFAULT NULL, p_idempotency_key TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;
  RETURN ledger_apply(p_user_id, p_amount, p_type, p_order_id, p_milestone_id, p_note, p_idempotency_key);
END $$;

CREATE OR REPLACE FUNCTION public.debit_wallet(
  p_user_id TEXT, p_amount NUMERIC, p_type TEXT,
  p_order_id TEXT DEFAULT NULL, p_milestone_id TEXT DEFAULT NULL,
  p_note TEXT DEFAULT NULL, p_idempotency_key TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;
  RETURN ledger_apply(p_user_id, -p_amount, p_type, p_order_id, p_milestone_id, p_note, p_idempotency_key);
END $$;

CREATE OR REPLACE FUNCTION public.execute_escrow_release(
  p_order_id  TEXT,
  p_caller_id TEXT
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_buyer   TEXT;
  v_seller  TEXT;
  v_amount  NUMERIC;
  v_status  TEXT;
  v_escrow  TEXT;
  v_fee     NUMERIC;
  v_payout  NUMERIC;
  v_treasury CONSTANT TEXT := '00000000-0000-4000-8000-000000000000';
BEGIN
  SELECT "buyerId"::text, "sellerId"::text, amount, status, "escrowStatus"
    INTO v_buyer, v_seller, v_amount, v_status, v_escrow
    FROM "Order" WHERE id::text = p_order_id FOR UPDATE;

  IF v_buyer IS NULL THEN RAISE EXCEPTION 'ORDER_NOT_FOUND: %', p_order_id; END IF;
  IF v_status NOT IN ('ACTIVE', 'DELIVERED', 'IN_PROGRESS') THEN
    RAISE EXCEPTION 'INVALID_STATE: cannot release escrow for order in % status', v_status;
  END IF;
  IF v_escrow = 'RELEASED' THEN RAISE EXCEPTION 'ALREADY_RELEASED: %', p_order_id; END IF;

  IF p_caller_id IS DISTINCT FROM v_buyer
     AND p_caller_id IS DISTINCT FROM v_treasury
     AND NOT EXISTS (SELECT 1 FROM "User" WHERE id::text = p_caller_id AND role = 'ADMIN') THEN
    RAISE EXCEPTION 'UNAUTHORIZED: only the buyer or an admin can release escrow';
  END IF;

  v_fee    := round(v_amount * 0.12, 2);
  v_payout := round(v_amount, 2) - v_fee;

  PERFORM ledger_apply(v_seller,   v_payout, 'RELEASE',      p_order_id, NULL,
                       'Escrow payout for order #' || p_order_id, 'release-' || p_order_id || '-seller');
  PERFORM ledger_apply(v_treasury, v_fee,    'PLATFORM_FEE', p_order_id, NULL,
                       '12% platform commission for order #' || p_order_id, 'release-' || p_order_id || '-platform');

  UPDATE "Order" SET status = 'COMPLETED', "escrowStatus" = 'RELEASED' WHERE id::text = p_order_id;

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'total_amount', v_amount,
                            'seller_payout', v_payout, 'platform_fee', v_fee);
END $$;

-- ── 6. Lock down every SECURITY DEFINER function ───────────────────────────
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prosecdef AND p.prorettype <> 'trigger'::regtype
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig);
    EXECUTE format('ALTER FUNCTION %s SET search_path = public, pg_temp', r.sig);
  END LOOP;
END $$;

-- ── 7. KYC storage: admin check against the live "User" table ──────────────
DO $$
BEGIN
  IF to_regclass('storage.objects') IS NULL THEN RETURN; END IF;
  DROP POLICY IF EXISTS "Users can view their own KYC docs" ON storage.objects;
  CREATE POLICY "Users can view their own KYC docs" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'kyc-documents'
      AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR EXISTS (SELECT 1 FROM public."User" u WHERE u.id::text = auth.uid()::text AND u.role = 'ADMIN')
      )
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- After running, review (read-only) — anon could write to these tables before:
--   SELECT id, email, role, "createdAt" FROM "User" WHERE role = 'ADMIN';
--   SELECT id, name, "walletBalance" FROM "User" ORDER BY "walletBalance" DESC LIMIT 20;
--   SELECT id, "userId", status FROM "Verification" WHERE status = 'APPROVED';
-- Demote or correct anything you do not recognise.
-- ═══════════════════════════════════════════════════════════════════════════
