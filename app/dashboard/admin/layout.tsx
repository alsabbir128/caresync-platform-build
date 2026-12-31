import { requirePageRole } from '@/lib/server/guards'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole('admin')
  return children
}
