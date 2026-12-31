'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export function PayNowButton({
  appointmentId,
  className,
  size = 'lg',
  label = 'Pay now & confirm appointment',
}: {
  appointmentId: string
  className?: string
  size?: 'default' | 'sm' | 'lg'
  label?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function startPayment() {
    setBusy(true)
    try {
      const response = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId }),
      })
      const data = (await response.json()) as { redirectUrl?: string; error?: string }

      if (response.status === 401) {
        toast.info('Please sign in again to continue your payment.')
        router.push(`/login?next=/checkout/${appointmentId}`)
        return
      }
      if (!response.ok || !data.redirectUrl) {
        toast.error(data.error ?? 'Could not start checkout. Please try again.')
        return
      }

      if (/^https?:\/\//i.test(data.redirectUrl)) {
        window.location.assign(data.redirectUrl)
      } else {
        router.push(data.redirectUrl)
      }
    } catch {
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button size={size} className={className} onClick={startPayment} disabled={busy}>
      {busy ? <Spinner data-icon="inline-start" /> : <CreditCard data-icon="inline-start" aria-hidden="true" />}
      {busy ? 'Opening secure checkout…' : label}
    </Button>
  )
}
