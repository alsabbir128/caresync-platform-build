'use client'

import Link from 'next/link'
import useSWR from 'swr'
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  MapPin,
  Sparkles,
  Stethoscope,
  Video,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { PayNowButton } from '@/components/pay-now-button'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDate, formatTime, todayISO } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Appointment, DoctorSummary, PatientPayment } from '@/lib/types'

export function PatientOverview({ userName }: { userName: string }) {
  const appointments = useSWR<{ appointments: Appointment[] }>('/api/appointments', fetchJson)
  const payments = useSWR<{ payments: PatientPayment[] }>('/api/payments', fetchJson)
  const saved = useSWR<{ specialists: DoctorSummary[] }>('/api/saved', fetchJson)

  const all = appointments.data?.appointments ?? []
  const upcoming = all
    .filter((a) => ['pending', 'confirmed', 'in-progress'].includes(a.status))
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
  const completed = all.filter((a) => a.status === 'completed')
  const paidTotal = (payments.data?.payments ?? [])
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0)
  const next = upcoming[0] ?? null
  const unpaid = upcoming.filter((a) => a.paymentStatus !== 'paid')

  const loading = appointments.isLoading || payments.isLoading || saved.isLoading

  return (
    <>
      <PageHeader
        eyebrow="Patient dashboard"
        title={`Welcome back, ${userName.split(' ')[0]}`}
        description="Track upcoming consultations, complete pending payments and keep your prescriptions and receipts in one place."
        actions={
          <Button className="gap-1.5" render={<Link href="/specialists" />}>
            <CalendarPlus data-icon="inline-start" aria-hidden="true" />
            Book a specialist
          </Button>
        }
      />

      {appointments.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your appointments</AlertTitle>
          <AlertDescription>{appointments.error.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading && !appointments.data ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard label="Upcoming visits" value={upcoming.length} icon={CalendarClock} tone="primary" hint="Pending, confirmed or in progress" />
            <StatCard label="Completed visits" value={completed.length} icon={CheckCircle2} tone="success" hint="Consultations finished" />
            <StatCard label="Total paid" value={formatCurrency(paidTotal)} icon={Wallet} tone="teal" hint="Across successful payments" />
            <StatCard label="Saved specialists" value={saved.data?.specialists.length ?? 0} icon={Bookmark} tone="warning" hint="Your shortlist" />
          </>
        )}
      </div>

      {unpaid.length > 0 && (
        <Alert>
          <CreditCard />
          <AlertTitle>
            {unpaid.length} appointment{unpaid.length === 1 ? '' : 's'} awaiting payment
          </AlertTitle>
          <AlertDescription>
            Your slot stays reserved, but the appointment is only confirmed after payment is verified. Complete it
            from the appointment card below.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <section aria-labelledby="next-visit-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="next-visit-heading" className="font-display text-lg font-bold">
              Next appointment
            </h2>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/patient/appointments" />}>
              All appointments
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>

          {!next ? (
            <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border p-5">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-base font-bold">No upcoming consultations</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Browse verified specialists or ask the AI assistant which department fits your symptoms.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" className="gap-1.5" render={<Link href="/specialists" />}>
                  Find a specialist
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5" render={<Link href="/ai-assistant" />}>
                  <Sparkles data-icon="inline-start" aria-hidden="true" />
                  Ask the AI assistant
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-4">
                  {next.doctorImage ? (
                    <img src={next.doctorImage} alt="" className="size-16 rounded-2xl object-cover ring-1 ring-border" />
                  ) : (
                    <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                      <Stethoscope className="size-6" aria-hidden="true" />
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      <Link href={`/specialists/${next.doctorId}`} className="hover:text-primary">
                        {next.doctorName}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground">{next.doctorSpecialization}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Ref {next.bookingRef}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={next.status} />
                  <StatusBadge status={next.paymentStatus} kind="payment" />
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Date</p>
                  <p className="mt-1 font-medium">{formatDate(next.date, 'EEE, d MMM yyyy')}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Time</p>
                  <p className="mt-1 font-medium tabular">
                    {formatTime(next.startTime)} – {formatTime(next.endTime)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Mode</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-medium">
                    {next.mode === 'online' ? (
                      <Video className="size-3.5 text-teal" aria-hidden="true" />
                    ) : (
                      <MapPin className="size-3.5 text-teal" aria-hidden="true" />
                    )}
                    {next.mode === 'online' ? 'Online video' : next.clinic}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {next.paymentStatus !== 'paid' && next.date >= todayISO() && (
                  <PayNowButton appointmentId={next.id} size="sm" label={`Pay ${formatCurrency(next.fee)} now`} />
                )}
                {next.prescription && (
                  <Button size="sm" variant="outline" render={<Link href={`/prescription/${next.id}`} />}>
                    View prescription
                  </Button>
                )}
                <Button size="sm" variant="ghost" render={<Link href="/dashboard/patient/appointments" />}>
                  Manage booking
                </Button>
              </div>
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold">Quick actions</h2>
            <div className="mt-3 flex flex-col gap-2">
              <Button variant="outline" className="justify-between" render={<Link href="/specialists" />}>
                Find a verified specialist
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button variant="outline" className="justify-between" render={<Link href="/ai-assistant" />}>
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="size-4 text-teal" aria-hidden="true" />
                  Ask the AI health assistant
                </span>
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button variant="outline" className="justify-between" render={<Link href="/dashboard/patient/payments" />}>
                Payments & receipts
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold">Need help?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Questions about rescheduling, refunds or a receipt? Our care team replies within one business day.
            </p>
            <Button variant="outline" size="sm" className="mt-3" render={<Link href="/contact" />}>
              Contact support
            </Button>
          </div>
        </aside>
      </div>
    </>
  )
}
