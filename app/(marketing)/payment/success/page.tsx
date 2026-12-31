import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2, CalendarClock, CircleAlert, MapPin, Video } from 'lucide-react'
import { ReceiptButton } from '@/components/receipt-button'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { dashboardPath } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime } from '@/lib/format'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { toAppointment, toPayment } from '@/lib/server/serializers'
import type { AppointmentDoc, PaymentDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Payment Successful',
  robots: { index: false, follow: false },
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const refParam = sp.ref
  const ref = Array.isArray(refParam) ? refParam[0] : refParam

  let appointment = null
  let payment = null

  if (ref) {
    const db = await getDb()
    const apptDoc = await db.collection<AppointmentDoc>(COLLECTIONS.appointments).findOne({ bookingRef: ref })
    if (apptDoc) {
      appointment = toAppointment(apptDoc)
      const payDoc = await db
        .collection<PaymentDoc>(COLLECTIONS.payments)
        .find({ bookingRef: ref, status: 'paid' })
        .sort({ paidAt: -1 })
        .limit(1)
        .toArray()
      if (payDoc[0]) payment = toPayment(payDoc[0])
    }
  }

  const session = await getSessionUser()
  const isOwner = Boolean(session && appointment && appointment.patientId === session.id)
  const confirmed = Boolean(appointment && appointment.paymentStatus === 'paid')

  if (!confirmed || !appointment) {
    return (
      <section className="py-12 sm:py-16">
        <div className="shell max-w-2xl">
          <Alert>
            <CircleAlert />
            <AlertTitle>We haven&apos;t confirmed a payment for this reference yet</AlertTitle>
            <AlertDescription>
              If your bank or mobile banking app shows a debit, the confirmation may take a moment. Check your patient
              dashboard — paid appointments are marked Confirmed with a receipt. If nothing appears after a few
              minutes, contact support with your transaction reference.
              <span className="mt-4 flex flex-wrap gap-2">
                <Button render={<Link href="/dashboard/patient/appointments" />}>Go to my appointments</Button>
                <Button variant="outline" render={<Link href="/contact" />}>
                  Contact support
                </Button>
              </span>
            </AlertDescription>
          </Alert>
        </div>
      </section>
    )
  }

  return (
    <section className="py-10 sm:py-16">
      <div className="shell max-w-3xl">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-9" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-success">Payment verified</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Your appointment is confirmed
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              We received {formatCurrency(appointment.fee)} for your consultation with {appointment.doctorName}. A
              record is saved in your dashboard.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-[0_30px_80px_-50px_rgba(10,40,90,0.5)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">{appointment.doctorName}</h2>
              <p className="text-sm text-muted-foreground">{appointment.doctorSpecialization}</p>
              <p className="mt-1 text-sm font-medium">{appointment.clinic}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={appointment.status} />
              <StatusBadge status={appointment.paymentStatus} kind="payment" />
            </div>
          </div>

          <dl className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div className="flex gap-3">
              <CalendarClock className="mt-0.5 size-4.5 shrink-0 text-teal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Date & time</dt>
                <dd className="mt-0.5 text-sm font-medium">{formatDate(appointment.date, 'EEEE, d MMMM yyyy')}</dd>
                <dd className="text-sm text-muted-foreground tabular">
                  {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              {appointment.mode === 'online' ? (
                <Video className="mt-0.5 size-4.5 shrink-0 text-teal" aria-hidden="true" />
              ) : (
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-teal" aria-hidden="true" />
              )}
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Mode</dt>
                <dd className="mt-0.5 text-sm font-medium">
                  {appointment.mode === 'online' ? 'Online video consultation' : 'In-person chamber visit'}
                </dd>
                <dd className="text-sm text-muted-foreground">
                  {appointment.mode === 'online'
                    ? 'Your specialist will contact you at your appointment time.'
                    : appointment.clinic}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Booking reference</p>
              <p className="mt-1 font-semibold">{appointment.bookingRef}</p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Transaction ID</p>
              <p className="mt-1 font-semibold break-all">{payment?.transactionId ?? appointment.transactionId ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Amount paid</p>
              <p className="mt-1 font-semibold">
                {formatCurrency(payment?.amount ?? appointment.fee)}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {payment?.gateway === 'sslcommerz' ? 'via SSLCommerz' : 'via sandbox simulator'}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {isOwner && payment ? (
              <ReceiptButton payment={payment} appointment={appointment} variant="default" size="default" />
            ) : session ? (
              <Button variant="outline" render={<Link href="/dashboard/patient/payments" />}>
                Sign in as this patient to download the receipt
              </Button>
            ) : (
              <Button variant="outline" render={<Link href="/login?next=/dashboard/patient/payments" />}>
                Sign in to download receipt
              </Button>
            )}
            {session ? (
              <Button variant="outline" render={<Link href={dashboardPath(session.role)} />}>
                Go to my dashboard
              </Button>
            ) : (
              <Button variant="outline" render={<Link href="/specialists" />}>
                Book another specialist
              </Button>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
          {appointment.mode === 'online'
            ? 'Join instructions and your prescription will appear in your dashboard around the appointment time.'
            : 'Please arrive 10 minutes early and show your booking reference at reception.'}{' '}
          Need to change something? Cancel from your dashboard or contact support.
        </p>
      </div>
    </section>
  )
}
