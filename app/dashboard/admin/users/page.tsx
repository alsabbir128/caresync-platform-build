import type { Metadata } from 'next'
import { AdminUsers } from '@/components/dashboard/admin-users'
import { requirePageRole } from '@/lib/server/guards'

export const metadata: Metadata = { title: 'Users & Access' }

export default async function AdminUsersPage() {
  const session = await requirePageRole('admin')
  return <AdminUsers currentUserId={session.id} />
}
