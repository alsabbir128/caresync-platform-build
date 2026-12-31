import type { Metadata } from 'next'
import { OperatorPatients } from '@/components/dashboard/operator-patients'

export const metadata: Metadata = { title: 'Patient Queue' }

export default function OperatorPatientsPage() {
  return <OperatorPatients />
}
