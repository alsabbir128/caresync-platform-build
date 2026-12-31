import type { Metadata } from 'next'
import Link from 'next/link'
import { XCircle } from 'lucide-react'
import { PayNowButton } from '@/components/pay-now-button'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { dashboardPath } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime } from '@/lib/format'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { toAppointment } from '@/lib/server/serializers'
import type { AppointmentDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Payment Not Completed',
  robots: { index: false, follow: false },
}

export default async function PaymentFailedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const read = (key: string) => {
    const value = sp[key]
    return Array.isArray(value) ? value[0] : value
  }
  const ref = read('ref')
  const reason = read('reason') ?? 'The payment was not completed. No money has been taken.'

  let appointment = null
  if (ref) {
    const db = await getDb()
    const doc = await db.collection<AppointmentDoc>(COLLECTIONS.appointments).findOne({ bookingRef: ref })
    if (doc) appointment = toAppointment(doc)
  }

  const session = await getSessionUser()
  const isOwner = Boolean(session && appointment && appointment.patientId === session.id)
  const canRetry = Boolean(
    isOwner && appointment && appointment.status !== 'cancelled' && appointment.paymentStatus !== 'paid'
  )

  return (
    <section className="py-10 sm:py-16">
      <div className="shell max-w-2xl">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle className="size-9" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-destructive">Payment not completed</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Your appointment is not confirmed yet
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">{reason}</p>
          </div>
        </div>

        {appointment && (
          <div className="mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">{appointment.doctorName}</h2>
                <p className="text-sm text-muted-foreground">
                  {formatDate(appointment.date, 'EEE, d MMMM')} · {formatTime(appointment.startTime)} ·{' '}
                  {appointment.mode === 'online' ? 'Online video' : 'In person'}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Booking reference <span className="font-semibold text-foreground">{appointment.bookingRef}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={appointment.status} />
                <StatusBadge status={appointment.paymentStatus} kind="payment" />
              </div>
            </div>

            {appointment.status !== 'cancelled' && appointment.paymentStatus !== 'paid' && (
              <p className="mt-5 rounded-xl bg-muted/60 p-4 text-sm leading-relaxed text-muted-foreground">
                Your slot is still reserved for you as an unpaid appointment
                {isOwner ? ' — you can retry the payment now or later from your dashboard.' : '.'}
              </p>
            )}

            {canRetry && (
              <div className="mt-5">
                <PayNowButton
                  appointmentId={appointment.id}
                  label={`Retry payment · ${formatCurrency(appointment.fee)}`}
                />
              </div>
            )}
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {session && (
            <Button variant="outline" render={<Link href={dashboardPath(session.role)} />}>
              Go to my dashboard
            </Button>
          )}
          <Button variant="outline" render={<Link href="/specialists" />}>
            Browse specialists
          </Button>
          <Button variant="ghost" render={<Link href="/contact" />}>
            Contact support
          </Button>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          If your bank statement shows a debit without a confirmed appointment, contact support with your booking
          reference and transaction ID and we will reconcile it.
        </p>
      </div>
    </section>
  )
}
