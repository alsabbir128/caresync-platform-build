import type { Metadata } from 'next'
import { AdminAppointments } from '@/components/dashboard/admin-appointments'

export const metadata: Metadata = { title: 'Appointments Audit' }

export default function AdminAppointmentsPage() {
  return <AdminAppointments />
}
