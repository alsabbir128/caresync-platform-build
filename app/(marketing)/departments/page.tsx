import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BedDouble, Check, MapPin, Sparkles } from 'lucide-react'
import { DepartmentIcon } from '@/components/department-icon'
import { Heartbeat } from '@/components/heartbeat'
import { Button } from '@/components/ui/button'
import { CLINIC_PARTNERS } from '@/lib/constants'
import { formatCurrency } from '@/lib/format'
import { getDepartmentStats } from '@/lib/server/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Clinics & Departments',
  description:
    'Explore CareSync clinical departments — cardiology, neurology, pediatrics, dermatology, orthopedics and general medicine — and our partner clinics across Bangladesh.',
}

export default async function DepartmentsPage() {
  const departments = await getDepartmentStats()
  const totalDoctors = departments.reduce((sum, dept) => sum + (dept.doctorCount ?? 0), 0)

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="shell relative grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="eyebrow text-teal">Clinics & departments</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
              Care organised around your body — and your life
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Six clinical departments, {totalDoctors} verified specialists and a network of partner clinics across
              Bangladesh. Find the conditions each department treats, compare consultant fees and book a slot that
              fits your day.
            </p>
            <Heartbeat className="mt-6 h-4 max-w-sm text-teal/70" />
            <div className="mt-6 flex flex-wrap gap-2">
              {departments.map((dept) => (
                <a
                  key={dept.slug}
                  href={`#${dept.slug}`}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {dept.name}
                </a>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-border">
            <img
              src="/images/clinic-interior.png"
              alt="Bright modern reception area at a CareSync partner clinic"
              className="aspect-[16/11] w-full object-cover"
            />
            <div className="absolute bottom-4 left-4 rounded-xl border border-ink-foreground/10 bg-ink/85 px-3.5 py-2.5 text-ink-foreground backdrop-blur">
              <p className="text-[11px] font-semibold tracking-wide text-teal uppercase">Partner network</p>
              <p className="font-display text-sm font-bold">{CLINIC_PARTNERS.length} clinics across 3 cities</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="shell">
          <div className="flex flex-col divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
            {departments.map((dept) => (
              <article
                key={dept.slug}
                id={dept.slug}
                className="grid scroll-mt-24 gap-6 p-6 sm:p-8 lg:grid-cols-[1.05fr_1.3fr_auto] lg:items-start lg:gap-10"
              >
                <div className="flex gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                    <DepartmentIcon icon={dept.icon} className="size-6" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold">{dept.name}</h2>
                    <p className="mt-0.5 text-sm font-medium text-teal">{dept.tagline}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{dept.description}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Commonly treated
                  </h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {dept.conditions.map((condition) => (
                      <li key={condition} className="flex items-start gap-2 text-sm text-foreground/85">
                        <Check className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                        {condition}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex w-full flex-col gap-3 rounded-2xl bg-muted/60 p-4 lg:w-56">
                  <div>
                    <p className="font-display text-2xl font-extrabold tabular">{dept.doctorCount ?? 0}</p>
                    <p className="text-xs text-muted-foreground">verified specialists</p>
                  </div>
                  <div className="border-t border-border pt-3">
                    <p className="text-sm font-semibold tabular">
                      {dept.feeFrom ? `From ${formatCurrency(dept.feeFrom)}` : 'Fees on profile'}
                    </p>
                    <p className="text-xs text-muted-foreground">per consultation</p>
                  </div>
                  <Button className="w-full gap-1.5" render={<Link href={`/specialists?department=${dept.slug}`} />}>
                    View specialists
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-1.5"
                    render={
                      <Link
                        href={`/ai-assistant?prompt=${encodeURIComponent(
                          `I think I may need a ${dept.name} specialist. What symptoms does this department treat?`
                        )}`}
                      />
                    }
                  >
                    <Sparkles data-icon="inline-start" aria-hidden="true" />
                    Ask the AI assistant
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-12 sm:py-16">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-teal">Partner clinics</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              Chambers and hospitals in the CareSync network
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              CareSync specialists practise at established partner facilities. In-person consultations take place at
              the chamber listed on each specialist&apos;s profile.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CLINIC_PARTNERS.map((clinic) => (
              <div key={clinic.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BedDouble className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold">{clinic.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {clinic.area}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{clinic.departments}</p>
                <p className="mt-auto text-xs font-medium text-muted-foreground">
                  {clinic.beds} beds · CareSync partner since 2024
                </p>
              </div>
            ))}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-5">
              <div>
                <p className="eyebrow text-primary">For clinics</p>
                <h3 className="mt-2 font-display text-lg font-bold">Partner your facility with CareSync</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Give your consultants a modern booking flow, patient queue and digital prescription tools.
                </p>
              </div>
              <Button variant="outline" className="w-fit gap-1.5" render={<Link href="/contact" />}>
                Talk to our team
                <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
