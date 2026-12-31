import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ClipboardList,
  CreditCard,
  Lock,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react'
import { DoctorCard } from '@/components/doctor-card'
import { DepartmentIcon } from '@/components/department-icon'
import { Heartbeat } from '@/components/heartbeat'
import { HeroSearch } from '@/components/hero-search'
import { RatingStars } from '@/components/rating-stars'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DEPARTMENTS, TESTIMONIALS, TRUST_METRICS } from '@/lib/constants'
import { formatCurrency, formatDate, formatTime, initials } from '@/lib/format'
import { getDepartmentStats, getFeaturedDoctors } from '@/lib/server/queries'

export const dynamic = 'force-dynamic'

const features = [
  {
    icon: ShieldCheck,
    title: 'Verified specialists only',
    description:
      'Every doctor submits their medical license and board credentials. Our admin team reviews each application before a profile goes live.',
  },
  {
    icon: CalendarClock,
    title: 'Real-time slot booking',
    description:
      'See genuine open slots by date and mode — online or in-person. The moment you reserve, the slot is locked so nobody else can take it.',
  },
  {
    icon: CreditCard,
    title: 'Secure, transparent payment',
    description:
      'Pay the exact consultation fee shown on the profile. Every successful payment produces a receipt with a transaction reference.',
  },
  {
    icon: Sparkles,
    title: 'AI triage that knows our doctors',
    description:
      'Describe your symptoms and the CareSync assistant suggests a department, then recommends real specialists you can book immediately.',
  },
]

const steps = [
  {
    icon: Search,
    title: 'Find your specialist',
    description: 'Search by name, department, city or fee. Compare experience, ratings and the next available slot.',
  },
  {
    icon: CalendarClock,
    title: 'Reserve a slot',
    description: 'Pick an open consultation time — online video or in-person chamber — and tell the doctor what to expect.',
  },
  {
    icon: CreditCard,
    title: 'Pay securely',
    description: 'Complete the consultation fee through the payment gateway. Your appointment is confirmed instantly.',
  },
  {
    icon: ClipboardList,
    title: 'Consult & follow up',
    description: 'Join the consultation, then find your digital prescription, notes and receipt in your dashboard.',
  },
]

const triageExamples = [
  { symptom: 'Chest tightness, palpitations', department: 'Cardiology', slug: 'cardiology' },
  { symptom: 'Recurring headaches, dizziness', department: 'Neurology', slug: 'neurology' },
  { symptom: 'Child fever, cough or growth worry', department: 'Pediatrics', slug: 'pediatrics' },
  { symptom: 'Acne, rash or hair fall', department: 'Dermatology', slug: 'dermatology' },
  { symptom: 'Knee, back or sports injury', department: 'Orthopedics', slug: 'orthopedics' },
  { symptom: 'Fever, fatigue or diabetes review', department: 'General Medicine', slug: 'general-medicine' },
]

