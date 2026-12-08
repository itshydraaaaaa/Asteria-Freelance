import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/authz'

export const dynamic = 'force-dynamic'

const httpsUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => {
    try { return new URL(v).protocol === 'https:' } catch { return false }
  }, 'Must be an https:// link')

const csv = (max: number) =>
  z.union([
    z.array(z.string().trim().max(40)).max(max),
    z.string().max(600).transform((v) => v.split(',').map((x) => x.trim()).filter(Boolean).slice(0, max)),
  ])

// Whitelist: role, email, walletBalance, verifiedStatus, rating… can never be
// set from here. Unknown keys are dropped.
const ProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    bio: z.string().trim().max(2000),
    location: z.string().trim().max(120),
    website: z.union([z.literal(''), httpsUrl]),
    image: z.union([z.literal(''), httpsUrl]),
    languages: csv(10),
    skills: csv(25),
    hourlyRate: z.union([
      z.literal('').transform(() => null),
      z.null(),
      z.coerce.number().min(0).max(10000),
    ]),
  })
  .partial()

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    const denied = requireAuth(session)
    if (denied) return denied

    const parsed = ProfileSchema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid profile data', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const updated = await db.user.update({ where: { id: session!.user.id }, data: parsed.data as any })
    if (!updated) return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })

    const u: any = updated
    return NextResponse.json({
      id: u.id, name: u.name, bio: u.bio, skills: u.skills, hourlyRate: u.hourlyRate,
      location: u.location, website: u.website, languages: u.languages, image: u.image,
    })
  } catch (err) {
    console.error('PATCH /api/user/profile:', err)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
