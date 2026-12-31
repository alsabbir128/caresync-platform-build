import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ObjectId } from 'mongodb'
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  GraduationCap,
  Languages,
  MapPin,
  MessageSquareQuote,
  Stethoscope,
  Video,
} from 'lucide-react'
import { BookingPanel } from '@/components/booking-panel'
import { RatingStars } from '@/components/rating-stars'
import { ReviewForm } from '@/components/review-form'
import { SaveButton } from '@/components/save-button'
import { Badge } from '@/components/ui/badge'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getDepartment } from '@/lib/constants'
import { formatCurrency, formatDate, initials } from '@/lib/format'
import { getSessionUser } from '@/lib/server/auth'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { getDoctorDetail } from '@/lib/server/queries'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const doctor = await getDoctorDetail(id)
  if (!doctor) return { title: 'Specialist not found' }
  const department = getDepartment(doctor.department)
  return {
    title: `${doctor.name} — ${doctor.specialization}`,
    description: `Book an appointment with ${doctor.name}, ${doctor.specialization} (${department?.name ?? doctor.department}) at ${doctor.clinic}, ${doctor.city}. Consultation fee ${formatCurrency(doctor.consultationFee)}.`,
    openGraph: {
      title: `${doctor.name} | CareSync`,
      description: `${doctor.specialization} · ${doctor.qualifications} · ${doctor.experienceYears} years experience`,
      images: doctor.image ? [{ url: doctor.image }] : undefined,
    },
  }
}

