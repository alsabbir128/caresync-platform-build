import type { Metadata } from 'next'
import { PatientOverview } from '@/components/dashboard/patient-overview'
import { requirePageRole } from '@/lib/server/guards'

export const metadata: Metadata = { title: 'Patient Overview' }

export default async function PatientDashboardPage() {
  const session = await requirePageRole('user')
  return <PatientOverview userName={session.name} />
}
