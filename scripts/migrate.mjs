// Applies the database schema during `npm run build` (Vercel runs this on every
// deploy). Each file runs once; its name is recorded in "_schema_migrations".
// No DATABASE_URL (local dev, tests): it does nothing.
import { readFileSync } from 'node:fs'
import postgres from 'postgres'

const FILES = [
  'db/00_platform.sql',
  'supabase/schema_fresh.sql',
  'supabase/migrations/20261208000000_security_hardening.sql',
  'db/10_files.sql',
]

const url = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) {
  console.log('[migrate] no DATABASE_URL, skipping')
  process.exit(0)
}

const local = /localhost|127\.0\.0\.1/.test(url)
const sql = postgres(url, { max: 1, prepare: false, ssl: local ? false : 'require', onnotice: () => {} })

try {
  await sql`select pg_advisory_lock(424242)`
  await sql`create table if not exists "_schema_migrations" (name text primary key, applied_at timestamptz not null default now())`
  const done = new Set((await sql`select name from "_schema_migrations"`).map(r => r.name))
  for (const file of FILES) {
    if (done.has(file)) continue
    const text = readFileSync(file, 'utf8')
    await sql.begin(async tx => {
      await tx.unsafe(text)
      await tx`insert into "_schema_migrations" (name) values (${file})`
    })
    console.log(`[migrate] applied ${file}`)
  }
  console.log('[migrate] schema up to date')
} catch (e) {
  console.error('[migrate] failed:', e.message)
  process.exitCode = 1
} finally {
  await sql`select pg_advisory_unlock(424242)`.catch(() => {})
  await sql.end()
}
