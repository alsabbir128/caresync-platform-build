'use client'

import Link from 'next/link'
import useSWR from 'swr'
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  CircleAlert,
  MapPin,
  Star,
  Stethoscope,
  Users,
  Video,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { AppointmentsChart, RevenueChart, StatusBreakdown } from '@/components/dashboard/analytics-charts'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getDepartment } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { OperatorContext } from '@/lib/operator-types'
import type { Appointment } from '@/lib/types'

export function OperatorOverview() {
  const context = useSWR<OperatorContext>('/api/analytics/operator', fetchJson)
  const appointments = useSWR<{ appointments: Appointment[] }>('/api/appointments', fetchJson)

  const analytics = context.data?.analytics
  const doctor = context.data?.doctor
  const all = appointments.data?.appointments ?? []
  const upcoming = all
    .filter((a) => ['pending', 'confirmed', 'in-progress'].includes(a.status))
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
  const pendingUnpaid = upcoming.filter((a) => a.paymentStatus !== 'paid').length
  const loading = context.isLoading && !context.data

  return (
    <>
      <PageHeader
        eyebrow="Specialist workspace"
        title={doctor ? `Welcome, ${doctor.name}` : 'Specialist overview'}
        description={
          doctor
            ? `${getDepartment(doctor.department)?.name ?? doctor.department} · here is how your CareSync chamber is performing.`
            : 'Here is how your CareSync chamber is performing.'
        }
        actions={
          <Button className="gap-1.5" render={<Link href="/dashboard/operator/schedule" />}>
            <CalendarPlus data-icon="inline-start" aria-hidden="true" />
            Publish a slot
          </Button>
        }
      />

      {context.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your workspace</AlertTitle>
          <AlertDescription>{context.error.message}</AlertDescription>
        </Alert>
      )}

      {doctor?.verificationStatus === 'pending' && (
        <Alert>
          <Clock3 />
          <AlertTitle>Your application is awaiting admin review</AlertTitle>
          <AlertDescription>
            You can explore the dashboard now, but your public profile and slot publishing unlock once a CareSync
            administrator approves your credentials. We usually review within 1–2 business days.
          </AlertDescription>
        </Alert>
      )}

      {doctor?.verificationStatus === 'rejected' && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Your application needs attention</AlertTitle>
          <AlertDescription>
            {doctor.rejectionReason || 'Your submitted credentials could not be verified.'} Contact support to
            re-submit your documents for review.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard
              label="Upcoming consultations"
              value={analytics?.summary.upcoming ?? 0}
              icon={CalendarClock}
              tone="primary"
              hint={pendingUnpaid > 0 ? `${pendingUnpaid} awaiting payment` : 'All upcoming paid'}
            />
            <StatCard
              label="Completed visits"
              value={analytics?.summary.completed ?? 0}
              icon={CheckCircle2}
              tone="success"
              hint={`${analytics?.summary.uniquePatients ?? 0} unique patients`}
            />
            <StatCard
              label="Total revenue"
              value={formatCurrency(analytics?.summary.totalRevenue ?? 0)}
              icon={Wallet}
              tone="teal"
              hint={`Avg paid consultation ${formatCurrency(analytics?.summary.averageFee ?? 0)}`}
            />
            <StatCard
              label="Patient rating"
              value={analytics?.rating.reviewCount ? `${analytics.rating.averageRating.toFixed(1)} / 5` : '—'}
              icon={Star}
              tone="warning"
              hint={`${analytics?.rating.reviewCount ?? 0} verified review${analytics?.rating.reviewCount === 1 ? '' : 's'}`}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Paid revenue</h2>
              <p className="text-xs text-muted-foreground">Last six months · {analytics?.summary.paidAppointments ?? 0} paid consultations</p>
            </div>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/operator/earnings" />}>
              Details
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
          {loading ? (
            <Skeleton className="mt-4 h-60 rounded-xl" />
          ) : (
            <div className="mt-4">
              <RevenueChart monthly={analytics?.monthly ?? []} />
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Appointment mix</h2>
          <p className="text-xs text-muted-foreground">All-time status breakdown</p>
          <div className="mt-4">
            {loading ? <Skeleton className="h-48 rounded-xl" /> : <StatusBreakdown data={analytics?.statusBreakdown ?? []} />}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">Next in your queue</h2>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/operator/patients" />}>
              Full patient queue
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>

          {appointments.isLoading && !appointments.data ? (
            <div className="mt-4 flex flex-col gap-3">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          ) : upcoming.length === 0 ? (
            <div className="mt-4 flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border p-5">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <p className="font-display text-base font-bold">No upcoming appointments</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Publish open slots so patients can book a consultation with you.
              </p>
              <Button size="sm" className="mt-1 gap-1.5" render={<Link href="/dashboard/operator/schedule" />}>
                <CalendarPlus data-icon="inline-start" aria-hidden="true" />
                Publish slots
              </Button>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {upcoming.slice(0, 4).map((appointment) => (
                <li
                  key={appointment.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {appointment.patientName}
                      <span className="text-xs font-normal text-muted-foreground">· {appointment.bookingRef}</span>
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="size-3.5" aria-hidden="true" />
                        {formatDate(appointment.date, 'EEE, d MMM')} · {formatTime(appointment.startTime)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {appointment.mode === 'online' ? (
                          <Video className="size-3.5" aria-hidden="true" />
                        ) : (
                          <MapPin className="size-3.5" aria-hidden="true" />
                        )}
                        {appointment.mode === 'online' ? 'Online video' : 'In person'}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={appointment.status} />
                    <StatusBadge status={appointment.paymentStatus} kind="payment" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Quick actions</h2>
          <div className="mt-3 flex flex-col gap-2">
            <Button variant="outline" className="justify-between" render={<Link href="/dashboard/operator/schedule" />}>
              Manage consultation slots
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Button variant="outline" className="justify-between" render={<Link href="/dashboard/operator/patients" />}>
              Open patient queue
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            {doctor && (
              <Button
                variant="outline"
                className="justify-between"
                render={<Link href={`/specialists/${doctor.id}`} />}
              >
                View public profile
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            )}
          </div>
          <div className="mt-5 rounded-xl bg-muted/60 p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Stethoscope className="size-4 text-teal" aria-hidden="true" />
              Monthly volume
            </p>
            {loading ? (
              <Skeleton className="mt-2 h-40 rounded-lg" />
            ) : (
              <AppointmentsChart monthly={analytics?.monthly ?? []} />
            )}
          </div>
        </section>
      </div>
    </>
  )
}
