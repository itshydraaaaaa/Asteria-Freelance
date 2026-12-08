/**
 * Regression tests for the 8 Dec 2026 security pass.
 */
import bcrypt from 'bcryptjs'
import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth'
import { register, login } from '@/app/actions/auth'
import { gigPackagePrice } from '@/lib/pricing'
import { POST as createOrder } from '@/app/api/orders/route'
import { PATCH as patchProfile } from '@/app/api/user/profile/route'
import { PATCH as patchGig } from '@/app/api/gigs/[id]/route'

jest.mock('next/headers', () => ({
  cookies: jest.fn(() => ({ get: jest.fn(), set: jest.fn(), delete: jest.fn() })),
  headers: jest.fn(() => new Map([['x-forwarded-for', '10.0.0.1']])),
}))
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }))
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hmac-signing'

jest.mock('@/lib/auth', () => {
  const original = jest.requireActual('@/lib/auth')
  return { ...original, auth: jest.fn() }
})

const json = (url: string, body: any, method = 'POST') =>
  new NextRequest(url, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })

function form(fields: Record<string, string>) {
  const f = new FormData()
  Object.entries(fields).forEach(([k, v]) => f.set(k, v))
  return f
}

describe('Security hardening (Dec 2026)', () => {
  it('register refuses to create an ADMIN account', async () => {
    const res = await register(form({ email: 'evil@test.tn', password: 'longenough1', name: 'Evil', role: 'ADMIN' }))
    expect(res.error).toBeDefined()
    expect(await db.user.findUnique({ where: { email: 'evil@test.tn' } })).toBeNull()
  })

  it('register gives new clients a zero balance and stores only a bcrypt hash', async () => {
    const res = await register(form({ email: 'newclient@test.tn', password: 'longenough1', name: 'New Client', role: 'CLIENT' }))
    expect(res.success).toBe(true)
    const u: any = await db.user.findUnique({ where: { email: 'newclient@test.tn' }, withSecret: true })
    expect(u.walletBalance).toBe(0)
    expect(u.password).toMatch(/^\$2[aby]\$/)
  })

  it('user lookups never return the password hash unless asked', async () => {
    const u: any = await db.user.findUnique({ where: { email: 'newclient@test.tn' } })
    expect(u.password).toBeUndefined()
    expect(u.password_hash).toBeUndefined()
  })

  it('login rejects a plaintext stored password', async () => {
    await db.user.create({
      data: { id: 'plain-user', email: 'plain@test.tn', name: 'Plain', role: 'CLIENT', walletBalance: 0, password: 'secret123' } as any,
    })
    const res = await login(form({ email: 'plain@test.tn', password: 'secret123' }))
    expect(res.error).toBeDefined()
  })

  it('login accepts a bcrypt password', async () => {
    const hash = await bcrypt.hash('correct-horse', 4)
    await db.user.create({
      data: { id: 'hash-user', email: 'hash@test.tn', name: 'Hash', role: 'CLIENT', walletBalance: 0, password_hash: hash } as any,
    })
    const res = await login(form({ email: 'hash@test.tn', password: 'correct-horse' }))
    expect(res.success).toBe(true)
  })

  it('package prices are computed on the server', () => {
    expect(gigPackagePrice(100, 'Starter Package')).toBe(100)
    expect(gigPackagePrice(100, 'Standard Package')).toBe(160)
    expect(gigPackagePrice(100, 'Complete Suite')).toBe(240)
    expect(gigPackagePrice(100, 'Free Package')).toBeNull()
  })

  describe('orders & profile', () => {
    const BUYER = 'sec-buyer'
    const SELLER = 'sec-seller'
    let gigId = ''

    beforeAll(async () => {
      await db.user.create({ data: { id: BUYER, name: 'Buyer', email: 'b@sec.tn', role: 'CLIENT', walletBalance: 1000, verifiedStatus: 'APPROVED' } as any })
      await db.user.create({ data: { id: SELLER, name: 'Seller', email: 's@sec.tn', role: 'FREELANCER', walletBalance: 0, verifiedStatus: 'APPROVED' } as any })
      const gig = await db.gig.create({ data: { title: 'Logo design for startups', description: 'x'.repeat(30), category: 'Design', price: 450, deliveryDays: 5, tags: [], freelancerId: SELLER } })
      gigId = gig.id
    })

    beforeEach(() => {
      ;(auth as jest.Mock).mockResolvedValue({ user: { id: BUYER, role: 'CLIENT', name: 'Buyer', email: 'b@sec.tn' } })
    })

    it('a buyer cannot set their own order price', async () => {
      const res = await createOrder(json('http://localhost/api/orders', { gigId, packageLabel: 'Starter Package', amount: 1 }))
      expect(res.status).toBe(409)
    })

    it('profile updates cannot touch role or balance', async () => {
      const res = await patchProfile(json('http://localhost/api/user/profile', { name: 'Buyer Renamed', role: 'ADMIN', walletBalance: 999999 }, 'PATCH'))
      expect(res.status).toBe(200)
      const u: any = await db.user.findUnique({ where: { id: BUYER } })
      expect(u.role).toBe('CLIENT')
      expect(u.walletBalance).toBe(1000)
    })

    it('profile rejects javascript: links', async () => {
      const res = await patchProfile(json('http://localhost/api/user/profile', { website: 'javascript:alert(1)' }, 'PATCH'))
      expect(res.status).toBe(400)
    })

    it('only the owner can edit a gig', async () => {
      const res = await patchGig(json(`http://localhost/api/gigs/${gigId}`, { price: 1 }, 'PATCH'), { params: { id: gigId } })
      expect(res.status).toBe(403)
    })
  })
})
