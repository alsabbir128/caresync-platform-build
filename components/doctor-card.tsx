import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, CalendarClock, MapPin } from 'lucide-react'
import { RatingStars } from '@/components/rating-stars'
import { SaveButton } from '@/components/save-button'
import { Button } from '@/components/ui/button'
import { getDepartment } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime, initials } from '@/lib/format'
import type { DoctorSummary } from '@/lib/types'

function availabilityLabel(nextAvailable?: string | null) {
  if (!nextAvailable) return null
  const [date, time] = nextAvailable.split('T')
  return `${formatDate(date, 'EEE d MMM')} · ${formatTime(time)}`
}

export function DoctorCard({ doctor, saved = false }: { doctor: DoctorSummary; saved?: boolean }) {
  const department = getDepartment(doctor.department)
  const availability = availabilityLabel(doctor.nextAvailable)

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card shadow-[0_1px_0_0_rgba(9,30,66,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-24px_rgba(12,49,110,0.45)]">
      <div className="flex items-start gap-4 p-5">
        <Link
          href={`/specialists/${doctor.id}`}
          className="relative shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          tabIndex={-1}
          aria-hidden="true"
        >
          {doctor.image ? (
            <img
              src={doctor.image}
              alt=""
              loading="lazy"
              className="size-20 rounded-2xl object-cover ring-1 ring-border"
            />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-2xl bg-accent font-display text-xl font-bold text-accent-foreground">
              {initials(doctor.name)}
            </span>
          )}
          {doctor.verified && (
            <span className="absolute -right-1.5 -bottom-1.5 inline-flex size-6 items-center justify-center rounded-full border-2 border-card bg-teal text-teal-foreground">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Verified specialist</span>
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-1">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold leading-snug">
                <Link
                  href={`/specialists/${doctor.id}`}
                  className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {doctor.name}
                </Link>
              </h3>
              <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted-foreground">
                {doctor.specialization}
              </p>
            </div>
            <SaveButton doctorId={doctor.id} initialSaved={saved} className="-mt-1.5 -mr-1.5" />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {department && (
              <span className="rounded-md bg-accent px-1.5 py-0.5 font-semibold text-accent-foreground">
                {department.name}
              </span>
            )}
            <span className="text-muted-foreground">{doctor.experienceYears} yrs experience</span>
          </div>
        </div>
      </div>

      <div className="mx-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-muted/60 px-3.5 py-2.5">
        <RatingStars rating={doctor.rating} count={doctor.ratingCount} />
        <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {doctor.clinic}, {doctor.city}
          </span>
        </span>
      </div>

      {availability && (
        <p className="mt-3 flex items-center gap-1.5 px-5 text-xs text-muted-foreground">
          <CalendarClock className="size-3.5 text-teal" aria-hidden="true" />
          <span>
            Next available <span className="font-semibold text-foreground">{availability}</span>
          </span>
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-3 px-5 pt-4 pb-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Consultation</p>
          <p className="font-display text-lg font-extrabold tabular">{formatCurrency(doctor.consultationFee)}</p>
        </div>
        <Button render={<Link href={`/specialists/${doctor.id}`} />} className="gap-1.5">
          Book appointment
          <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </article>
  )
}
