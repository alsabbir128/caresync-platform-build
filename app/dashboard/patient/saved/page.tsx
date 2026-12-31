import type { Metadata } from 'next'
import { PatientSaved } from '@/components/dashboard/patient-saved'
import { requirePageRole } from '@/lib/server/guards'

export const metadata: Metadata = { title: 'Saved Specialists' }

export default async function PatientSavedPage() {
  await requirePageRole('user')
  return <PatientSaved />
}
