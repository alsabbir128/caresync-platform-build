'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  ExternalLink,
  FileText,
  RotateCcw,
  Search,
  ShieldCheck,
  ShieldX,
  Stethoscope,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { getDepartment } from '@/lib/constants'
import { formatCurrency, formatDate, initials } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { DoctorDetail } from '@/lib/types'

const TABS = [
  { value: 'pending', label: 'Pending review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All specialists' },
] as const

type TabValue = (typeof TABS)[number]['value']

export function AdminDoctors() {
  const [tab, setTab] = useState<TabValue>('pending')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const query = useSWR<{ doctors: DoctorDetail[] }>(`/api/admin/doctors?status=${tab}`, fetchJson)
  const doctors = query.data?.doctors ?? []

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return doctors
    return doctors.filter((d) =>
      [d.name, d.email, d.licenseNumber, d.department, d.city].some((v) => v.toLowerCase().includes(term))
    )
  }, [doctors, search])

  const pendingCount = doctors.filter((d) => d.verificationStatus === 'pending').length
  const selected = doctors.find((d) => d.id === selectedId) ?? null

  function openDoctor(doctor: DoctorDetail) {
    setSelectedId(doctor.id)
    setRejectReason('')
  }

  async function act(doctor: DoctorDetail, action: string, reason?: string) {
    setBusy(action)
    try {
      const response = await fetch(`/api/admin/doctors/${doctor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason }),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not update this specialist.')
        return
      }
      toast.success(data.message ?? 'Specialist updated.')
      await query.mutate()
      if (['reject', 'approve', 'suspend'].includes(action)) setSelectedId(null)
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Doctor verification"
        description="Inspect submitted licenses and board certificates, approve new applications, toggle verified badges and suspend accounts that need review."
      />

      <Alert>
        <ShieldCheck />
        <AlertTitle>Pending applications are hidden from patients</AlertTitle>
        <AlertDescription>
          Approving an application publishes the specialist profile and unlocks slot publishing. Rejections store a
          reason for your records and are visible to the specialist.
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="doctor-admin-search" className="sr-only">
            Search specialists
          </label>
          <Input
            id="doctor-admin-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, license or department"
            className="h-9 pl-9"
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
        <TabsList>
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="px-3">
              {item.label}
              {item.value === 'pending' && pendingCount > 0 && (
                <span className="rounded-full bg-warning/25 px-1.5 text-[10px] font-bold tabular">{pendingCount}</span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((item) => (
          <TabsContent key={item.value} value={item.value} className="mt-4">
            {query.isLoading && !query.data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-28 rounded-2xl" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <Empty className="border border-dashed border-border bg-card py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Stethoscope />
                  </EmptyMedia>
                  <EmptyTitle>{search.trim() ? 'No specialists match your search' : 'Nothing in this queue'}</EmptyTitle>
                  <EmptyDescription>
                    {item.value === 'pending'
                      ? 'New specialist applications will appear here for credential review.'
                      : 'Try another filter to see specialists in other states.'}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-3">
                {filtered.map((doctor) => {
                  const department = getDepartment(doctor.department)
                  return (
                    <li key={doctor.id}>
                      <article className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
                        <div className="flex min-w-0 flex-1 gap-4">
                          {doctor.image ? (
                            <img src={doctor.image} alt="" className="size-16 shrink-0 rounded-2xl object-cover ring-1 ring-border" />
                          ) : (
                            <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-accent font-display text-lg font-bold text-accent-foreground">
                              {initials(doctor.name)}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="font-display text-base font-bold">{doctor.name}</h2>
                              <StatusBadge status={doctor.verificationStatus} kind="generic" />
                              {doctor.verified && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-teal/12 px-2 py-0.5 text-[11px] font-semibold text-teal">
                                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                                  Verified badge
                                </span>
                              )}
                              {doctor.status === 'suspended' && (
                                <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                                  Suspended
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              {doctor.specialization} · {department?.name ?? doctor.department} · {doctor.city}
                            </p>
                            <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                              <span>License <span className="font-semibold text-foreground">{doctor.licenseNumber}</span></span>
                              <span>{doctor.experienceYears} yrs experience</span>
                              <span>{formatCurrency(doctor.consultationFee)}</span>
                              <span>Applied {formatDate(doctor.createdAt, 'd MMM yyyy')}</span>
                            </p>
                            <p className="mt-1 truncate text-xs text-muted-foreground">
                              {doctor.email} · {doctor.documents.length} document{doctor.documents.length === 1 ? '' : 's'} submitted
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {doctor.verificationStatus === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                className="gap-1.5"
                                disabled={busy !== null}
                                onClick={() => act(doctor, 'approve')}
                              >
                                {busy === 'approve' ? <Spinner /> : <CheckCircle2 aria-hidden="true" />}
                                Approve
                              </Button>
                              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => openDoctor(doctor)}>
                                Review documents
                              </Button>
                            </>
                          )}
                          {doctor.verificationStatus === 'approved' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1.5"
                                disabled={busy !== null}
                                onClick={() => act(doctor, doctor.verified ? 'unverify' : 'verify')}
                              >
                                {busy === 'verify' || busy === 'unverify' ? (
                                  <Spinner />
                                ) : doctor.verified ? (
                                  <ShieldX aria-hidden="true" />
                                ) : (
                                  <BadgeCheck aria-hidden="true" />
                                )}
                                {doctor.verified ? 'Remove badge' : 'Mark verified'}
                              </Button>
                              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => openDoctor(doctor)}>
                                Manage
                              </Button>
                            </>
                          )}
                          {doctor.verificationStatus === 'rejected' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5"
                              disabled={busy !== null}
                              onClick={() => act(doctor, 'approve')}
                            >
                              <RotateCcw aria-hidden="true" />
                              Approve now
                            </Button>
                          )}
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

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  {selected.specialization} · {selected.qualifications} · License {selected.licenseNumber}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.verificationStatus} kind="generic" />
                  <StatusBadge status={selected.status} kind="generic" />
                  {selected.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal/12 px-2 py-0.5 text-[11px] font-semibold text-teal">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified badge active
                    </span>
                  )}
                </div>

                <dl className="grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Email</dt>
                    <dd className="mt-1 break-all font-medium">{selected.email}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Department</dt>
                    <dd className="mt-1 font-medium">{getDepartment(selected.department)?.name ?? selected.department}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Chamber</dt>
                    <dd className="mt-1 font-medium">{selected.clinic}</dd>
                    <dd className="text-xs text-muted-foreground">{selected.address}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Experience & fee</dt>
                    <dd className="mt-1 font-medium">
                      {selected.experienceYears} years · {formatCurrency(selected.consultationFee)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Biography</dt>
                    <dd className="mt-1 leading-relaxed text-foreground/85">{selected.bio}</dd>
                  </div>
                  {selected.rejectionReason && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] font-semibold tracking-wide text-destructive uppercase">Rejection reason</dt>
                      <dd className="mt-1 text-sm text-destructive">{selected.rejectionReason}</dd>
                    </div>
                  )}
                </dl>

                <section>
                  <h3 className="mb-2 flex items-center gap-2 font-display text-sm font-bold">
                    <FileText className="size-4 text-teal" aria-hidden="true" />
                    Submitted credential documents
                  </h3>
                  {selected.documents.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                      No documents were attached to this application.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {selected.documents.map((doc) => (
                        <a
                          key={doc}
                          href={doc}
                          target="_blank"
                          rel="noreferrer"
                          className="group overflow-hidden rounded-xl border border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <img src={doc} alt="Submitted credential document" className="h-36 w-full object-cover" />
                          <span className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium">
                            Open document
                            <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </section>

                {selected.verificationStatus !== 'approved' && (
                  <section className="flex flex-col gap-3 rounded-2xl border border-border p-4">
                    <Field>
                      <FieldLabel htmlFor="reject-reason">Rejection reason (optional)</FieldLabel>
                      <Textarea
                        id="reject-reason"
                        value={rejectReason}
                        onChange={(event) => setRejectReason(event.target.value.slice(0, 300))}
                        rows={2}
                        placeholder="Explain what needs to be corrected in the application."
                      />
                    </Field>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={busy !== null}
                        onClick={() => act(selected, 'approve')}
                      >
                        {busy === 'approve' ? <Spinner /> : <CheckCircle2 aria-hidden="true" />}
                        Approve application
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-destructive"
                        disabled={busy !== null}
                        onClick={() => act(selected, 'reject', rejectReason.trim())}
                      >
                        {busy === 'reject' ? <Spinner /> : <XCircle aria-hidden="true" />}
                        Reject application
                      </Button>
                    </div>
                  </section>
                )}

                <section className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  {selected.status === 'active' ? (
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button variant="outline" size="sm" className="gap-1.5 text-destructive" disabled={busy !== null}>
                            <Ban aria-hidden="true" />
                            Suspend specialist
                          </Button>
                        }
                      />
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Suspend {selected.name}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Suspending removes the profile from patient search and blocks sign-in immediately. You
                            can reactivate the account at any time.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep active</AlertDialogCancel>
                          <AlertDialogAction variant="destructive" onClick={() => act(selected, 'suspend')}>
                            Suspend account
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      disabled={busy !== null}
                      onClick={() => act(selected, 'reactivate')}
                    >
                      <RotateCcw aria-hidden="true" />
                      Reactivate account
                    </Button>
                  )}
                  {selected.verificationStatus === 'approved' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      disabled={busy !== null}
                      onClick={() => act(selected, selected.verified ? 'unverify' : 'verify')}
                    >
                      <BadgeCheck aria-hidden="true" />
                      {selected.verified ? 'Remove verified badge' : 'Add verified badge'}
                    </Button>
                  )}
                </section>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