export default async function HomePage() {
  const [featured, departments] = await Promise.all([getFeaturedDoctors(6), getDepartmentStats()])
  const spotlight = featured[0]
  const totalDoctors = departments.reduce((sum, dept) => sum + (dept.doctorCount ?? 0), 0)
  const spotlightSlot = spotlight?.nextAvailable ? spotlight.nextAvailable.split('T') : null

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_70%_70%_at_25%_30%,black,transparent)]"
          aria-hidden="true"
        />
        <div className="shell relative grid gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:py-20">
          <div className="flex flex-col items-start gap-6">
            <Badge
              variant="outline"
              className="gap-2 rounded-full border-teal/30 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal"
            >
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-teal" />
              </span>
              {totalDoctors} verified specialists across 6 departments
            </Badge>

            <h1 className="font-display text-4xl leading-[1.05] font-extrabold text-balance sm:text-5xl lg:text-[3.6rem]">
              Specialist care, without the{' '}
              <span className="relative inline-block text-primary">
                waiting room.
                <Heartbeat
                  className="absolute -bottom-2 left-0 h-3 w-full text-teal"
                  strokeClassName="opacity-90"
                />
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Compare verified specialists, reserve a real consultation slot in seconds and consult online or in
              person. Prescriptions, receipts and follow-ups all live in one calm dashboard.
            </p>

            <div className="w-full max-w-2xl">
              <HeroSearch />
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Popular:</span>
                {DEPARTMENTS.slice(0, 4).map((dept) => (
                  <Link
                    key={dept.slug}
                    href={`/specialists?department=${dept.slug}`}
                    className="rounded-full border border-border bg-card px-2.5 py-1 font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {dept.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex -space-x-2.5" aria-hidden="true">
                {featured.slice(0, 3).map((doctor) =>
                  doctor.image ? (
                    <img
                      key={doctor.id}
                      src={doctor.image}
                      alt=""
                      className="size-9 rounded-full border-2 border-background object-cover"
                    />
                  ) : null
                )}
                <span className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-primary text-[10px] font-bold text-primary-foreground">
                  +9k
                </span>
              </div>
              <div>
                <RatingStars rating={4.9} showValue={false} />
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">4.9 / 5</span> from 10,000+ consultations
                </p>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              className="absolute -top-4 -right-3 hidden h-[92%] w-[86%] rounded-[2rem] border border-primary/25 bg-primary/5 lg:block"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-ink shadow-[0_40px_80px_-40px_rgba(8,30,66,0.6)]">
              <img
                src="/images/hero-doctor.png"
                alt="A CareSync specialist reviewing a patient's notes on a tablet in a bright modern clinic"
                className="aspect-[4/5] w-full object-cover object-top"
                fetchPriority="high"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/85 to-transparent"
                aria-hidden="true"
              />

              {spotlight && (
                <div className="absolute top-4 left-4 flex max-w-[16.5rem] items-center gap-3 rounded-2xl border border-ink-foreground/10 bg-ink/80 p-3 pr-4 text-ink-foreground backdrop-blur-md">
                  {spotlight.image ? (
                    <img src={spotlight.image} alt="" className="size-11 rounded-xl object-cover" />
                  ) : null}
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-xs font-semibold text-teal">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified specialist
                    </p>
                    <p className="truncate font-display text-sm font-bold">{spotlight.name}</p>
                    <p className="truncate text-xs text-ink-muted">{spotlight.specialization}</p>
                  </div>
                </div>
              )}

              {spotlightSlot && (
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-2xl bg-card p-3.5 text-card-foreground shadow-lg sm:left-auto sm:w-64">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-teal uppercase">
                      <CalendarClock className="size-3.5" aria-hidden="true" />
                      Next open slot
                    </p>
                    <p className="mt-1 font-display text-sm font-bold">
                      {formatDate(spotlightSlot[0], 'EEE, d MMM')} · {formatTime(spotlightSlot[1])}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {spotlight ? formatCurrency(spotlight.consultationFee) : ''} · online or in person
                    </p>
                  </div>
                  <Button
                    size="icon"
                    aria-label={`View ${spotlight?.name ?? 'specialist'} profile`}
                    render={<Link href={`/specialists/${spotlight?.id}`} />}
                  >
                    <ArrowRight />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust metrics */}
      <section aria-label="CareSync in numbers" className="border-b border-border bg-card">
        <dl className="shell grid grid-cols-2 divide-border sm:grid-cols-4 sm:divide-x">
          {TRUST_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col gap-1 px-2 py-6 sm:px-6">
              <dt className="order-2 text-xs font-medium text-muted-foreground sm:text-sm">{metric.label}</dt>
              <dd className="order-1 font-display text-2xl font-extrabold tracking-tight tabular sm:text-3xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-teal">Why CareSync</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              A calmer path to the right specialist
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Booking a consultation should feel as considered as the care itself. Every part of CareSync is built to
              remove uncertainty — who you are seeing, what it costs, and when they are free.
            </p>
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="border-t border-border pt-5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured specialists */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="eyebrow text-teal">Care team</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
                Meet specialists patients trust
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Top-rated, verified specialists with open slots this week. Every profile shows real fees, real
                credentials and real patient reviews.
              </p>
            </div>
            <Button variant="outline" className="gap-1.5" render={<Link href="/specialists" />}>
              Browse all specialists
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="relative overflow-hidden bg-ink py-16 text-ink-foreground sm:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="shell relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow text-teal">Clinics & departments</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
                Six departments. One coordinated record.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                Explore the conditions each department treats, compare consultant fees and jump straight to
                specialists with open slots.
              </p>
            </div>
            <Button
              variant="outline"
              className="gap-1.5 border-ink-foreground/20 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground dark:bg-transparent dark:hover:bg-ink-foreground/10"
              render={<Link href="/departments" />}
            >
              Explore departments
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
              <Link
                key={dept.slug}
                href={`/specialists?department=${dept.slug}`}
                className="group flex flex-col gap-3 rounded-2xl border border-ink-foreground/10 bg-ink-foreground/[0.04] p-5 transition-colors hover:border-teal/50 hover:bg-ink-foreground/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal/15 text-teal">
                    <DepartmentIcon icon={dept.icon} />
                  </span>
                  <span className="text-xs text-ink-muted">
                    {dept.doctorCount ?? 0} specialist{(dept.doctorCount ?? 0) === 1 ? '' : 's'}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{dept.name}</h3>
                  <p className="text-sm text-ink-muted">{dept.tagline}</p>
                </div>
                <p className="text-sm leading-relaxed text-ink-muted/90">{dept.description}</p>
                <div className="mt-auto flex items-center justify-between pt-2 text-sm">
                  <span className="font-semibold text-ink-foreground">
                    {dept.feeFrom ? `From ${formatCurrency(dept.feeFrom)}` : 'Fees on profile'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-teal">
                    View specialists
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-teal">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              From symptom to specialist in four steps
            </h2>
          </div>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div
              className="pointer-events-none absolute top-5 right-0 left-0 hidden border-t border-dashed border-border lg:block"
              aria-hidden="true"
            />
            {steps.map((step, index) => (
              <li key={step.title} className="relative flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="relative z-10 inline-flex size-10 items-center justify-center rounded-full border border-border bg-card font-display text-sm font-bold text-primary tabular">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <step.icon className="size-5 text-teal" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button className="gap-1.5" render={<Link href="/specialists" />}>
              Find a specialist now
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Button variant="outline" render={<Link href="/how-it-works" />}>
              Read the full patient guide
            </Button>
          </div>
        </div>
      </section>

      {/* AI assistant */}
      <section className="pb-16 sm:pb-20">
        <div className="shell">
          <div className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-50px_rgba(10,40,90,0.5)] lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col items-start gap-5 p-8 sm:p-10 lg:p-12">
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full border-teal/30 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                CareSync AI
              </Badge>
              <h2 className="font-display text-3xl font-extrabold text-balance sm:text-4xl">
                Not sure who to see? Describe how you feel.
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Our AI health assistant asks a few focused questions, suggests the right department and recommends
                verified CareSync specialists who can see you — without guessing or diagnosing on its own.
              </p>
              <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                  No account needed. Your conversation is not tied to your medical record.
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                  Built-in emergency guidance: red-flag symptoms are directed to emergency care, not chat.
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageSquareText className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                  Every recommendation links to real specialists, fees and bookable slots.
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button className="gap-1.5" render={<Link href="/ai-assistant" />}>
                  <Sparkles data-icon="inline-start" aria-hidden="true" />
                  Start a private chat
                </Button>
                <Button variant="outline" render={<Link href="/how-it-works#ai" />}>
                  How AI triage works
                </Button>
              </div>
            </div>

            <div className="relative flex flex-col justify-center overflow-hidden bg-ink p-8 text-ink-foreground sm:p-10 lg:p-12">
              <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
              <div className="relative">
                <p className="eyebrow text-teal">Common starting points</p>
                <ul className="mt-4 flex flex-col divide-y divide-ink-foreground/10">
                  {triageExamples.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/ai-assistant?prompt=${encodeURIComponent(`I have ${item.symptom.toLowerCase()}. Which specialist should I see?`)}`}
                        className="group flex items-center justify-between gap-4 py-3.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                      >
                        <span className="text-ink-muted">{item.symptom}</span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-ink-foreground">
                          {item.department}
                          <ArrowRight
                            className="size-3.5 text-teal transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-ink-muted">
                  The assistant offers guidance, not a diagnosis. In an emergency, call 999 immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-teal">Patient stories</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Trusted by patients and specialists alike
            </h2>
          </div>
          <div className="mt-10 grid gap-1 overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((testimonial) => (
              <figure key={testimonial.name} className="flex h-full flex-col gap-4 bg-background p-6">
                <RatingStars rating={testimonial.rating} showValue={false} />
                <blockquote className="flex-1 text-sm leading-relaxed text-foreground/85">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold text-primary">
                    {initials(testimonial.name)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{testimonial.name}</span>
                    <span className="block text-xs text-muted-foreground">{testimonial.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20">
        <div className="shell">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-14 lg:py-16">
            <Heartbeat
              className="pointer-events-none absolute -top-1 right-0 left-0 h-10 text-primary-foreground/20"
              animated
            />
            <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-balance sm:text-4xl">
                  Your next appointment could be with you this week.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                  Create a free patient account to book specialists, track prescriptions and download receipts. If
                  you are a consultant, apply to join the CareSync network.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                <Button
                  size="lg"
                  className="h-11 bg-background px-5 text-foreground hover:bg-background/90"
                  render={<Link href="/register" />}
                >
                  Create your free account
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 border-primary-foreground/35 bg-transparent px-5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:bg-transparent"
                  render={<Link href="/register?role=operator" />}
                >
                  Apply as a specialist
                </Button>
                <p className="flex items-center gap-2 text-xs text-primary-foreground/75">
                  <Star className="size-3.5 fill-current" aria-hidden="true" />
                  Free to join · No booking fees for patients
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
