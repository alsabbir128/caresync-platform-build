import type { Metadata } from 'next'
import { AdminDoctors } from '@/components/dashboard/admin-doctors'

export const metadata: Metadata = { title: 'Doctor Verification' }

export default function AdminDoctorsPage() {
  return <AdminDoctors />
}
