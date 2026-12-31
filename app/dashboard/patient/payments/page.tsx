import type { Metadata } from 'next'
import { PatientPayments } from '@/components/dashboard/patient-payments'
import { requirePageRole } from '@/lib/server/guards'

export const metadata: Metadata = { title: 'Payments & Receipts' }

export default async function PatientPaymentsPage() {
  await requirePageRole('user')
  return <PatientPayments />
}
