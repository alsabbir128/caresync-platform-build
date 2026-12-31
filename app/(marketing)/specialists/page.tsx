import type { Metadata } from 'next'
import { SpecialistsExplorer } from '@/components/specialists-explorer'
import { Heartbeat } from '@/components/heartbeat'
import { feeToRange, filterStateFromParams } from '@/lib/filters'
import { getDoctorCities, searchDoctors } from '@/lib/server/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Find Verified Specialists',
  description:
    'Search and filter CareSync specialists by department, city, consultation fee and rating. Compare credentials, read reviews and book an open slot.',
}

export default async function SpecialistsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const filters = filterStateFromParams(params)
  const { minFee, maxFee } = feeToRange(filters.fee)

  const [initialData, cities] = await Promise.all([
    searchDoctors({
      q: filters.q || undefined,
      department: filters.department === 'all' ? undefined : filters.department,
      city: filters.city === 'all' ? undefined : filters.city,
      minFee,
      maxFee,
      sort: filters.sort,
      page: filters.page,
      pageSize: 6,
    }),
    getDoctorCities(),
  ])

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_right,black,transparent_70%)]" aria-hidden="true" />
        <div className="shell relative py-10 sm:py-14">
          <p className="eyebrow text-teal">Find specialists</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
            Search verified specialists and book an open slot
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Filter by department, city and consultation fee. Every profile shows real credentials, verified status
            and live availability — with no booking fee for patients.
          </p>
          <Heartbeat className="mt-6 h-4 max-w-md text-teal/70" />
        </div>
      </section>

      <section className="py-8 sm:py-10">
        <div className="shell">
          <SpecialistsExplorer initialFilters={filters} initialData={initialData} cities={cities} />
        </div>
      </section>
    </>
  )
}
