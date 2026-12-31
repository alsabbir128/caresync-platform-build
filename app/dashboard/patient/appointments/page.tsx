import type { Metadata } from 'next'
import { PatientAppointments } from '@/components/dashboard/patient-appointments'
import { requirePageRole } from '@/lib/server/guards'

export const metadata: Metadata = { title: 'My Appointments' }

export default async function PatientAppointmentsPage() {
  await requirePageRole('user')
  return <PatientAppointments />
}
