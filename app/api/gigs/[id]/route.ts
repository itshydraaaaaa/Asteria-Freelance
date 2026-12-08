import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { requireOwnerOrAdmin } from '@/lib/authz'

export const dynamic = 'force-dynamic'

// Only these fields can be changed by the gig owner. rating, reviewCount,
// featured, freelancerId and status are platform-controlled.
const GigUpdateSchema = z
  .object({
    title: z.string().trim().min(5).max(120),
    description: z.string().trim().min(20).max(5000),
    category: z.string().trim().min(2).max(60),
    price: z.coerce.number().positive().max(100000),
    deliveryDays: z.coerce.number().int().min(1).max(365),
    tags: z.union([
      z.array(z.string().trim().max(30)).max(10),
      z.string().max(400).transform((v) => v.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 10)),
    ]),
    image: z.union([z.literal(''), z.string().trim().url().max(2048).refine((u) => u.startsWith('https://'), 'Image must be an https URL')]),
  })
  .partial()

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const gig = await db.gig.findUnique({ where: { id: params.id } })
    if (!gig) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // never leak the freelancer's private columns (email, balance, hash…)
    const f = Array.isArray(gig.freelancer) ? gig.freelancer[0] : gig.freelancer
    const freelancer = f ? { id: f.id, name: f.name, bio: f.bio, image: f.image } : undefined
    return NextResponse.json({ ...gig, freelancer })
  } catch {
    return NextResponse.json({ error: 'Failed to load gig' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    const gig = await db.gig.findUnique({ where: { id: params.id } })
    if (!gig) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // role comes from the database, never from editable auth metadata
    const denied = requireOwnerOrAdmin(session, gig.freelancerId)
    if (denied) return denied

    const parsed = GigUpdateSchema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid gig data', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const updated = await db.gig.update({ where: { id: params.id }, data: parsed.data })
    if (!updated) return NextResponse.json({ error: 'Failed to update gig' }, { status: 500 })
    return NextResponse.json(updated)
  } catch (err) {
    console.error('PATCH /api/gigs/[id]:', err)
    return NextResponse.json({ error: 'Failed to update gig' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    const gig = await db.gig.findUnique({ where: { id: params.id } })
    if (!gig) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const denied = requireOwnerOrAdmin(session, gig.freelancerId)
    if (denied) return denied

    await db.gig.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/gigs/[id]:', err)
    return NextResponse.json({ error: 'Failed to delete gig' }, { status: 500 })
  }
}
