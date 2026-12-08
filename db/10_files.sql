-- Private KYC images live in Postgres (never in a public bucket).
create table if not exists "KycFile" (
  id          text primary key default gen_random_uuid()::text,
  "ownerId"   text not null references "User"(id) on delete cascade,
  mime        text not null,
  bytes       bytea not null,
  "createdAt" timestamptz not null default now()
);
create index if not exists kycfile_owner_idx on "KycFile"("ownerId");
alter table "KycFile" enable row level security;
revoke all on "KycFile" from anon, authenticated;
