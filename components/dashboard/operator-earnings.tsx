'use client'

import useSWR from 'swr'
import { BadgeCheck, Database, Star, Users, Wallet, ReceiptText } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { RevenueChart, StatusBreakdown } from '@/components/dashboard/analytics-charts'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, monthLabel } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { OperatorContext } from '@/lib/operator-types'

export function OperatorEarnings() {
  const { data, error, isLoading } = useSWR<OperatorContext>('/api/analytics/operator', fetchJson)
  const analytics = data?.analytics
  const loading = isLoading && !data

  const monthlyRows = [...(analytics?.monthly ?? [])].sort(
    (a, b) => b.year - a.year || b.month - a.month
  )

  return (
    <>
      <PageHeader
        eyebrow="Specialist workspace"
        title="Earnings & analytics"
        description="Revenue, consultation volume and patient ratings are calculated live from your appointments and reviews."
      />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your analytics</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard
              label="Total revenue"
              value={formatCurrency(analytics?.summary.totalRevenue ?? 0)}
              icon={Wallet}
              tone="teal"
              hint={`${analytics?.summary.paidAppointments ?? 0} paid consultations`}
            />
            <StatCard
              label="Average paid consultation"
              value={formatCurrency(analytics?.summary.averageFee ?? 0)}
              icon={ReceiptText}
              tone="primary"
              hint={`${analytics?.summary.totalAppointments ?? 0} bookings all-time`}
            />
            <StatCard
              label="Unique patients"
              value={analytics?.summary.uniquePatients ?? 0}
              icon={Users}
              tone="success"
              hint={`${analytics?.summary.completed ?? 0} completed visits`}
            />
            <StatCard
              label="Patient rating"
              value={analytics?.rating.reviewCount ? `${analytics.rating.averageRating.toFixed(1)} / 5` : '—'}
              icon={Star}
              tone="warning"
              hint={`${analytics?.rating.reviewCount ?? 0} verified reviews`}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Monthly paid revenue</h2>
          <p className="text-xs text-muted-foreground">Last six months, based on completed payment records</p>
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
          <p className="text-xs text-muted-foreground">Every booking by current status</p>
          <div className="mt-4">
            {loading ? <Skeleton className="h-48 rounded-xl" /> : <StatusBreakdown data={analytics?.statusBreakdown ?? []} />}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold">Monthly breakdown</h2>
            <p className="text-xs text-muted-foreground">Paid, non-cancelled consultations grouped by month</p>
          </div>
        </header>
        {loading ? (
          <div className="p-5">
            <Skeleton className="h-40 rounded-xl" />
          </div>
        ) : monthlyRows.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            No paid consultations yet. Revenue will appear here after your first confirmed payment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Paid consultations</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Avg per consultation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyRows.map((row) => (
                  <TableRow key={`${row.year}-${row.month}`}>
                    <TableCell className="font-medium">
                      {monthLabel(row.year, row.month)} {row.year}
                    </TableCell>
                    <TableCell className="text-right tabular">{row.appointments}</TableCell>
                    <TableCell className="text-right font-semibold tabular">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-right text-muted-foreground tabular">
                      {formatCurrency(row.appointments ? row.revenue / row.appointments : 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Database className="size-4.5" aria-hidden="true" />
        </span>
        <p className="leading-relaxed">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <BadgeCheck className="size-4 text-teal" aria-hidden="true" />
            Live aggregation
          </span>
          <br />
          These figures come from a single MongoDB aggregation pipeline over your appointments and reviews
          (<code className="rounded bg-muted px-1 py-0.5 text-xs">$match</code> →{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">$group</code> →{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">$project</code>), so they always match your latest
          bookings and payments.
        </p>
      </div>
    </>
  )
}
