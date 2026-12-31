import { redirect } from 'next/navigation'
import { dashboardPath } from '@/lib/constants'
import { getSessionUser } from '@/lib/server/auth'

export default async function DashboardIndexPage() {
  const session = await getSessionUser()
  redirect(session ? dashboardPath(session.role) : '/login?next=/dashboard')
}
