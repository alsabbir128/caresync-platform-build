import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { ArrowLeft, FileText, Stethoscope } from 'lucide-react'
import { Logo } from '@/components/logo'
import { PrintButton } from '@/components/print-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { dashboardPath } from '@/lib/constants'
import { formatDate, formatTime } from '@/lib/format'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { toAppointment } from '@/lib/server/serializers'
import type { AppointmentDoc, DoctorDoc } from '@/lib/server/documents'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Digital Prescription',
  robots: { index: false, follow: false },
}

export default async function PrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSessionUser()
  if (!session) redirect(`/login?next=/prescription/${id}`)
  if (!ObjectId.isValid(id)) notFound()

  const db = await getDb()
  const doc = await db.collection<AppointmentDoc>(COLLECTIONS.appointments).findOne({ _id: new ObjectId(id) })
  if (!doc) notFound()

  let authorized = doc.patientId.toString() === session.id || session.role === 'admin'
  if (!authorized && session.role === 'operator') {
    const doctorDoc = await db
      .collection<DoctorDoc>(COLLECTIONS.doctors)
      .findOne({ userId: new ObjectId(session.id) })
    authorized = Boolean(doctorDoc && doctorDoc._id.equals(doc.doctorId))
  }
  if (!authorized) notFound()

  const appointment = toAppointment(doc)
  const doctor = await db.collection<DoctorDoc>(COLLECTIONS.doctors).findOne({ _id: doc.doctorId })

  if (!appointment.prescription) {
    return (
      <div className="flex min-h-dvh flex-col bg-background">
        <div className="shell flex items-center justify-between py-4">
          <Logo />
        </div>
        <main className="shell flex max-w-xl flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <FileText className="size-6" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-extrabold">No prescription issued yet</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            A digital prescription appears here once {appointment.doctorName} issues it during or after your
            consultation.
          </p>
          <Button variant="outline" className="gap-1.5" render={<Link href={dashboardPath(session.role)} />}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to dashboard
          </Button>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card print:hidden">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-4">
            <Logo />
            <Link
              href={dashboardPath(session.role)}
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to dashboard
            </Link>
          </div>
          <PrintButton />
        </div>
      </header>

      <main className="shell max-w-3xl py-8 print:max-w-none print:py-0">
        <article className="rounded-3xl border border-border bg-card p-6 shadow-[0_30px_80px_-50px_rgba(10,40,90,0.5)] sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div className="flex gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <Stethoscope className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-display text-xl font-extrabold">{appointment.doctorName}</h1>
                <p className="text-sm text-muted-foreground">{appointment.doctorSpecialization}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {doctor?.qualifications ?? appointment.doctorSpecialization}
                </p>
                <p className="text-xs text-muted-foreground">
                  {appointment.clinic}
                  {doctor?.licenseNumber ? ` · License ${doctor.licenseNumber}` : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Logo />
              <Badge variant="outline" className="border-teal/30 bg-teal/10 font-semibold text-teal">
                Digital prescription
              </Badge>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-3 print:bg-transparent">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Patient</dt>
              <dd className="mt-1 font-semibold">{appointment.patientName}</dd>
              <dd className="text-xs text-muted-foreground">{appointment.bookingRef}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Date</dt>
              <dd className="mt-1 font-semibold">{formatDate(appointment.date, 'd MMM yyyy')}</dd>
              <dd className="text-xs text-muted-foreground tabular">{formatTime(appointment.startTime)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Consultation</dt>
              <dd className="mt-1 font-semibold capitalize">{appointment.mode.replace('-', ' ')}</dd>
              <dd className="text-xs text-muted-foreground capitalize">{appointment.status.replace('-', ' ')}</dd>
            </div>
          </dl>

          {appointment.symptoms && (
            <section className="mt-6">
              <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Presented with
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{appointment.symptoms}</p>
            </section>
          )}

          <section className="mt-7">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold text-primary" aria-hidden="true">
                Rx
              </span>
              <h2 className="font-display text-lg font-bold">Prescription</h2>
            </div>
            <p className="mt-4 rounded-2xl border border-border p-5 text-sm leading-7 whitespace-pre-line text-foreground print:border-0 print:p-0">
              {appointment.prescription}
            </p>
          </section>

          {appointment.notesUrl && (
            <section className="mt-6 print:hidden">
              <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Attached note
              </h2>
              <a
                href={appointment.notesUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                <FileText className="size-4" aria-hidden="true" />
                {appointment.notesTitle ?? 'Clinical note'}
              </a>
            </section>
          )}

          <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-border pt-6">
            <div>
              <div className="h-10 w-48 border-b border-foreground/40" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">{appointment.doctorName}</p>
              <p className="text-xs text-muted-foreground">
                Electronically issued via CareSync · {formatDate(appointment.updatedAt, 'd MMM yyyy')}
              </p>
            </div>
            <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
              This digital prescription is valid when presented with the booking reference above. Do not share or
              alter medication instructions. Follow up with your specialist as advised.
            </p>
          </div>
        </article>
      </main>
    </div>
  )
}
