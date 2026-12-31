'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CalendarClock, MapPin, ShieldCheck, Video } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { formatCurrency, formatDate, formatTime, todayISO } from '@/lib/format'
import type { Slot } from '@/lib/types'

interface BookingPanelProps {
  doctorId: string
  doctorName: string
  fee: number
  slots: Slot[]
  isAuthenticated: boolean
  isPatient: boolean
}

function slotDuration(start: string, end: string) {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  return Math.max(0, eh * 60 + em - (sh * 60 + sm))
}

function dayHeading(date: string) {
  if (date === todayISO()) return `Today · ${formatDate(date, 'd MMM')}`
  if (date === todayISO(1)) return `Tomorrow · ${formatDate(date, 'd MMM')}`
  return formatDate(date, 'EEE, d MMM')
}

export function BookingPanel({
  doctorId,
  doctorName,
  fee,
  slots,
  isAuthenticated,
  isPatient,
}: BookingPanelProps) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [symptoms, setSymptoms] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const grouped = useMemo(() => {
    const map = new Map<string, Slot[]>()
    for (const slot of slots) {
      const list = map.get(slot.date) ?? []
      list.push(slot)
      map.set(slot.date, list)
    }
    return [...map.entries()]
  }, [slots])

  const selected = slots.find((s) => s.id === selectedId) ?? null

  async function reserve() {
    if (!selected) {
      toast.error('Choose a consultation slot first.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId: selected.id, symptoms: symptoms.trim() || undefined }),
      })
      const data = (await response.json()) as { appointment?: { id: string }; error?: string }

      if (response.status === 401) {
        toast.info('Please sign in to reserve this slot.')
        router.push(`/login?next=/specialists/${doctorId}`)
        return
      }
      if (!response.ok || !data.appointment) {
        toast.error(data.error ?? 'Could not reserve this slot.')
        if (response.status === 409) {
          setSelectedId(null)
          router.refresh()
        }
        return
      }
      toast.success('Slot reserved. Complete the consultation fee to confirm.')
      router.push(`/checkout/${data.appointment.id}`)
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Consultation fee</p>
          <p className="font-display text-3xl font-extrabold tabular">{formatCurrency(fee)}</p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-teal" aria-hidden="true" />
          Secure payment
        </p>
      </div>

      {!isAuthenticated ? (
        <Alert>
          <CalendarClock />
          <AlertTitle>Sign in to reserve a slot</AlertTitle>
          <AlertDescription>
            Create a free patient account or sign in to book with {doctorName}. Slots are locked the moment you
            reserve one.
          </AlertDescription>
        </Alert>
      ) : !isPatient ? (
        <Alert>
          <ShieldCheck />
          <AlertTitle>Patient account required</AlertTitle>
          <AlertDescription>
            You are signed in with a staff account. Sign in as a patient to book consultations — manage your
            specialist profile from your dashboard instead.
          </AlertDescription>
        </Alert>
      ) : null}

      {grouped.length === 0 ? (
        <Empty className="border border-dashed border-border py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarClock />
            </EmptyMedia>
            <EmptyTitle>No open slots right now</EmptyTitle>
            <EmptyDescription>
              {doctorName.split(' ').slice(0, 2).join(' ')} has not published upcoming slots. Save this specialist
              and check back soon, or browse other verified specialists.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex max-h-[22rem] flex-col gap-4 overflow-y-auto pr-1" role="group" aria-label="Available consultation slots">
          {grouped.map(([date, daySlots]) => (
            <div key={date} className="flex flex-col gap-2">
              <h4 className="sticky top-0 z-10 bg-card py-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {dayHeading(date)}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {daySlots.map((slot) => {
                  const active = selectedId === slot.id
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-pressed={active}
                      disabled={!isPatient}
                      onClick={() => setSelectedId(active ? null : slot.id)}
                      className={cn(
                        'flex flex-col gap-1 rounded-xl border px-3 py-2 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60',
                        active
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border bg-background hover:border-primary/40 hover:bg-muted/60'
                      )}
                    >
                      <span className="font-semibold tabular">{formatTime(slot.startTime)}</span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-[11px]',
                          active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                        )}
                      >
                        {slot.mode === 'online' ? (
                          <Video className="size-3" aria-hidden="true" />
                        ) : (
                          <MapPin className="size-3" aria-hidden="true" />
                        )}
                        {slotDuration(slot.startTime, slot.endTime)} min ·{' '}
                        {slot.mode === 'online' ? 'Online video' : 'In person'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isAuthenticated && grouped.length > 0 && (
        <Button className="h-10 w-full" render={<Link href={`/login?next=/specialists/${doctorId}`} />}>
          Sign in to book
        </Button>
      )}

      {isPatient && selected && (
        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <div className="rounded-xl bg-muted/70 p-3.5 text-sm">
            <p className="flex items-center justify-between gap-2 font-semibold">
              <span>{dayHeading(selected.date)}</span>
              <span className="tabular">{formatTime(selected.startTime)}</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              {selected.mode === 'online' ? (
                <>
                  <Video className="size-3.5" aria-hidden="true" /> Online video consultation
                </>
              ) : (
                <>
                  <MapPin className="size-3.5" aria-hidden="true" /> In person · {selected.clinic}
                </>
              )}
            </p>
          </div>

          <Field>
            <FieldLabel htmlFor="booking-symptoms">Symptoms or reason for visit (optional)</FieldLabel>
            <Textarea
              id="booking-symptoms"
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value.slice(0, 1000))}
              placeholder="Briefly describe what you'd like to discuss so the doctor can prepare."
              rows={3}
              className="resize-none"
            />
            <FieldDescription>Shared only with your specialist. {symptoms.length}/1000</FieldDescription>
          </Field>

          <Button className="h-10 w-full gap-2" onClick={reserve} disabled={submitting}>
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting ? 'Reserving slot…' : `Reserve & continue · ${formatCurrency(selected.fee)}`}
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Reserving locks this slot for you. Your appointment is confirmed as soon as payment is verified — you can
            pay or cancel from your dashboard.
          </p>
        </div>
      )}
    </div>
  )
}
