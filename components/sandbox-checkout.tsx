'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard, Lock, TestTube2, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency } from '@/lib/format'

interface SandboxCheckoutProps {
  transactionId: string
  token: string
  bookingRef: string
  amount: number
  doctorName: string
  patientName: string
}

type Outcome = 'success' | 'fail' | 'cancel'

export function SandboxCheckout({
  transactionId,
  token,
  bookingRef,
  amount,
  doctorName,
  patientName,
}: SandboxCheckoutProps) {
  const router = useRouter()
  const [busy, setBusy] = useState<Outcome | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function complete(outcome: Outcome) {
    setBusy(outcome)
    setError(null)
    try {
      const response = await fetch('/api/payments/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: transactionId, token, outcome }),
      })
      const data = (await response.json()) as { redirectUrl?: string; error?: string }
      if (!response.ok || !data.redirectUrl) {
        setError(data.error ?? 'The sandbox payment could not be completed.')
        return
      }
      router.push(data.redirectUrl)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-50px_rgba(10,40,90,0.5)]">
        <div className="flex items-center justify-between gap-3 bg-ink px-5 py-4 text-ink-foreground sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal/20 text-teal">
              <TestTube2 className="size-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold">SSLCommerz Sandbox Simulator</p>
              <p className="text-xs text-ink-muted">CareSync hosted checkout · test mode</p>
            </div>
          </div>
          <span className="rounded-full border border-warning/50 bg-warning/20 px-2.5 py-1 text-[11px] font-bold text-warning-foreground">
            TEST
          </span>
        </div>

        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-muted/60 p-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Paying</p>
              <p className="mt-0.5 font-display text-lg font-bold">{doctorName}</p>
              <p className="text-xs text-muted-foreground">
                {patientName} · Ref {bookingRef}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Amount</p>
              <p className="font-display text-3xl font-extrabold tabular">{formatCurrency(amount)}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <CreditCard className="size-4 text-primary" aria-hidden="true" />
              Card / Mobile banking
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background px-3.5 py-2.5">
                <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Card number</p>
                <p className="mt-0.5 font-mono text-sm tracking-widest">4242 4242 4242 4242</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-background px-3.5 py-2.5">
                  <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Expiry</p>
                  <p className="mt-0.5 font-mono text-sm">12 / 30</p>
                </div>
                <div className="rounded-xl border border-border bg-background px-3.5 py-2.5">
                  <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">CVC</p>
                  <p className="mt-0.5 font-mono text-sm">•••</p>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Demo instrument details are illustrative. Choose an outcome below to simulate the gateway response.
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Payment simulator error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              className="h-11 flex-1 gap-2"
              onClick={() => complete('success')}
              disabled={busy !== null}
            >
              {busy === 'success' ? <Spinner data-icon="inline-start" /> : <Lock data-icon="inline-start" aria-hidden="true" />}
              {busy === 'success' ? 'Processing…' : `Pay ${formatCurrency(amount)}`}
            </Button>
            <Button
              variant="outline"
              className="h-11 gap-2 sm:flex-1"
              onClick={() => complete('fail')}
              disabled={busy !== null}
            >
              {busy === 'fail' ? <Spinner data-icon="inline-start" /> : <X data-icon="inline-start" aria-hidden="true" />}
              {busy === 'fail' ? 'Processing…' : 'Decline payment'}
            </Button>
            <Button
              variant="ghost"
              className="h-11 sm:flex-1"
              onClick={() => complete('cancel')}
              disabled={busy !== null}
            >
              {busy === 'cancel' ? 'Cancelling…' : 'Cancel & return'}
            </Button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        This simulator is shown because SSLCommerz store credentials are not configured in this environment. Add{' '}
        <code className="rounded bg-muted px-1 py-0.5">SSLCZ_STORE_ID</code> and{' '}
        <code className="rounded bg-muted px-1 py-0.5">SSLCZ_STORE_PASSWD</code> to switch to the real hosted gateway.
        Outcomes are validated against a one-time token stored with your payment.
      </p>
    </div>
  )
}
