'use client'

import Link from 'next/link'
import useSWR from 'swr'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Inbox,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { AppointmentsChart, RevenueChart, StatusBreakdown } from '@/components/dashboard/analytics-charts'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { AdminAnalytics, ContactTicket, DoctorDetail } from '@/lib/types'

export function AdminOverview() {
  const analytics = useSWR<{ analytics: AdminAnalytics }>('/api/analytics/admin', fetchJson)
  const pending = useSWR<{ doctors: DoctorDetail[] }>('/api/admin/doctors?status=pending', fetchJson)
  const tickets = useSWR<{ tickets: ContactTicket[] }>('/api/admin/messages', fetchJson)

  const a = analytics.data?.analytics
  const loading = analytics.isLoading && !analytics.data
  const pendingDoctors = pending.data?.doctors ?? []
  const openTickets = (tickets.data?.tickets ?? []).filter((t) => t.status === 'open')

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Live view of accounts, specialist verification, appointments and settled revenue across CareSync."
        actions={
          <Button className="gap-1.5" render={<Link href="/dashboard/admin/doctors" />}>
            <ShieldCheck data-icon="inline-start" aria-hidden="true" />
            Review applications
          </Button>
        }
      />

      {analytics.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load platform analytics</AlertTitle>
          <AlertDescription>{analytics.error.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard
              label="Patients"
              value={a?.totals.totalPatients ?? 0}
              icon={Users}
              tone="primary"
              hint="Registered patient accounts"
            />
            <StatCard
              label="Verified doctors"
              value={`${a?.totals.verifiedDoctors ?? 0} / ${a?.totals.totalDoctors ?? 0}`}
              icon={Stethoscope}
              tone="teal"
              hint={`${a?.totals.pendingDoctors ?? 0} pending review`}
            />
            <StatCard
              label="Appointments"
              value={a?.totals.totalAppointments ?? 0}
              icon={CalendarClock}
              tone="success"
              hint={`${a?.totals.activeAppointments ?? 0} active right now`}
            />
            <StatCard
              label="Settled revenue"
              value={formatCurrency(a?.totals.totalRevenue ?? 0)}
              icon={Wallet}
              tone="warning"
              hint="Paid, non-cancelled consultations"
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Revenue trend</h2>
              <p className="text-xs text-muted-foreground">Paid consultation value over the last six months</p>
            </div>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/admin/transactions" />}>
              Transactions
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
          {loading ? <Skeleton className="mt-4 h-60 rounded-xl" /> : <div className="mt-4"><RevenueChart monthly={a?.monthly ?? []} /></div>}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Status breakdown</h2>
          <p className="text-xs text-muted-foreground">All appointments by state</p>
          <div className="mt-4">
            {loading ? <Skeleton className="h-48 rounded-xl" /> : <StatusBreakdown data={a?.statusBreakdown ?? []} />}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Consultation volume</h2>
          <p className="text-xs text-muted-foreground">Paid consultations per month</p>
          {loading ? <Skeleton className="mt-4 h-60 rounded-xl" /> : <div className="mt-4"><AppointmentsChart monthly={a?.monthly ?? []} /></div>}
        </section>

        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <header className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-bold">Top departments</h2>
            <p className="text-xs text-muted-foreground">Appointments and settled revenue by department</p>
          </header>
          {loading ? (
            <div className="p-5">
              <Skeleton className="h-48 rounded-xl" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Doctors</TableHead>
                    <TableHead className="text-right">Appointments</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(a?.topDepartments ?? []).map((row) => (
                    <TableRow key={row.department}>
                      <TableCell className="font-medium">{row.department}</TableCell>
                      <TableCell className="text-right tabular">{row.doctors}</TableCell>
                      <TableCell className="text-right tabular">{row.appointments}</TableCell>
                      <TableCell className="text-right font-semibold tabular">{formatCurrency(row.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Clock3 className="size-4.5 text-warning-foreground" aria-hidden="true" />
              Awaiting verification
            </h2>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/admin/doctors" />}>
              Open queue
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
          {pending.isLoading && !pending.data ? (
            <Skeleton className="mt-4 h-32 rounded-xl" />
          ) : pendingDoctors.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
              No applications waiting for review.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {pendingDoctors.slice(0, 4).map((doctor) => (
                <li key={doctor.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {doctor.image ? (
                      <img src={doctor.image} alt="" className="size-10 rounded-xl object-cover" />
                    ) : (
                      <span className="size-10 rounded-xl bg-accent" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{doctor.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {doctor.department.replace(/-/g, ' ')} · {doctor.licenseNumber}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-warning/40 bg-warning/15 font-semibold text-foreground">
                    Pending
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Inbox className="size-4.5 text-teal" aria-hidden="true" />
              Open support tickets
            </h2>
            <Button variant="ghost" size="sm" className="gap-1" render={<Link href="/dashboard/admin/inbox" />}>
              Open inbox
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
          {tickets.isLoading && !tickets.data ? (
            <Skeleton className="mt-4 h-32 rounded-xl" />
          ) : openTickets.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
              Every patient message has been resolved.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {openTickets.slice(0, 3).map((ticket) => (
                <li key={ticket.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{ticket.subject}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{formatDate(ticket.createdAt, 'd MMM')}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {ticket.name} · {ticket.email}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
