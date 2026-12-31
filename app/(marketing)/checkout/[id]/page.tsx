import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import {
  ArrowLeft,
  CalendarClock,
  Check,
  CircleAlert,
  Lock,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react'
import { PayNowButton } from '@/components/pay-now-button'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { getDepartment } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime } from '@/lib/format'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { sslcommerzConfigured } from '@/lib/server/payments'
import { toAppointment } from '@/lib/server/serializers'
import type { AppointmentDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Secure Checkout',
  description: 'Confirm your consultation slot and complete the consultation fee securely.',
}

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSessionUser()
  if (!session) redirect(`/login?next=/checkout/${id}`)

  if (!ObjectId.isValid(id)) notFound()

  const db = await getDb()
  const doc = await db
    .collection<AppointmentDoc>(COLLECTIONS.appointments)
    .findOne({ _id: new ObjectId(id) })
  if (!doc || doc.patientId.toString() !== session.id) notFound()

  const appointment = toAppointment(doc)
  if (appointment.paymentStatus === 'paid') {
    redirect(`/payment/success?ref=${encodeURIComponent(appointment.bookingRef)}`)
  }

  const sandboxMode = !sslcommerzConfigured()
  const department = getDepartment(appointment.doctorDepartment)
  const cancelled = appointment.status === 'cancelled'

  return (
    <section className="py-8 sm:py-12">
      <div className="shell">
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my appointments
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="flex flex-col gap-6">
            <div>
              <p className="eyebrow text-teal">Secure checkout</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-balance sm:text-4xl">
                Confirm your consultation
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Your slot is reserved. Complete the consultation fee to confirm your appointment with{' '}
                {appointment.doctorName}.
              </p>
            </div>

            <ol className="grid grid-cols-3 gap-2 text-xs sm:gap-4" aria-label="Booking progress">
              <li className="flex flex-col gap-1.5 rounded-xl border border-success/40 bg-success/5 p-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-success">
                  <Check className="size-3.5" aria-hidden="true" /> Slot reserved
                </span>
                <span className="text-muted-foreground">Locked for you</span>
              </li>
              <li className="flex flex-col gap-1.5 rounded-xl border border-primary bg-primary/5 p-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                  <span className="size-4 rounded-full border-2 border-primary text-center text-[9px] leading-3 font-bold">2</span>
                  Payment
                </span>
                <span className="text-muted-foreground">This step</span>
              </li>
              <li className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground">
                  <span className="size-4 rounded-full border-2 border-border text-center text-[9px] leading-3 font-bold">3</span>
                  Confirmed
                </span>
                <span className="text-muted-foreground">Automatic</span>
              </li>
            </ol>

            {cancelled && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>This appointment was cancelled</AlertTitle>
                <AlertDescription>
                  The reserved slot has been released. Please choose a new slot to book again.
                  <span className="mt-3 block">
                    <Button size="sm" render={<Link href="/specialists" />}>
                      Find another slot
                    </Button>
                  </span>
                </AlertDescription>
              </Alert>
            )}

            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-4">
                  {appointment.doctorImage ? (
                    <img
                      src={appointment.doctorImage}
                      alt=""
                      className="size-16 rounded-2xl object-cover ring-1 ring-border"
                    />
                  ) : (
                    <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                      <Stethoscope className="size-6" aria-hidden="true" />
                    </span>
                  )}
                  <div>
                    <h2 className="font-display text-lg font-bold">{appointment.doctorName}</h2>
                    <p className="text-sm text-muted-foreground">{appointment.doctorSpecialization}</p>
                    <p className="mt-1 text-xs font-semibold text-teal">
                      {department?.name ?? appointment.doctorDepartment}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={appointment.status} />
                  <StatusBadge status={appointment.paymentStatus} kind="payment" />
                </div>
              </div>

              <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <CalendarClock className="mt-0.5 size-4.5 shrink-0 text-teal" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Date & time</dt>
                    <dd className="mt-0.5 text-sm font-medium">
                      {formatDate(appointment.date, 'EEEE, d MMMM yyyy')}
                    </dd>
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
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Consultation mode
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium">
                      {appointment.mode === 'online' ? 'Online video consultation' : 'In-person chamber visit'}
                    </dd>
                    <dd className="text-sm text-muted-foreground">{appointment.clinic}</dd>
                  </div>
                </div>
              </dl>

              {appointment.symptoms && (
                <div className="mt-5 rounded-xl bg-muted/60 p-4">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Notes shared with specialist
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{appointment.symptoms}</p>
                </div>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
              <p className="leading-relaxed">
                Payment is verified on our server before your appointment is confirmed. If a payment fails or is
                cancelled, your appointment stays reserved as unpaid and you can try again from your dashboard.
              </p>
            </div>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_60px_-38px_rgba(10,38,84,0.5)] sm:p-6">
              <h2 className="font-display text-lg font-bold">Order summary</h2>
              <dl className="mt-4 flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Consultation fee</dt>
                  <dd className="font-medium tabular">{formatCurrency(appointment.fee)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Platform / booking fee</dt>
                  <dd className="font-medium tabular">{formatCurrency(0)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
                  <dt className="font-semibold">Total due</dt>
                  <dd className="font-display text-2xl font-extrabold tabular">{formatCurrency(appointment.fee)}</dd>
                </div>
              </dl>

              <p className="mt-3 text-xs text-muted-foreground">
                Booking reference <span className="font-semibold text-foreground">{appointment.bookingRef}</span>
              </p>

              {sandboxMode && (
                <Alert className="mt-4">
                  <ShieldCheck />
                  <AlertTitle>Sandbox gateway active</AlertTitle>
                  <AlertDescription>
                    SSLCommerz credentials are not configured here, so payment opens a clearly labelled sandbox
                    simulator. No real money is charged, and the full confirmation flow still runs server-side.
                  </AlertDescription>
                </Alert>
              )}

              <div className="mt-4">
                {cancelled ? (
                  <Button size="lg" className="h-11 w-full" disabled>
                    Appointment cancelled
                  </Button>
                ) : (
                  <PayNowButton appointmentId={appointment.id} className="h-11 w-full" label={`Pay ${formatCurrency(appointment.fee)} securely`} />
                )}
              </div>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" aria-hidden="true" />
                Encrypted checkout · Cards, bKash & Nagad via SSLCommerz
              </p>
            </div>

            {!cancelled && (
              <Button variant="ghost" className="w-full" render={<Link href="/dashboard/patient/appointments" />}>
                Pay later from my dashboard
              </Button>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}
