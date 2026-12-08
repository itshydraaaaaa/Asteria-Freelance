import { auth } from '@/lib/auth'
import { db }   from '@/lib/db'
import { redirect, notFound } from 'next/navigation'
import { GigEditForm } from '@/components/dashboard/GigEditForm'

export default async function GigEditPage({ params }: { params: { id: string } }) {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) redirect('/login')

  let gig: any = null
  try {
    gig = await db.gig.findUnique({ where: { id: params.id } })
  } catch (err) {}

  if (!gig) {
    notFound()
  }

  // Only the owner (or an admin) may open the editor
  if (gig.freelancerId !== userId && session?.user?.role !== 'ADMIN') {
    redirect('/dashboard/gigs')
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl text-black mb-1">Edit Gig</h1>
        <p className="text-ast-gray text-sm">Update your service listing.</p>
      </div>
      <GigEditForm gig={gig} />
    </div>
  )
}