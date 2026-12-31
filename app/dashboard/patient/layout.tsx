import { requirePageRole } from '@/lib/server/guards'

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole('user')
  return children
}
