import type { Metadata } from 'next'
import { OperatorEarnings } from '@/components/dashboard/operator-earnings'

export const metadata: Metadata = { title: 'Earnings & Analytics' }

export default function OperatorEarningsPage() {
  return <OperatorEarnings />
}
