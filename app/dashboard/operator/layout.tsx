import { requirePageRole } from '@/lib/server/guards'

export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole('operator')
  return children
}
