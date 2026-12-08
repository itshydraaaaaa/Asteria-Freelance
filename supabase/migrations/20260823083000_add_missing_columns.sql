-- ═══════════════════════════════════════════════════════════════════
-- Asteria Complete Security & CRUD Permissions Migration
-- Run this in Supabase Dashboard > SQL Editor > New Query
-- ═══════════════════════════════════════════════════════════════════

-- 1. Ensure all columns exist on all tables
ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "password"       TEXT,
  ADD COLUMN IF NOT EXISTS "verifiedStatus" TEXT NOT NULL DEFAULT 'UNSUBMITTED',
  ADD COLUMN IF NOT EXISTS "rating"         FLOAT NOT NULL DEFAULT 5.0,
  ADD COLUMN IF NOT EXISTS "reviewCount"    INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Gig"
  ADD COLUMN IF NOT EXISTS "status"      TEXT NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS "rating"      FLOAT NOT NULL DEFAULT 5.0,
  ADD COLUMN IF NOT EXISTS "reviewCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "gallery"     TEXT[];

ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "escrowStatus"            TEXT NOT NULL DEFAULT 'HELD',
  ADD COLUMN IF NOT EXISTS "deliveryNote"            TEXT,
  ADD COLUMN IF NOT EXISTS "disputeReason"           TEXT,
  ADD COLUMN IF NOT EXISTS "requiresSecondApproval"  BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "updatedAt"               TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE "Message"
  ADD COLUMN IF NOT EXISTS "receiverId"  TEXT,
  ADD COLUMN IF NOT EXISTS "msgType"     TEXT NOT NULL DEFAULT 'TEXT',
  ADD COLUMN IF NOT EXISTS "offerData"   JSONB,
  ADD COLUMN IF NOT EXISTS "isRead"      BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Notification"
  ADD COLUMN IF NOT EXISTS "link"   TEXT,
  ADD COLUMN IF NOT EXISTS "isRead" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Proposal"
  ADD COLUMN IF NOT EXISTS "deliveryDays" INTEGER NOT NULL DEFAULT 3;

ALTER TABLE "Review"
  ADD COLUMN IF NOT EXISTS "authorId" TEXT,
  ADD COLUMN IF NOT EXISTS "orderId"  TEXT;

ALTER TABLE "Verification"
  ADD COLUMN IF NOT EXISTS "fullName"        TEXT,
  ADD COLUMN IF NOT EXISTS "dob"             TEXT,
  ADD COLUMN IF NOT EXISTS "country"         TEXT,
  ADD COLUMN IF NOT EXISTS "documentType"    TEXT,
  ADD COLUMN IF NOT EXISTS "documentNumber"  TEXT,
  ADD COLUMN IF NOT EXISTS "idFrontPath"     TEXT,
  ADD COLUMN IF NOT EXISTS "idBackPath"      TEXT,
  ADD COLUMN IF NOT EXISTS "selfiePath"      TEXT,
  ADD COLUMN IF NOT EXISTS "idFrontUrl"      TEXT,
  ADD COLUMN IF NOT EXISTS "idBackUrl"       TEXT,
  ADD COLUMN IF NOT EXISTS "selfieUrl"       TEXT,
  ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT,
  ADD COLUMN IF NOT EXISTS "reviewedBy"      TEXT,
  ADD COLUMN IF NOT EXISTS "reviewedAt"      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "submittedAt"     TIMESTAMPTZ DEFAULT now();

CREATE TABLE IF NOT EXISTS "Milestone" (
  "id"         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "orderId"    UUID NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "title"      TEXT NOT NULL,
  "percentage" INTEGER NOT NULL DEFAULT 100,
  "amount"     FLOAT NOT NULL DEFAULT 0,
  "status"     TEXT NOT NULL DEFAULT 'PENDING',
  "position"   INTEGER NOT NULL DEFAULT 0,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id"        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "adminId"   TEXT NOT NULL,
  "adminName" TEXT NOT NULL DEFAULT '',
  "action"    TEXT NOT NULL,
  "targetId"  TEXT,
  "details"   TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════
-- 2. Enable RLS
-- ═══════════════════════════════════════════════════════════════════
ALTER TABLE "User"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Gig"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Job"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Proposal"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Message"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Milestone"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog"     ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════════
-- 3. (REMOVED 8 Dec 2026) This section used to create "allow_all_*"
--    policies FOR ALL TO anon, authenticated USING (true) on every table,
--    which gave the public anon key full read/write access to the database.
--    Access rules now live in 20261208000000_security_hardening.sql.
-- ═══════════════════════════════════════════════════════════════════
