import type { Metadata } from 'next'
import { OperatorSchedule } from '@/components/dashboard/operator-schedule'

export const metadata: Metadata = { title: 'My Schedule' }

export default function OperatorSchedulePage() {
  return <OperatorSchedule />
}
