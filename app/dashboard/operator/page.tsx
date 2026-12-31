import type { Metadata } from 'next'
import { OperatorOverview } from '@/components/dashboard/operator-overview'

export const metadata: Metadata = { title: 'Specialist Overview' }

export default function OperatorDashboardPage() {
  return <OperatorOverview />
}
