import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { hasPostgres, sql } from '@/lib/pg/client'

export const dynamic = 'force-dynamic'

// Serves a private KYC image to its owner or to an admin. Nobody else, and
// never cached by a shared cache.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  if (!hasPostgres()) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const rows = await sql()`select "ownerId", mime, bytes from "KycFile" where id = ${params.id} limit 1`
  const file = rows[0]
  if (!file) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const isAdmin = session.user.role === 'ADMIN'
  if (!isAdmin && file.ownerId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(new Uint8Array(file.bytes as Buffer), {
    headers: {
      'Content-Type': String(file.mime),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
