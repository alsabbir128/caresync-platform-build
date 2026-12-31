'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { CalendarClock, Search, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
import { TablePagination } from '@/components/dashboard/table-pagination'
import { StatusBadge } from '@/components/status-badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate, formatDateTime, formatTime } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Appointment, Paginated } from '@/lib/types'

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function AdminAppointments() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState<string | null>(null)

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

  const query = useSWR<Paginated<Appointment>>(`/api/admin/appointments?${queryString}`, fetchJson)
  const data = query.data

  async function cancelAppointment(appointment: Appointment) {
    setBusyId(appointment.id)
    try {
      const response = await fetch(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      })
      const result = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(result.error ?? 'Could not cancel this appointment.')
        return
      }
      toast.success('Appointment cancelled and slot released.')
      await query.mutate()
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Appointments"
        description="Audit every booking across the platform, search by patient, specialist or reference, and cancel active appointments when needed."
      />

      {query.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load appointments</AlertTitle>
          <AlertDescription>{query.error.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="admin-appointment-search" className="sr-only">
            Search appointments
          </label>
          <Input
            id="admin-appointment-search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Reference, patient, doctor, transaction"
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
          <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Filter by appointment status">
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
              <CalendarClock />
            </EmptyMedia>
            <EmptyTitle>No appointments found</EmptyTitle>
            <EmptyDescription>Adjust your filters or wait for patients to book consultations.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Specialist</TableHead>
                  <TableHead>Slot</TableHead>
                  <TableHead className="text-right">Fee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((appointment) => {
                  const active = ['pending', 'confirmed', 'in-progress'].includes(appointment.status)
                  return (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <p className="font-semibold">{appointment.bookingRef}</p>
                        <p className="text-xs text-muted-foreground">{formatDateTime(appointment.createdAt)}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{appointment.patientName}</p>
                        <p className="text-xs text-muted-foreground">{appointment.patientEmail}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{appointment.doctorName}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {appointment.doctorDepartment.replace(/-/g, ' ')}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(appointment.date, 'd MMM yyyy')}
                        <span className="block text-xs text-muted-foreground tabular">
                          {formatTime(appointment.startTime)} · {appointment.mode === 'online' ? 'Online' : 'In person'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular">{formatCurrency(appointment.fee)}</TableCell>
                      <TableCell>
                        <StatusBadge status={appointment.status} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={appointment.paymentStatus} kind="payment" />
                      </TableCell>
                      <TableCell className="text-right">
                        {active ? (
                          <AlertDialog>
                            <AlertDialogTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1.5 text-destructive"
                                  disabled={busyId === appointment.id}
                                >
                                  <XCircle aria-hidden="true" />
                                  Cancel
                                </Button>
                              }
                            />
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel {appointment.bookingRef}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This releases the slot for {appointment.doctorName} on{' '}
                                  {formatDate(appointment.date, 'd MMM yyyy')} and notifies the record as cancelled.
                                  {appointment.paymentStatus === 'paid'
                                    ? ' The payment stays marked as paid — coordinate a refund through the gateway dashboard.'
                                    : ''}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep appointment</AlertDialogCancel>
                                <AlertDialogAction
                                  variant="destructive"
                                  onClick={() => cancelAppointment(appointment)}
                                >
                                  Cancel appointment
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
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
