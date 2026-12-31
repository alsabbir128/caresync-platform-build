'use client'

import useSWR from 'swr'
import { CheckCircle2, CreditCard, ReceiptText, TriangleAlert, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { ReceiptButton } from '@/components/receipt-button'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { PatientPayment } from '@/lib/types'

export function PatientPayments() {
  const { data, error, isLoading } = useSWR<{ payments: PatientPayment[] }>('/api/payments', fetchJson)
  const payments = data?.payments ?? []

  const paid = payments.filter((p) => p.status === 'paid')
  const failed = payments.filter((p) => ['failed', 'cancelled', 'pending'].includes(p.status))
  const totalPaid = paid.reduce((sum, p) => sum + p.amount, 0)

  return (
    <>
      <PageHeader
        eyebrow="Patient dashboard"
        title="Payments & receipts"
        description="Every payment attempt is recorded with its gateway reference. Download a PDF receipt for any successful payment."
      />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your payments</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading && !data ? (
          Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard label="Total paid" value={formatCurrency(totalPaid)} icon={Wallet} tone="teal" hint="Across confirmed consultations" />
            <StatCard label="Successful payments" value={paid.length} icon={CheckCircle2} tone="success" hint="Receipts available" />
            <StatCard label="Unfinished attempts" value={failed.length} icon={TriangleAlert} tone="warning" hint="Failed, cancelled or pending" />
          </>
        )}
      </div>

      {isLoading && !data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : payments.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ReceiptText />
            </EmptyMedia>
            <EmptyTitle>No payment history yet</EmptyTitle>
            <EmptyDescription>
              Once you pay for a consultation, the transaction and its receipt will be listed here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Specialist</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDateTime(payment.paidAt ?? payment.createdAt)}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{payment.doctorName}</p>
                      {payment.appointment && (
                        <p className="text-xs text-muted-foreground">
                          {formatDate(payment.appointment.date, 'd MMM yyyy')} ·{' '}
                          {payment.appointment.mode === 'online' ? 'Online' : 'In person'}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold">{payment.bookingRef}</p>
                      <p className="text-xs text-muted-foreground break-all">{payment.transactionId}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm capitalize">{payment.gateway === 'sslcommerz' ? 'SSLCommerz' : 'Sandbox simulator'}</p>
                      {payment.cardType && <p className="text-xs text-muted-foreground">{payment.cardType}</p>}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} kind="payment" />
                    </TableCell>
                    <TableCell className="text-right">
                      {payment.status === 'paid' && payment.appointment ? (
                        <ReceiptButton payment={payment} appointment={payment.appointment} />
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <CreditCard className="size-3.5" aria-hidden="true" />
                          Not available
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        Payments are processed by SSLCommerz when credentials are configured; otherwise CareSync uses a clearly
        labelled sandbox simulator. Receipts list the gateway reference for reconciliation or employer reimbursement.
      </p>
    </>
  )
}
