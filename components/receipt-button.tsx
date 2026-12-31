'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { Appointment, Payment } from '@/lib/types'

export function ReceiptButton({
  payment,
  appointment,
  variant = 'outline',
  size = 'sm',
  className,
  label = 'Download receipt',
}: {
  payment: Payment
  appointment: Appointment
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
  size?: 'default' | 'sm' | 'lg'
  className?: string
  label?: string
}) {
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const { downloadPaymentReceipt } = await import('@/lib/receipt')
      downloadPaymentReceipt(payment, appointment)
      toast.success('Receipt downloaded as PDF.')
    } catch {
      toast.error('Could not generate the receipt. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button variant={variant} size={size} onClick={download} disabled={busy} className={className}>
      {busy ? <Spinner data-icon="inline-start" /> : <Download data-icon="inline-start" aria-hidden="true" />}
      {busy ? 'Preparing…' : label}
    </Button>
  )
}
