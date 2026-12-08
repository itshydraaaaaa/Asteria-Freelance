import { NextRequest, NextResponse } from 'next/server'
import { gigPackagePrice } from '@/lib/pricing'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { debitWallet, getBalance } from '@/lib/ledger'
import { sendEmail } from '@/lib/email'

/**
 * POST /api/orders — Place a new Escrow Order for a Gig
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'You must be logged in to place an order' }, { status: 401 })
    }

    const buyerId = session.user.id
    const body = await req.json()
    const {
      gigId,
      packageLabel = 'Starter Package',
      amount,
      paymentMode = 'FULL_JOB',
      milestones,
      notes,
    } = body

    if (!gigId) {
      return NextResponse.json({ error: 'Gig ID is required' }, { status: 400 })
    }

    const gig = await db.gig.findUnique({ where: { id: gigId } })
    if (!gig) {
      return NextResponse.json({ error: 'Gig not found' }, { status: 404 })
    }

    const sellerId = gig.freelancerId
    if (buyerId === sellerId) {
      return NextResponse.json({ error: 'You cannot order your own gig' }, { status: 400 })
    }

    // Price is computed on the server from the gig + chosen package.
    // The client-sent `amount` is only used to detect a stale page.
    const orderAmount = gigPackagePrice(Number(gig.price), String(packageLabel))
    if (!orderAmount) {
      return NextResponse.json({ error: 'Invalid package selected' }, { status: 400 })
    }
    if (amount !== undefined && Math.abs(Number(amount) - orderAmount) > 0.01) {
      return NextResponse.json({ error: 'The price has changed. Please refresh the page and try again.' }, { status: 409 })
    }

    let milestonePlan: { title: string; amount: number }[] | null = null
    if (paymentMode === 'MILESTONE') {
      if (!Array.isArray(milestones) || milestones.length < 1 || milestones.length > 10) {
        return NextResponse.json({ error: 'Provide between 1 and 10 milestones' }, { status: 400 })
      }
      milestonePlan = milestones.map((m: any, idx: number) => ({
        title: String(m?.title || `Milestone ${idx + 1}`).slice(0, 120),
        amount: Math.round(Number(m?.amount) * 100) / 100,
      }))
      if (milestonePlan.some((m) => !Number.isFinite(m.amount) || m.amount <= 0)) {
        return NextResponse.json({ error: 'Every milestone needs a positive amount' }, { status: 400 })
      }
      const sum = milestonePlan.reduce((s, m) => s + m.amount, 0)
      if (Math.abs(sum - orderAmount) > 1) {
        return NextResponse.json({ error: `Milestones must add up to ${orderAmount} TND` }, { status: 400 })
      }
    }

    // 0. Enforce strict KYC identity verification for ordering
    const buyer = await db.user.findUnique({ where: { id: buyerId } })
    if (buyer && buyer.verifiedStatus !== 'APPROVED') {
      return NextResponse.json({
        error: 'Identity verification (KYC) is required before placing an order. Please complete verification in Dashboard > Verification to unlock ordering.',
        requiresKyc: true,
      }, { status: 403 })
    }

    // 1. Check buyer wallet balance
    let buyerBalance = 0
    try {
      buyerBalance = await getBalance(buyerId)
    } catch {
      const u = await db.user.findUnique({ where: { id: buyerId } })
      buyerBalance = u?.walletBalance ?? 0
    }

    if (buyerBalance < orderAmount) {
      return NextResponse.json(
        {
          error: `Insufficient wallet balance. You have ${buyerBalance.toFixed(2)} TND, but order total is ${orderAmount.toFixed(2)} TND. Please top up your wallet first.`,
          requiredAmount: orderAmount,
          currentBalance: buyerBalance,
        },
        { status: 402 }
      )
    }

    // 2. Create the Order in database
    const order = await db.order.create({
      data: {
        gigId,
        buyerId,
        sellerId,
        amount: orderAmount,
        status: 'ACTIVE',
      },
    })

    // 3. Debit buyer wallet into escrow
    try {
      await debitWallet(buyerId, orderAmount, 'FUND_ESCROW', {
        orderId: order.id,
        note: `Escrow funded for order #${order.id.slice(0, 8)} (${gig.title} - ${packageLabel})`,
        idempotencyKey: `order-fund-${order.id}`,
      })
    } catch (err: any) {
      // Funding failed (e.g. a concurrent spend emptied the wallet): the order
      // must not stay ACTIVE without money in escrow.
      console.warn(`Escrow funding failed for order ${order.id}: ${err.message}`)
      await db.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } }).catch(() => {})
      return NextResponse.json(
        { error: 'We could not move the funds into escrow. Please check your wallet balance and try again.' },
        { status: 402 }
      )
    }

    // 4. Create milestones if milestone payment mode was chosen
    if (milestonePlan) {
      await Promise.all(
        milestonePlan.map((m, idx: number) =>
          db.milestone.create({
            data: {
              orderId: order.id,
              title: m.title,
              amount: m.amount,
              percentage: Math.round((m.amount / orderAmount) * 100),
              status: idx === 0 ? 'FUNDED' : 'PENDING',
              position: idx + 1,
            },
          })
        )
      )
    } else {
      // Default single milestone representing full project
      await db.milestone.create({
        data: {
          orderId: order.id,
          title: `Full Project: ${gig.title}`,
          amount: orderAmount,
          percentage: 100,
          status: 'FUNDED',
          position: 1,
        },
      })
    }

    // 5. Send notifications
    const seller = await db.user.findUnique({ where: { id: sellerId } })
    if (seller?.email) {
      await sendEmail({
        to: seller.email,
        event: 'ORDER_PLACED',
        data: {
          gigTitle: gig.title,
          amount: orderAmount,
          buyerName: session.user.name ?? 'Client',
          orderId: order.id,
        },
      }).catch(() => {})
    }

    // 6. Log in Audit trail
    await db.auditLog.create({
      data: {
        adminId: session.user.id,
        adminName: session.user.name || 'Client',
        action: 'ORDER_CREATED_ESCROW_FUNDED',
        targetId: order.id,
        details: `Client ${session.user.name} created order for "${gig.title}" (${orderAmount} TND) with ${paymentMode} payment.`,
      },
    })

    return NextResponse.json({
      order,
      orderId: order.id,
      message: `Order #${order.id.slice(0, 8)} created! ${orderAmount} TND has been securely funded in escrow.`,
    }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/orders error:', err)
    return NextResponse.json({ error: err.message || 'Failed to place order' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const { searchParams } = new URL(req.url)
    const roleParam = searchParams.get('role')?.toLowerCase()

    let orders: any[] = []
    if (roleParam === 'buyer') {
      orders = await db.order.findMany({
        where: { buyerId: userId },
        orderBy: { createdAt: 'desc' },
      })
    } else if (roleParam === 'seller') {
      orders = await db.order.findMany({
        where: { sellerId: userId },
        orderBy: { createdAt: 'desc' },
      })
    } else {
      const [buyerOrders, sellerOrders] = await Promise.all([
        db.order.findMany({ where: { buyerId: userId } }),
        db.order.findMany({ where: { sellerId: userId } }),
      ])
      const map = new Map<string, any>()
      buyerOrders.forEach((o: any) => map.set(o.id, o))
      sellerOrders.forEach((o: any) => map.set(o.id, o))
      orders = Array.from(map.values()).sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }

    return NextResponse.json({ orders })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch orders' }, { status: 500 })
  }
}
