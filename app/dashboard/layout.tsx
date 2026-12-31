import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { getSessionUser } from '@/lib/server/auth'

export const metadata: Metadata = {
  title: {
    default: 'Dashboard',
    template: '%s | CareSync Dashboard',
  },
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser()
  if (!session) redirect('/login?next=/dashboard')
  return <DashboardShell user={session}>{children}</DashboardShell>
}
