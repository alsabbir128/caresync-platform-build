import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { RegisterForm } from '@/components/auth/register-form'
import { dashboardPath } from '@/lib/constants'
import { getSessionUser } from '@/lib/server/auth'

export const metadata: Metadata = {
  title: 'Create Account',
  description:
    'Create a free CareSync patient account to book verified specialists, or apply as a specialist to join the CareSync network.',
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const session = await getSessionUser()
  if (session) redirect(dashboardPath(session.role))

  const params = await searchParams
  const read = (key: string) => {
    const value = params[key]
    return Array.isArray(value) ? value[0] : value
  }

  const roleParam = read('role')
  const defaultRole = roleParam === 'operator' || roleParam === 'admin' ? 'operator' : 'user'
  const next = read('next')

  return <RegisterForm defaultRole={defaultRole} next={next} />
}
