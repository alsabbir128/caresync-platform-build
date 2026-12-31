import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Building2, FileCheck2, HeartHandshake, ShieldCheck, Users } from 'lucide-react'
import { Heartbeat } from '@/components/heartbeat'
import { Button } from '@/components/ui/button'
import { CLINIC_PARTNERS, TRUST_METRICS } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'About CareSync',
  description:
    'CareSync is building transparent, verified specialist care for Bangladesh — real credentials, real fees and real open slots, with tools that respect patients and clinicians.',
}

const values = [
  {
    icon: ShieldCheck,
    title: 'Verification before visibility',
    description:
      'No specialist appears in search until an administrator has reviewed their medical license, board qualifications and chamber details. Pending applicants stay hidden from patients.',
  },
  {
    icon: FileCheck2,
    title: 'Transparent by default',
    description:
      'The consultation fee you see on a profile is the exact amount charged at checkout. Payments, refunds and failed attempts are recorded and visible to patients and auditors.',
  },
  {
    icon: HeartHandshake,
    title: 'Built for both sides of the consult',
    description:
      'Patients get one dashboard for slots, prescriptions and receipts. Specialists get an agenda, patient queue, digital prescriptions and monthly earnings analytics.',
  },
]

const verificationChecks = [
  {
    title: 'Medical license lookup',
    description: 'License number, issuing council and validity are checked against the submitted certificate.',
  },
  {
    title: 'Board & degree documents',
    description: 'MBBS, FCPS, MD or MS certificates are compared with the qualifications shown on the profile.',
  },
  {
    title: 'Chamber confirmation',
    description: 'Clinic name and address are confirmed with the partner facility before in-person slots go live.',
  },
  {
    title: 'Ongoing admin review',
    description: 'Administrators can suspend or unverify an account instantly if concerns arise — access is revoked server-side.',
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_80%_at_80%_20%,black,transparent)]" aria-hidden="true" />
        <div className="shell relative grid gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="eyebrow text-teal">About CareSync</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
              Healthcare booking that respects your time — and your trust.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              CareSync started with a simple observation: in most clinics, the hardest part of seeing a specialist is
              everything that happens before the consultation. We rebuilt that path — verified specialists, honest
              fees, live slots and a digital record you actually control.
            </p>
            <Heartbeat className="mt-6 h-4 max-w-sm text-teal/70" />
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-border shadow-[0_40px_80px_-45px_rgba(8,30,66,0.55)]">
              <img
                src="/images/clinic-interior.png"
                alt="Modern CareSync partner clinic reception with teal seating and natural light"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg sm:left-8">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal/15 text-teal">
                <BadgeCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-extrabold leading-none">100%</p>
                <p className="mt-1 text-xs text-muted-foreground">of listed specialists are admin-verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="shell">
          <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {TRUST_METRICS.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1 border-t border-border pt-4">
                <dd className="font-display text-3xl font-extrabold tabular sm:text-4xl">{metric.value}</dd>
                <dt className="text-sm text-muted-foreground">{metric.label}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-16 max-w-2xl">
            <p className="eyebrow text-teal">What we stand for</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Three principles we refuse to compromise on
            </h2>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <value.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-lg font-bold">{value.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-14 text-ink-foreground sm:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="shell relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow text-teal">Credential verification</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              How a specialist earns their verified badge
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
              Every applicant is reviewed by our clinical operations team before their profile, slots or reviews are
              visible to patients. Verification is a process, not a checkbox.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                className="gap-1.5 bg-ink-foreground text-ink hover:bg-ink-foreground/90"
                render={<Link href="/how-it-works#verification" />}
              >
                Read the verification process
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                className="border-ink-foreground/20 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground dark:bg-transparent"
                render={<Link href="/register?role=operator" />}
              >
                Apply as a specialist
              </Button>
            </div>
          </div>
          <ol className="flex flex-col gap-1 overflow-hidden rounded-2xl border border-ink-foreground/10">
            {verificationChecks.map((check, index) => (
              <li key={check.title} className="flex gap-4 bg-ink-foreground/[0.04] p-5">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-teal/15 font-display text-xs font-bold text-teal tabular">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold">{check.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{check.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow text-teal">Our network</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Built with partner clinics, not around them
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              We work closely with established chambers in Dhaka, Chattogram and Sylhet so that patients can move
              effortlessly between online consultations and in-person visits in a space they already trust.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="size-4 text-teal" aria-hidden="true" />
              {CLINIC_PARTNERS.length} partner facilities · {TRUST_METRICS[2].value} specialists
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="size-4 text-teal" aria-hidden="true" />
              Care team supported by an in-house clinical operations group
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {CLINIC_PARTNERS.map((clinic) => (
              <div key={clinic.name} className="rounded-2xl border border-border bg-card p-4">
                <p className="font-display text-sm font-bold">{clinic.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{clinic.area}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{clinic.departments}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
