'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import {
  CalendarClock,
  CheckCircle2,
  CirclePlay,
  FileText,
  MapPin,
  Phone,
  Search,
  Stethoscope,
  UserCheck,
  UserX,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { formatCurrency, formatDate, formatTime, initials } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Appointment } from '@/lib/types'

const TABS = [
  { value: 'active', label: 'Active queue' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const

type TabValue = (typeof TABS)[number]['value']

export function OperatorPatients() {
  const { data, error, isLoading, mutate } = useSWR<{ appointments: Appointment[] }>('/api/appointments', fetchJson)
  const [tab, setTab] = useState<TabValue>('active')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [prescriptionDraft, setPrescriptionDraft] = useState('')
  const [notesUrlDraft, setNotesUrlDraft] = useState('')
  const [notesTitleDraft, setNotesTitleDraft] = useState('')

  const all = useMemo(() => data?.appointments ?? [], [data])

  const grouped = useMemo(() => {
    const term = search.trim().toLowerCase()
    const matches = (a: Appointment) =>
      !term ||
      [a.patientName, a.patientEmail, a.bookingRef, a.transactionId ?? ''].some((value) =>
        value.toLowerCase().includes(term)
      )

    const filtered = all.filter(matches)
    return {
      active: filtered
        .filter((a) => ['pending', 'confirmed', 'in-progress'].includes(a.status))
        .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)),
      completed: filtered
        .filter((a) => a.status === 'completed')
        .sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`)),
      cancelled: filtered
        .filter((a) => a.status === 'cancelled')
        .sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`)),
    } as Record<TabValue, Appointment[]>
  }, [all, search])

  const selected = all.find((a) => a.id === selectedId) ?? null

  function openAppointment(appointment: Appointment) {
    setSelectedId(appointment.id)
    setPrescriptionDraft(appointment.prescription ?? '')
    setNotesUrlDraft(appointment.notesUrl ?? '')
    setNotesTitleDraft(appointment.notesTitle ?? '')
  }

  async function runAction(appointment: Appointment, body: Record<string, unknown>, actionKey: string) {
    setBusy(actionKey)
    try {
      const response = await fetch(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = (await response.json()) as { error?: string; message?: string }
      if (!response.ok) {
        toast.error(result.error ?? 'This action could not be completed.')
        return false
      }
      toast.success(result.message ?? 'Appointment updated.')
      await mutate()
      return true
    } catch {
      toast.error('Network error. Please try again.')
      return false
    } finally {
      setBusy(null)
    }
  }

  async function savePrescription(appointment: Appointment) {
    if (prescriptionDraft.trim().length < 5) {
      toast.error('Write a prescription before saving.')
      return
    }
    await runAction(appointment, { action: 'prescription', prescription: prescriptionDraft.trim() }, 'prescription')
  }

  async function saveNotes(appointment: Appointment) {
    await runAction(
      appointment,
      {
        action: 'notes',
        notesUrl: notesUrlDraft.trim(),
        notesTitle: notesTitleDraft.trim() || 'Clinical note',
      },
      'notes'
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Specialist workspace"
        title="Patient queue"
        description="Confirm bookings, move consultations from Pending to In Progress to Completed, mark attendance and issue digital prescriptions."
      />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your queue</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="queue-search" className="sr-only">
            Search patients or booking reference
          </label>
          <Input
            id="queue-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient, email or booking ref"
            className="h-9 pl-9"
          />
        </div>
      </div>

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
            {isLoading && !data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-28 rounded-2xl" />
                ))}
              </div>
            ) : grouped[item.value].length === 0 ? (
              <Empty className="border border-dashed border-border bg-card py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Stethoscope />
                  </EmptyMedia>
                  <EmptyTitle>
                    {search.trim()
                      ? 'No patients match your search'
                      : item.value === 'active'
                        ? 'Your active queue is empty'
                        : item.value === 'completed'
                          ? 'No completed consultations yet'
                          : 'No cancelled appointments'}
                  </EmptyTitle>
                  <EmptyDescription>
                    {item.value === 'active'
                      ? 'New bookings will appear here as soon as patients reserve your published slots.'
                      : 'Appointments move here as you and your patients progress through the workflow.'}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-3">
                {grouped[item.value].map((appointment) => (
                  <li key={appointment.id}>
                    <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-sm font-bold text-primary">
                          {initials(appointment.patientName)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-base font-bold">{appointment.patientName}</h2>
                            <span className="text-xs text-muted-foreground">Ref {appointment.bookingRef}</span>
                          </div>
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
                            <span className="font-semibold text-foreground tabular">{formatCurrency(appointment.fee)}</span>
                            {appointment.attended === true && (
                              <span className="inline-flex items-center gap-1 font-semibold text-success">
                                <UserCheck className="size-3.5" aria-hidden="true" />
                                Attended
                              </span>
                            )}
                            {appointment.attended === false && (
                              <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                                <UserX className="size-3.5" aria-hidden="true" />
                                No-show
                              </span>
                            )}
                          </p>
                          {appointment.symptoms && (
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                              {appointment.symptoms}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={appointment.status} />
                        <StatusBadge status={appointment.paymentStatus} kind="payment" />
                        <Button variant="outline" size="sm" onClick={() => openAppointment(appointment)}>
                          Manage
                        </Button>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      >
        <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-xl">
          {selected && (
            <>
              <SheetHeader className="border-b border-border px-5 py-4 text-left">
                <SheetTitle className="flex flex-wrap items-center gap-2 text-lg">
                  {selected.patientName}
                  <StatusBadge status={selected.status} />
                  <StatusBadge status={selected.paymentStatus} kind="payment" />
                </SheetTitle>
                <SheetDescription>
                  {selected.bookingRef} · {formatDate(selected.date, 'EEEE, d MMMM yyyy')} ·{' '}
                  {formatTime(selected.startTime)} – {formatTime(selected.endTime)}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-6 px-5 py-5">
                <section aria-label="Patient details" className="grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Patient</p>
                    <p className="mt-1 font-medium">{selected.patientName}</p>
                    <p className="text-xs break-all text-muted-foreground">{selected.patientEmail}</p>
                    {selected.patientPhone && (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone className="size-3" aria-hidden="true" />
                        {selected.patientPhone}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Consultation
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-medium">
                      {selected.mode === 'online' ? (
                        <Video className="size-3.5 text-teal" aria-hidden="true" />
                      ) : (
                        <MapPin className="size-3.5 text-teal" aria-hidden="true" />
                      )}
                      {selected.mode === 'online' ? 'Online video' : selected.clinic}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground tabular">
                      {formatCurrency(selected.fee)}
                      {selected.transactionId ? ` · Txn ${selected.transactionId}` : ' · Not paid yet'}
                    </p>
                  </div>
                  {selected.symptoms && (
                    <div className="sm:col-span-2">
                      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        Reported symptoms
                      </p>
                      <p className="mt-1 leading-relaxed text-foreground/85">{selected.symptoms}</p>
                    </div>
                  )}
                </section>

                <section className="flex flex-col gap-3">
                  <h3 className="font-display text-base font-bold">Consultation progress</h3>
                  <div className="flex flex-col gap-2 rounded-2xl border border-border p-3.5 text-xs text-muted-foreground">
                    <div className="grid grid-cols-3 gap-2">
                      {(['pending', 'confirmed', 'in-progress', 'completed'] as const).map((step, index) => {
                        const order = ['pending', 'confirmed', 'in-progress', 'completed']
                        const currentIndex = order.indexOf(selected.status)
                        const stepIndex = order.indexOf(step)
                        const reached = currentIndex >= stepIndex && selected.status !== 'cancelled'
                        return (
                          <div
                            key={step}
                            className={cn(
                              'flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-semibold',
                              index === 3 && 'col-span-3 sm:col-span-1',
                              reached
                                ? 'border-teal/40 bg-teal/10 text-teal'
                                : 'border-border bg-background text-muted-foreground'
                            )}
                          >
                            <span className="font-display tabular">{index + 1}</span>
                            {step === 'in-progress' ? 'In Progress' : step.replace(/^\w/, (c) => c.toUpperCase())}
                          </div>
                        )
                      })}
                    </div>
                    {selected.status === 'cancelled' && (
                      <p className="mt-1 text-destructive">
                        This appointment was cancelled{selected.attended === false ? ' and marked as a no-show' : ''}.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selected.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={busy !== null}
                        onClick={() => runAction(selected, { action: 'confirm' }, 'confirm')}
                      >
                        {busy === 'confirm' ? <Spinner /> : <CheckCircle2 aria-hidden="true" />}
                        Confirm booking
                      </Button>
                    )}
                    {['pending', 'confirmed'].includes(selected.status) && (
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={busy !== null}
                        onClick={() => runAction(selected, { action: 'start' }, 'start')}
                      >
                        {busy === 'start' ? <Spinner /> : <CirclePlay aria-hidden="true" />}
                        Start consultation
                      </Button>
                    )}
                    {selected.status === 'in-progress' && (
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={busy !== null}
                        onClick={() => runAction(selected, { action: 'complete' }, 'complete')}
                      >
                        {busy === 'complete' ? <Spinner /> : <CheckCircle2 aria-hidden="true" />}
                        Mark completed
                      </Button>
                    )}
                    {['in-progress', 'completed'].includes(selected.status) && selected.attended !== true && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={busy !== null}
                        onClick={() => runAction(selected, { action: 'attend' }, 'attend')}
                      >
                        {busy === 'attend' ? <Spinner /> : <UserCheck aria-hidden="true" />}
                        Mark attended
                      </Button>
                    )}
                    {['pending', 'confirmed'].includes(selected.status) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-destructive"
                        disabled={busy !== null}
                        onClick={() => runAction(selected, { action: 'no-show' }, 'no-show')}
                      >
                        {busy === 'no-show' ? <Spinner /> : <UserX aria-hidden="true" />}
                        Record no-show
                      </Button>
                    )}
                  </div>
                </section>

                <section className="flex flex-col gap-3 border-t border-border pt-5">
                  <div>
                    <h3 className="font-display text-base font-bold">Digital prescription</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Available once the consultation has started. The patient sees it instantly in their dashboard
                      and can print it.
                    </p>
                  </div>
                  <Field>
                    <FieldLabel htmlFor="queue-prescription">Prescription</FieldLabel>
                    <Textarea
                      id="queue-prescription"
                      value={prescriptionDraft}
                      onChange={(event) => setPrescriptionDraft(event.target.value.slice(0, 4000))}
                      rows={5}
                      disabled={!['in-progress', 'completed'].includes(selected.status)}
                      placeholder={'Tab. Metoprolol 25 mg — once daily after breakfast for 30 days.\nLow-salt diet, review in 4 weeks.'}
                    />
                    <FieldDescription>
                      {['in-progress', 'completed'].includes(selected.status)
                        ? `${prescriptionDraft.length}/4000 characters`
                        : 'Start the consultation to enable prescribing.'}
                    </FieldDescription>
                  </Field>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      className="gap-1.5"
                      disabled={busy !== null || !['in-progress', 'completed'].includes(selected.status)}
                      onClick={() => savePrescription(selected)}
                    >
                      {busy === 'prescription' ? <Spinner /> : <FileText aria-hidden="true" />}
                      {selected.prescription ? 'Update prescription' : 'Issue prescription'}
                    </Button>
                    {selected.prescription && (
                      <Button
                        size="sm"
                        variant="outline"
                        render={<Link href={`/prescription/${selected.id}`} target="_blank" />}
                      >
                        Preview
                      </Button>
                    )}
                  </div>
                </section>

                <section className="flex flex-col gap-3 border-t border-border pt-5">
                  <div>
                    <h3 className="font-display text-base font-bold">Clinical note link</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Attach an external lab report or note URL that the patient can open from their dashboard.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="queue-notes-title">Title</FieldLabel>
                      <Input
                        id="queue-notes-title"
                        value={notesTitleDraft}
                        onChange={(event) => setNotesTitleDraft(event.target.value.slice(0, 120))}
                        placeholder="e.g. ECG report"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="queue-notes-url">URL</FieldLabel>
                      <Input
                        id="queue-notes-url"
                        value={notesUrlDraft}
                        onChange={(event) => setNotesUrlDraft(event.target.value.slice(0, 500))}
                        placeholder="https://…"
                      />
                    </Field>
                  </div>
                  <div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={busy !== null}
                      onClick={() => saveNotes(selected)}
                    >
                      {busy === 'notes' ? <Spinner /> : <FileText aria-hidden="true" />}
                      Save note link
                    </Button>
                  </div>
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
