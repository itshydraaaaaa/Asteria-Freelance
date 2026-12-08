import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { creditWallet, debitWallet } from '@/lib/ledger'
import { db } from '@/lib/db'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

const WEBHOOK_TOLERANCE_MS = 5 * 60 * 1000 // 5 minutes

/**
 * Flouci Sandbox Payment Gateway Handler
 * Supports generating payment sessions and verifying webhook notifications with constant-time HMAC & timestamp anti-replay.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, amount, orderId, userId, paymentId, signature, timestamp } = body

    if (action === 'CREATE_PAYMENT') {
      const session = await auth()
      if (!session?.user?.id) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
      }
      const numericAmount = Number(amount)
      if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 20000) {
        return NextResponse.json({ error: 'Valid positive amount required' }, { status: 400 })
      }

      const paymentRef = `flouci_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
      const trackingUrl = `https://sandbox.flouci.com/pay/${paymentRef}`

      return NextResponse.json({
        success: true,
        paymentRef,
        paymentUrl: trackingUrl,
        amount: numericAmount,
        currency: 'TND',
        gateway: 'FLOUCI_SANDBOX',
      }, { status: 200 })
    }

    if (action === 'VERIFY_WEBHOOK') {
      // 1. Anti-Replay Timestamp Validation (Task 2.4)
      const now = Date.now()
      const reqTimestamp = Number(timestamp)

      if (!timestamp || isNaN(reqTimestamp) || Math.abs(now - reqTimestamp) > WEBHOOK_TOLERANCE_MS) {
        return NextResponse.json(
          { error: 'Webhook timestamp expired or out of tolerance window (replay attack prevention).' },
          { status: 400 }
        )
      }

      // 2. Constant-Time HMAC Signature Verification (Task 2.4)
      const secret = process.env.FLOUCI_APP_SECRET
      if (!secret) {
        console.error('CRITICAL: FLOUCI_APP_SECRET is missing from environment')
        return NextResponse.json({ error: 'Webhook service misconfigured' }, { status: 500 })
      }
      const payloadString = `${paymentId}:${amount}:${orderId || ''}:${userId || ''}:${timestamp}`
      const expectedSignature = crypto.createHmac('sha256', secret).update(payloadString).digest('hex')

      if (!signature || typeof signature !== 'string') {
        return NextResponse.json({ error: 'Missing webhook signature' }, { status: 401 })
      }

      const sigBuf = Buffer.from(signature, 'hex')
      const expBuf = Buffer.from(expectedSignature, 'hex')

      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
      }

      if (orderId) {
        const order = await db.order.findUnique({ where: { id: String(orderId) } })
        if (!order) {
          return NextResponse.json({ error: 'Order not found' }, { status: 404 })
        }
        if (Math.abs(Number(order.amount) - Number(amount)) > 0.01) {
          return NextResponse.json({ error: 'Paid amount does not match order amount' }, { status: 400 })
        }
        if (order.status !== 'PENDING') {
          return NextResponse.json({ verified: true, status: 'ALREADY_PROCESSED' }, { status: 200 })
        }
        await db.order.update({
          where: { id: orderId },
          data: { status: 'ACTIVE' },
        })

        await db.auditLog.create({
          data: {
            adminId: 'system',
            adminName: 'Flouci Gateway',
            action: 'ESCROW_FUNDED_FLOUCI',
            targetId: orderId,
            details: `Order #${orderId} escrow successfully funded via Flouci (${amount} TND)`,
          },
        })
      } else if (userId && amount > 0) {
        await creditWallet(userId, Number(amount), 'DEPOSIT', {
          note: `Flouci Sandbox Wallet Deposit (Ref: ${paymentId})`,
          idempotencyKey: `flouci-deposit-${paymentId}`,
        })
      }

      return NextResponse.json({ verified: true, paymentId, status: 'SUCCESS' }, { status: 200 })
    }

    return NextResponse.json({ error: 'Invalid action. Supported: CREATE_PAYMENT, VERIFY_WEBHOOK' }, { status: 400 })
  } catch (err: any) {
    console.error('POST /api/payments/flouci error:', err)
    return NextResponse.json({ error: 'Flouci gateway error' }, { status: 500 })
  }
}
