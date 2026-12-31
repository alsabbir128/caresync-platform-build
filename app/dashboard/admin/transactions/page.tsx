import type { Metadata } from 'next'
import { AdminTransactions } from '@/components/dashboard/admin-transactions'

export const metadata: Metadata = { title: 'Transactions Audit' }

export default function AdminTransactionsPage() {
  return <AdminTransactions />
}
