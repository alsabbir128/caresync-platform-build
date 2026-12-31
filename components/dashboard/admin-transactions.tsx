'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { CheckCircle2, CreditCard, ReceiptText, Search, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { TablePagination } from '@/components/dashboard/table-pagination'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Paginated, Payment } from '@/lib/types'

interface TransactionResponse extends Paginated<Payment> {
  summary: { settledTotal: number; settledCount: number }
}

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
]

export function AdminTransactions() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  const queryString = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: '10' })
    if (search) params.set('q', search)
    if (status !== 'all') params.set('status', status)
    return params.toString()
  }, [search, status, page])

  const query = useSWR<TransactionResponse>(`/api/admin/transactions?${queryString}`, fetchJson)
  const data = query.data

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Transactions"
        description="Full payment audit trail across SSLCommerz and the sandbox simulator — settled totals, gateway references and every failed or cancelled attempt."
      />

      {query.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load transactions</AlertTitle>
          <AlertDescription>{query.error.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {query.isLoading && !data ? (
          Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard
              label="Settled total"
              value={formatCurrency(data?.summary.settledTotal ?? 0)}
              icon={Wallet}
              tone="teal"
              hint="All paid transactions on record"
            />
            <StatCard
              label="Settled payments"
              value={data?.summary.settledCount ?? 0}
              icon={CheckCircle2}
              tone="success"
              hint="Successful gateway confirmations"
            />
            <StatCard
              label="Matching filter"
              value={data?.total ?? 0}
              icon={ReceiptText}
              tone="primary"
              hint="Records matching current filters"
            />
          </>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="admin-transaction-search" className="sr-only">
            Search transactions
          </label>
          <Input
            id="admin-transaction-search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Transaction ID, booking ref, patient, doctor"
            className="h-9 pl-9"
          />
        </div>
        <Select
          items={STATUS_FILTERS}
          value={status}
          onValueChange={(value) => {
            setStatus(value ?? 'all')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Filter by payment status">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {query.isLoading && !data ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : !data || data.items.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CreditCard />
            </EmptyMedia>
            <EmptyTitle>No transactions found</EmptyTitle>
            <EmptyDescription>Adjust the filters or wait for patients to complete payments.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Transaction</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Specialist</TableHead>
                  <TableHead>Gateway</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDateTime(payment.paidAt ?? payment.createdAt)}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold break-all">{payment.transactionId}</p>
                      <p className="text-xs text-muted-foreground">Ref {payment.bookingRef}</p>
                    </TableCell>
                    <TableCell className="text-sm">{payment.patientName}</TableCell>
                    <TableCell className="text-sm">{payment.doctorName}</TableCell>
                    <TableCell>
                      <p className="text-sm capitalize">
                        {payment.gateway === 'sslcommerz' ? 'SSLCommerz' : 'Sandbox simulator'}
                      </p>
                      {payment.cardType && <p className="text-xs text-muted-foreground">{payment.cardType}</p>}
                      {payment.gatewayValidationId && (
                        <p className="text-[11px] break-all text-muted-foreground">{payment.gatewayValidationId}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} kind="payment" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  )
}