export default async function SpecialistProfilePage({ params }: PageProps) {
  const { id } = await params
  const doctor = await getDoctorDetail(id)
  if (!doctor) notFound()

  const session = await getSessionUser()
  let saved = false
  let canReview = false

  if (session?.role === 'user' && ObjectId.isValid(id)) {
    const db = await getDb()
    const patientId = new ObjectId(session.id)
    const doctorId = new ObjectId(id)
    const [savedDoc, completed] = await Promise.all([
      db.collection(COLLECTIONS.savedSpecialists).findOne({ userId: patientId, doctorId }),
      db.collection(COLLECTIONS.appointments).findOne({ doctorId, patientId, status: 'completed' }),
    ])
    saved = Boolean(savedDoc)
    canReview = Boolean(completed)
  }

  const department = getDepartment(doctor.department)
  const onlineCount = doctor.slots.filter((slot) => slot.mode === 'online').length
  const inPersonCount = doctor.slots.length - onlineCount

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div
          className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_left,black,transparent_65%)]"
          aria-hidden="true"
        />
        <div className="shell relative py-8 lg:py-10">
          <Link
            href="/specialists"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All specialists
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_390px] lg:items-start">
            {/* Main clinical profile */}
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="relative w-fit shrink-0">
                  {doctor.image ? (
                    <img
                      src={doctor.image}
                      alt={`Portrait of ${doctor.name}`}
                      className="size-28 rounded-3xl object-cover ring-1 ring-border sm:size-32"
                    />
                  ) : (
                    <span className="flex size-28 items-center justify-center rounded-3xl bg-accent font-display text-3xl font-bold text-accent-foreground sm:size-32">
                      {initials(doctor.name)}
                    </span>
                  )}
                  {doctor.verified && (
                    <span className="absolute -right-2 -bottom-2 inline-flex items-center gap-1 rounded-full border-2 border-card bg-teal px-2 py-1 text-[10px] font-bold text-teal-foreground">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {department && (
                      <Badge variant="outline" className="border-primary/25 bg-primary/5 text-primary">
                        {department.name}
                      </Badge>
                    )}
                    <Badge variant="outline" className="border-border bg-muted/60 text-muted-foreground">
                      {doctor.experienceYears} years experience
                    </Badge>
                  </div>
                  <h1 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">{doctor.name}</h1>
                  <p className="mt-1 text-base font-medium text-foreground/85">{doctor.specialization}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{doctor.qualifications}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <a
                      href="#reviews"
                      className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <RatingStars rating={doctor.rating} count={doctor.ratingCount} />
                    </a>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="size-4" aria-hidden="true" />
                      {doctor.clinic}, {doctor.city}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Languages className="size-4" aria-hidden="true" />
                      {doctor.languages.join(', ')}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <SaveButton doctorId={doctor.id} initialSaved={saved} variant="full" />
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-sm">
                      <CalendarClock className="size-4 text-teal" aria-hidden="true" />
                      <span className="font-semibold">{doctor.slots.length}</span>
                      <span className="text-muted-foreground">open slot{doctor.slots.length === 1 ? '' : 's'}</span>
                    </span>
                  </div>
                </div>
              </div>

              <section aria-labelledby="about-heading" className="flex flex-col gap-3">
                <h2 id="about-heading" className="font-display text-xl font-bold">
                  About {doctor.name}
                </h2>
                <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{doctor.bio}</p>
              </section>

              <section aria-labelledby="details-heading" className="rounded-2xl border border-border bg-background p-5 sm:p-6">
                <h2 id="details-heading" className="font-display text-lg font-bold">
                  Credentials & chamber
                </h2>
                <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  <div className="flex gap-3">
                    <GraduationCap className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Qualifications
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium">{doctor.qualifications}</dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <BadgeCheck className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Medical license
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium">
                        {doctor.licenseNumber}
                        <span className="ml-2 text-xs font-normal text-success">Admin verified</span>
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Stethoscope className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Chamber</dt>
                      <dd className="mt-0.5 text-sm font-medium">{doctor.clinic}</dd>
                      <dd className="text-sm text-muted-foreground">{doctor.address}</dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Video className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Consultation modes
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium">
                        {onlineCount > 0 ? 'Online video' : 'In person'}
                        {onlineCount > 0 && inPersonCount > 0 ? ' · ' : ''}
                        {inPersonCount > 0 && onlineCount > 0 ? 'In person' : ''}
                        {onlineCount === 0 && inPersonCount === 0 ? 'Schedule coming soon' : ''}
                      </dd>
                      <dd className="text-sm text-muted-foreground">
                        Standard consultation {formatCurrency(doctor.consultationFee)}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              <section id="reviews" aria-labelledby="reviews-heading" className="flex scroll-mt-24 flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 id="reviews-heading" className="font-display text-xl font-bold">
                      Patient reviews
                    </h2>
                    <div className="mt-1.5 flex items-center gap-2">
                      <RatingStars rating={doctor.rating} showValue={false} />
                      <span className="font-display text-lg font-extrabold tabular">
                        {doctor.rating > 0 ? doctor.rating.toFixed(1) : 'New'}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {doctor.ratingCount > 0 ? `from ${doctor.ratingCount} verified patient${doctor.ratingCount === 1 ? '' : 's'}` : 'No reviews yet'}
                      </span>
                    </div>
                  </div>
                </div>

                {doctor.reviews.length === 0 ? (
                  <Empty className="border border-dashed border-border bg-card py-10">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <MessageSquareQuote />
                      </EmptyMedia>
                      <EmptyTitle>No reviews yet</EmptyTitle>
                      <EmptyDescription>
                        Be the first patient to share your experience after a completed consultation.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {doctor.reviews.map((review) => (
                      <li key={review.id} className="rounded-2xl border border-border bg-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold text-primary">
                              {initials(review.patientName)}
                            </span>
                            <div>
                              <p className="text-sm font-semibold">{review.patientName}</p>
                              <p className="text-xs text-muted-foreground">
                                Verified patient · {formatDate(review.createdAt, 'd MMM yyyy')}
                              </p>
                            </div>
                          </div>
                          <RatingStars rating={review.rating} showValue={false} />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-foreground/85">{review.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}

                {canReview ? (
                  <ReviewForm doctorId={doctor.id} />
                ) : session?.role === 'user' ? (
                  <p className="rounded-xl border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                    You can leave a review once you have completed a consultation with {doctor.name}.
                  </p>
                ) : !session ? (
                  <p className="rounded-xl border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                    Already visited {doctor.name}?{' '}
                    <Link
                      href={`/login?next=/specialists/${doctor.id}`}
                      className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      Sign in
                    </Link>{' '}
                    to leave a review after your consultation.
                  </p>
                ) : null}
              </section>
            </div>

            {/* Booking rail */}
            <aside className="lg:sticky lg:top-24" aria-labelledby="booking-heading">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_60px_-38px_rgba(10,38,84,0.5)] sm:p-6">
                <div className="mb-5 flex items-center gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <CalendarClock className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="booking-heading" className="font-display text-lg font-bold leading-tight">
                      Book an appointment
                    </h2>
                    <p className="text-xs text-muted-foreground">Choose an open slot to reserve it instantly</p>
                  </div>
                </div>
                <BookingPanel
                  doctorId={doctor.id}
                  doctorName={doctor.name}
                  fee={doctor.consultationFee}
                  slots={doctor.slots}
                  isAuthenticated={Boolean(session)}
                  isPatient={session?.role === 'user'}
                />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
