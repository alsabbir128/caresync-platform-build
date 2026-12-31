import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { ProfileForm } from '@/components/profile-form'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { serializeUser } from '@/lib/server/serializers'
import type { UserDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Profile',
  description: 'Manage your CareSync profile, contact details and profile photo.',
}

export default async function ProfilePage() {
  const session = await getSessionUser()
  if (!session) redirect('/login?next=/profile')

  const db = await getDb()
  const user = await db.collection<UserDoc>(COLLECTIONS.users).findOne({ _id: new ObjectId(session.id) })
  if (!user) redirect('/login')

  return (
    <>
      <section className="border-b border-border bg-card">
        <div className="shell py-8 sm:py-10">
          <p className="eyebrow text-teal">Account settings</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-balance sm:text-4xl">My profile</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Keep your contact details and photo current so specialists and receipts always carry the right
            information.
          </p>
        </div>
      </section>
      <section className="py-8 sm:py-10">
        <div className="shell">
          <ProfileForm user={serializeUser(user)} />
        </div>
      </section>
    </>
  )
}
