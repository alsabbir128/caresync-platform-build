import type { Metadata } from 'next'
import { AdminInbox } from '@/components/dashboard/admin-inbox'

export const metadata: Metadata = { title: 'Support Inbox' }

export default function AdminInboxPage() {
  return <AdminInbox />
}
