'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import {
  CalendarClock,
  CalendarX2,
  CreditCard,
  FileText,
  MapPin,
  Star,
  Stethoscope,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { PageHeader } from '@/components/dashboard/page-header'
import { PayNowButton } from '@/components/pay-now-button'
import { ReceiptButton } from '@/components/receipt-button'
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
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency, formatDate, formatTime, todayISO } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Appointment, PatientPayment } from '@/lib/types'

const TABS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const

type TabValue = (typeof TABS)[number]['value']

function emptyCopy(tab: TabValue) {
  if (tab === 'completed') {
    return { title: 'No completed consultations yet', description: 'Completed visits, prescriptions and review options will appear here.' }
  }
  if (tab === 'cancelled') {
    return { title: 'Nothing cancelled', description: 'Cancelled appointments are kept here for your records.' }
  }
  return { title: 'No upcoming appointments', description: 'Reserve an open slot with a verified specialist and it will appear here instantly.' }
}

export function PatientAppointments() {
  const appointments = useSWR<{ appointments: Appointment[] }>('/api/appointments', fetchJson)
  const payments = useSWR<{ payments: PatientPayment[] }>('/api/payments', fetchJson)
  const [tab, setTab] = useState<TabValue>('upcoming')
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const all = appointments.data?.appointments ?? []

  const paidByAppointment = useMemo(() => {
    const map = new Map<string, PatientPayment>()
    for (const payment of payments.data?.payments ?? []) {
      if (payment.status === 'paid' && !map.has(payment.appointmentId)) {
        map.set(payment.appointmentId, payment)
      }
    }
    return map
  }, [payments.data])

  const grouped = useMemo(() => {
    const upcoming = all
      .filter((a) => ['pending', 'confirmed', 'in-progress'].includes(a.status))
      .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
    const completed = all.filter((a) => a.status === 'completed')
    const cancelled = all.filter((a) => a.status === 'cancelled')
    return { upcoming, completed, cancelled } as Record<TabValue, Appointment[]>
  }, [all])

  async function cancelAppointment(appointment: Appointment) {
    setCancellingId(appointment.id)
    try {
      const response = await fetch(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      })
      const data = (await response.json()) as { error?: string; message?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not cancel this appointment.')
        return
      }
      toast.success('Appointment cancelled and the slot has been released.')
      await Promise.all([appointments.mutate(), payments.mutate()])
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Patient dashboard"
        title="My appointments"
        description="Reserve, pay for and manage consultations. Cancel up to the appointment time and the slot is released for other patients."
        actions={
          <Button className="gap-1.5" render={<Link href="/specialists" />}>
            <CalendarClock data-icon="inline-start" aria-hidden="true" />
            Book another specialist
          </Button>
        }
      />

      {appointments.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your appointments</AlertTitle>
          <AlertDescription>{appointments.error.message}</AlertDescription>
        </Alert>
      )}

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
        <TabsList>
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="gap-1.5 px-3">
              {item.label}
              <span className="rounded-full bg-muted px-1.5 text-[10px] font-bold tabular text-muted-foreground">
                {grouped[item.value].length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((item) => (
          <TabsContent key={item.value} value={item.value} className="mt-4">
            {appointments.isLoading && !appointments.data ? (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 2 }).map((_, index) => (
                  <Skeleton key={index} className="h-56 rounded-2xl" />
                ))}
              </div>
            ) : grouped[item.value].length === 0 ? (
              <Empty className="border border-dashed border-border bg-card py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <CalendarX2 />
                  </EmptyMedia>
                  <EmptyTitle>{emptyCopy(item.value).title}</EmptyTitle>
                  <EmptyDescription>{emptyCopy(item.value).description}</EmptyDescription>
                </EmptyHeader>
                {item.value === 'upcoming' && (
                  <EmptyContent>
                    <Button className="gap-1.5" render={<Link href="/specialists" />}>
                      Find a verified specialist
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : (
              <ul className="flex flex-col gap-4">
                {grouped[item.value].map((appointment) => {
                  const paidPayment = paidByAppointment.get(appointment.id)
                  const canManage = ['pending', 'confirmed'].includes(appointment.status)
                  const canPay =
                    canManage && appointment.paymentStatus !== 'paid' && appointment.date >= todayISO()
                  const cancelling = cancellingId === appointment.id

                  return (
                    <li key={appointment.id}>
                      <article
                        className={cn(
                          'flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6',
                          appointment.status === 'cancelled' && 'opacity-80'
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex gap-4">
                            {appointment.doctorImage ? (
                              <img
                                src={appointment.doctorImage}
                                alt=""
                                className="size-14 rounded-2xl object-cover ring-1 ring-border"
                              />
                            ) : (
                              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                                <Stethoscope className="size-6" aria-hidden="true" />
                              </span>
                            )}
                            <div>
                              <h2 className="font-display text-lg font-bold">
                                <Link href={`/specialists/${appointment.doctorId}`} className="hover:text-primary">
                                  {appointment.doctorName}
                                </Link>
                              </h2>
                              <p className="text-sm text-muted-foreground">{appointment.doctorSpecialization}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Ref <span className="font-semibold text-foreground">{appointment.bookingRef}</span>
                                {appointment.transactionId ? ` · Txn ${appointment.transactionId}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={appointment.status} />
                            <StatusBadge status={appointment.paymentStatus} kind="payment" />
                          </div>
                        </div>

                        <dl className="grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-4">
                          <div>
                            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Date</dt>
                            <dd className="mt-1 font-medium">{formatDate(appointment.date, 'EEE, d MMM yyyy')}</dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Time</dt>
                            <dd className="mt-1 font-medium tabular">
                              {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Mode</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
                              {appointment.mode === 'online' ? (
                                <Video className="size-3.5 text-teal" aria-hidden="true" />
                              ) : (
                                <MapPin className="size-3.5 text-teal" aria-hidden="true" />
                              )}
                              {appointment.mode === 'online' ? 'Online video' : 'In person'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Fee</dt>
                            <dd className="mt-1 font-semibold tabular">{formatCurrency(appointment.fee)}</dd>
                          </div>
                        </dl>

                        {appointment.symptoms && (
                          <div className="text-sm">
                            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                              Notes for the specialist
                            </p>
                            <p className="mt-1 leading-relaxed text-foreground/85">{appointment.symptoms}</p>
                          </div>
                        )}

                        {appointment.prescription && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal/30 bg-teal/5 px-4 py-3">
                            <p className="flex items-center gap-2 text-sm font-medium">
                              <FileText className="size-4 text-teal" aria-hidden="true" />
                              Digital prescription issued
                            </p>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              render={<Link href={`/prescription/${appointment.id}`} />}
                            >
                              View & print
                            </Button>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                          <div className="flex flex-wrap items-center gap-2">
                            {canPay && (
                              <PayNowButton
                                appointmentId={appointment.id}
                                size="sm"
                                label={`Pay ${formatCurrency(appointment.fee)}`}
                              />
                            )}
                            {paidPayment && (
                              <ReceiptButton payment={paidPayment} appointment={appointment} />
                            )}
                            {canManage && (
                              <AlertDialog>
                                <AlertDialogTrigger
                                  render={
                                    <Button variant="outline" size="sm" disabled={cancelling}>
                                      {cancelling ? 'Cancelling…' : 'Cancel appointment'}
                                    </Button>
                                  }
                                />
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Your slot with {appointment.doctorName} on{' '}
                                      {formatDate(appointment.date, 'EEE, d MMM')} at{' '}
                                      {formatTime(appointment.startTime)} will be released immediately for other
                                      patients.
                                      {appointment.paymentStatus === 'paid'
                                        ? ' Because this consultation is already paid, contact support to request a refund review.'
                                        : ' No payment has been taken.'}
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
                            )}
                            {appointment.status === 'completed' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1.5"
                                render={<Link href={`/specialists/${appointment.doctorId}#reviews`} />}
                              >
                                <Star aria-hidden="true" />
                                {paidPayment ? 'Write a review' : 'Leave a review'}
                              </Button>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground"
                            render={<Link href={`/specialists/${appointment.doctorId}`} />}
                          >
                            View specialist
                          </Button>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <CreditCard className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Paid appointments show a downloadable PDF receipt. Unpaid reservations keep your slot until you pay or cancel.
      </p>
    </>
  )
}
