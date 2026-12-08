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
