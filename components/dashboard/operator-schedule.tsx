'use client'

import { useMemo, useState, type FormEvent } from 'react'
import useSWR from 'swr'
import {
  CalendarPlus,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency, formatDate, formatTime, todayISO } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { Slot, VerificationStatus } from '@/lib/types'

const MODE_ITEMS = [
  { value: 'in-person', label: 'In person (chamber)' },
  { value: 'online', label: 'Online video' },
]

const EMPTY_FORM = {
  date: todayISO(1),
  startTime: '10:00',
  endTime: '10:30',
  fee: '',
  mode: 'in-person' as 'in-person' | 'online',
}

type FormState = typeof EMPTY_FORM
type FieldErrors = Record<string, string>

function dayLabel(date: string) {
  if (date === todayISO()) return `Today · ${formatDate(date, 'd MMM')}`
  if (date === todayISO(1)) return `Tomorrow · ${formatDate(date, 'd MMM')}`
  return formatDate(date, 'EEEE, d MMM')
}

export function OperatorSchedule() {
  const slotsQuery = useSWR<{ slots: Slot[] }>('/api/slots?mine=1', fetchJson)
  const meQuery = useSWR<{ doctor?: { verificationStatus: VerificationStatus } | null }>('/api/auth/me', fetchJson)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Slot | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const verification = meQuery.data?.doctor?.verificationStatus
  const approved = verification === 'approved'
  const slots = slotsQuery.data?.slots ?? []

  const grouped = useMemo(() => {
    const map = new Map<string, Slot[]>()
    for (const slot of slots) {
      const list = map.get(slot.date) ?? []
      list.push(slot)
      map.set(slot.date, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [slots])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setFormError(null)
    setOpen(true)
  }

  function openEdit(slot: Slot) {
    setEditing(slot)
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.fee),
      mode: slot.mode,
    })
    setErrors({})
    setFormError(null)
    setOpen(true)
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    const nextErrors: FieldErrors = {}
    if (!form.date || form.date < todayISO()) nextErrors.date = 'Choose a future date.'
    if (!form.startTime) nextErrors.startTime = 'Choose a start time.'
    if (!form.endTime) nextErrors.endTime = 'Choose an end time.'
    if (form.startTime && form.endTime && form.startTime >= form.endTime) {
      nextErrors.endTime = 'End time must be after the start time.'
    }
    const feeNumber = Number(form.fee)
    if (!form.fee || !Number.isFinite(feeNumber) || feeNumber < 100 || feeNumber > 50000) {
      nextErrors.fee = 'Enter a fee between Tk 100 and Tk 50,000.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const payload = {
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        fee: feeNumber,
        mode: form.mode,
      }
      const response = await fetch(editing ? `/api/slots/${editing.id}` : '/api/slots', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await response.json()) as { error?: string; field?: string; message?: string }
      if (!response.ok) {
        if (data.field) setErrors({ [data.field]: data.error ?? 'Please check this field.' })
        setFormError(data.error ?? 'Could not save the slot.')
        return
      }
      toast.success(data.message ?? 'Slot saved.')
      setOpen(false)
      await slotsQuery.mutate()
    } catch {
      setFormError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteSlot(slot: Slot) {
    setDeletingId(slot.id)
    try {
      const response = await fetch(`/api/slots/${slot.id}`, { method: 'DELETE' })
      const data = (await response.json()) as { error?: string; message?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not remove this slot.')
        return
      }
      toast.success('Slot removed.')
      await slotsQuery.mutate()
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Specialist workspace"
        title="My schedule"
        description="Publish consultation slots by date, time, mode and fee. Overlapping slots are blocked and booked slots are protected from edits."
        actions={
          <Button className="gap-1.5" onClick={openCreate} disabled={!approved}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Add slot
          </Button>
        }
      />

      {verification && !approved && (
        <Alert>
          <Clock3 />
          <AlertTitle>
            {verification === 'pending'
              ? 'Slot publishing unlocks after approval'
              : 'Your profile is not approved for publishing'}
          </AlertTitle>
          <AlertDescription>
            {verification === 'pending'
              ? 'Your credentials are waiting for admin review. Once approved, your public profile goes live and you can add consultation slots here.'
              : 'Contact support to review your application and resubmit your credentials.'}
          </AlertDescription>
        </Alert>
      )}

      {slotsQuery.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your schedule</AlertTitle>
          <AlertDescription>{slotsQuery.error.message}</AlertDescription>
        </Alert>
      )}

      {slotsQuery.isLoading && !slotsQuery.data ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : slots.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarPlus />
            </EmptyMedia>
            <EmptyTitle>No upcoming slots published</EmptyTitle>
            <EmptyDescription>
              Add consultation slots so patients can book you online or in person. Slots appear on your public profile
              immediately.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          {grouped.map(([date, daySlots]) => (
            <section key={date} className="overflow-hidden rounded-2xl border border-border bg-card">
              <header className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-3.5">
                <h2 className="font-display text-sm font-bold">{dayLabel(date)}</h2>
                <span className="text-xs text-muted-foreground tabular">
                  {daySlots.length} slot{daySlots.length === 1 ? '' : 's'} ·{' '}
                  {daySlots.filter((s) => s.status === 'open').length} open
                </span>
              </header>
              <ul className="divide-y divide-border">
                {daySlots.map((slot) => (
                  <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      <p className="min-w-36 text-sm font-semibold tabular">
                        {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        {slot.mode === 'online' ? (
                          <Video className="size-3.5 text-teal" aria-hidden="true" />
                        ) : (
                          <MapPin className="size-3.5 text-teal" aria-hidden="true" />
                        )}
                        {slot.mode === 'online' ? 'Online video' : 'In person'}
                      </p>
                      <p className="text-sm font-semibold tabular">{formatCurrency(slot.fee)}</p>
                      <Badge
                        variant="outline"
                        className={
                          slot.status === 'open'
                            ? 'border-teal/40 bg-teal/10 font-semibold text-teal'
                            : slot.status === 'booked'
                              ? 'border-info/35 bg-info/10 font-semibold text-info'
                              : 'border-border bg-muted font-semibold text-muted-foreground'
                        }
                      >
                        {slot.status === 'open' ? 'Open' : slot.status === 'booked' ? 'Booked' : 'Closed'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => openEdit(slot)}
                        disabled={slot.status === 'booked'}
                        title={slot.status === 'booked' ? 'Booked slots cannot be edited' : undefined}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1.5 text-destructive"
                              disabled={slot.status === 'booked' || deletingId === slot.id}
                              title={slot.status === 'booked' ? 'Booked slots cannot be removed' : undefined}
                            >
                              <Trash2 aria-hidden="true" />
                              Remove
                            </Button>
                          }
                        />
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove this slot?</AlertDialogTitle>
                            <AlertDialogDescription>
                              {formatDate(slot.date, 'EEEE, d MMM')} at {formatTime(slot.startTime)} will no longer
                              be bookable by patients. This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep slot</AlertDialogCancel>
                            <AlertDialogAction variant="destructive" onClick={() => deleteSlot(slot)}>
                              Remove slot
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit consultation slot' : 'Add consultation slot'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update the time, mode or fee. Changes apply immediately to the public profile.'
                : 'Publish a new bookable slot. Overlapping times on the same day are rejected automatically.'}
            </DialogDescription>
          </DialogHeader>

          {formError && (
            <Alert variant="destructive">
              <AlertTitle>Slot not saved</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.date)}>
                <FieldLabel htmlFor="slot-date">Date</FieldLabel>
                <Input
                  id="slot-date"
                  type="date"
                  min={todayISO()}
                  value={form.date}
                  onChange={(event) => update('date', event.target.value)}
                  aria-invalid={Boolean(errors.date)}
                />
                <FieldError>{errors.date}</FieldError>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.startTime)}>
                  <FieldLabel htmlFor="slot-start">Start time</FieldLabel>
                  <Input
                    id="slot-start"
                    type="time"
                    value={form.startTime}
                    onChange={(event) => update('startTime', event.target.value)}
                    aria-invalid={Boolean(errors.startTime)}
                  />
                  <FieldError>{errors.startTime}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.endTime)}>
                  <FieldLabel htmlFor="slot-end">End time</FieldLabel>
                  <Input
                    id="slot-end"
                    type="time"
                    value={form.endTime}
                    onChange={(event) => update('endTime', event.target.value)}
                    aria-invalid={Boolean(errors.endTime)}
                  />
                  <FieldError>{errors.endTime}</FieldError>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.fee)}>
                  <FieldLabel htmlFor="slot-fee">Consultation fee (Tk)</FieldLabel>
                  <Input
                    id="slot-fee"
                    type="number"
                    min={100}
                    max={50000}
                    step={50}
                    value={form.fee}
                    onChange={(event) => update('fee', event.target.value)}
                    aria-invalid={Boolean(errors.fee)}
                    placeholder="e.g. 1200"
                  />
                  <FieldDescription>Charged exactly as shown, with no extra platform fee.</FieldDescription>
                  <FieldError>{errors.fee}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.mode)}>
                  <FieldLabel htmlFor="slot-mode">Mode</FieldLabel>
                  <Select
                    items={MODE_ITEMS}
                    value={form.mode}
                    onValueChange={(value) => update('mode', (value as FormState['mode']) ?? 'in-person')}
                  >
                    <SelectTrigger id="slot-mode" className="h-8 w-full">
                      <SelectValue placeholder="Choose mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {MODE_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{errors.mode}</FieldError>
                </Field>
              </div>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !approved} className="gap-2">
                {submitting && <Spinner data-icon="inline-start" />}
                {submitting ? 'Saving…' : editing ? 'Save changes' : 'Publish slot'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
