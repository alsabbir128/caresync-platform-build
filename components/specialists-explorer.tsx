'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { DoctorCard } from '@/components/doctor-card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { DEPARTMENTS, getDepartment } from '@/lib/constants'
import {
  DEFAULT_FILTERS,
  FEE_OPTIONS,
  SORT_OPTIONS,
  activeFilterCount,
  feeToRange,
  filtersToQuery,
  type DoctorFilterState,
} from '@/lib/filters'
import type { DoctorSummary, Paginated } from '@/lib/types'

const fetcher = async (url: string): Promise<Paginated<DoctorSummary>> => {
  const response = await fetch(url)
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(data.error ?? 'Could not load specialists.')
  }
  return response.json()
}

export function SpecialistsExplorer({
  initialFilters,
  initialData,
  cities,
}: {
  initialFilters: DoctorFilterState
  initialData: Paginated<DoctorSummary>
  cities: string[]
}) {
  const [filters, setFilters] = useState<DoctorFilterState>(initialFilters)
  const [queryInput, setQueryInput] = useState(initialFilters.q)

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => (prev.q === queryInput ? prev : { ...prev, q: queryInput, page: 1 }))
    }, 320)
    return () => clearTimeout(timer)
  }, [queryInput])

  const query = useMemo(() => filtersToQuery(filters), [filters])
  const apiUrl = `/api/doctors?${query.toString()}`
  const initialKey = useMemo(() => `/api/doctors?${filtersToQuery(initialFilters).toString()}`, [initialFilters])

  const { data, error, isLoading, isValidating } = useSWR<Paginated<DoctorSummary>>(apiUrl, fetcher, {
    keepPreviousData: true,
    fallbackData: initialKey === apiUrl ? initialData : undefined,
    revalidateOnFocus: false,
  })

  useEffect(() => {
    const urlParams = filtersToQuery(filters)
    urlParams.delete('pageSize')
    const search = urlParams.toString()
    window.history.replaceState(null, '', search ? `/specialists?${search}` : '/specialists')
  }, [filters])

  const departmentItems = useMemo(
    () => [{ value: 'all', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d.slug, label: d.name }))],
    []
  )
  const cityItems = useMemo(
    () => [{ value: 'all', label: 'All cities' }, ...cities.map((c) => ({ value: c, label: c }))],
    [cities]
  )

  function update(patch: Partial<DoctorFilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  function clearAll() {
    setQueryInput('')
    setFilters(DEFAULT_FILTERS)
  }

  const count = activeFilterCount(filters)
  const items = data?.items ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1
  const page = filters.page
  const selectedDept = getDepartment(filters.department)

  const pageNumbers = useMemo(() => {
    const pages = new Set<number>([1, totalPages, page, page - 1, page + 1])
    return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  }, [page, totalPages])

  return (
    <div className="flex flex-col gap-6">
      <form
        className="rounded-2xl border border-border bg-card p-4 shadow-[0_1px_0_0_rgba(9,30,66,0.04)] sm:p-5"
        onSubmit={(event) => {
          event.preventDefault()
          update({ q: queryInput, page: 1 })
        }}
        role="search"
        aria-label="Filter specialists"
      >
        <FieldGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] xl:items-end">
          <Field>
            <FieldLabel htmlFor="specialist-search">Search</FieldLabel>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="specialist-search"
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="Name, specialization or clinic"
                className="h-9 pl-9"
              />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="filter-department">Department</FieldLabel>
            <Select
              items={departmentItems}
              value={filters.department}
              onValueChange={(value) => update({ department: value ?? 'all', page: 1 })}
            >
              <SelectTrigger id="filter-department" className="h-9 w-full">
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {departmentItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="filter-city">City</FieldLabel>
            <Select
              items={cityItems}
              value={filters.city}
              onValueChange={(value) => update({ city: value ?? 'all', page: 1 })}
            >
              <SelectTrigger id="filter-city" className="h-9 w-full">
                <SelectValue placeholder="All cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {cityItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="filter-fee">Consultation fee</FieldLabel>
            <Select
              items={[...FEE_OPTIONS]}
              value={filters.fee}
              onValueChange={(value) => update({ fee: value ?? 'any', page: 1 })}
            >
              <SelectTrigger id="filter-fee" className="h-9 w-full">
                <SelectValue placeholder="Any fee" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {FEE_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="filter-sort">Sort by</FieldLabel>
            <Select
              items={[...SORT_OPTIONS]}
              value={filters.sort}
              onValueChange={(value) => update({ sort: value ?? 'rating', page: 1 })}
            >
              <SelectTrigger id="filter-sort" className="h-9 w-full">
                <SelectValue placeholder="Top rated" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {SORT_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-semibold tabular" aria-live="polite">
              {total} specialist{total === 1 ? '' : 's'} found
            </span>
            {filters.q.trim() && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput('')
                  update({ q: '', page: 1 })
                }}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                “{filters.q.trim()}”
                <X className="size-3" aria-hidden="true" />
                <span className="sr-only">Remove search filter</span>
              </button>
            )}
            {selectedDept && (
              <button
                type="button"
                onClick={() => update({ department: 'all', page: 1 })}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                {selectedDept.name}
                <X className="size-3" aria-hidden="true" />
                <span className="sr-only">Remove department filter</span>
              </button>
            )}
            {filters.city !== 'all' && (
              <button
                type="button"
                onClick={() => update({ city: 'all', page: 1 })}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                {filters.city}
                <X className="size-3" aria-hidden="true" />
                <span className="sr-only">Remove city filter</span>
              </button>
            )}
            {filters.fee !== 'any' && (
              <button
                type="button"
                onClick={() => update({ fee: 'any', page: 1 })}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                {filters.fee === 'under-1000'
                  ? 'Under Tk 1,000'
                  : filters.fee === 'above-1500'
                    ? 'Above Tk 1,500'
                    : 'Tk 1,000 – Tk 1,500'}
                <X className="size-3" aria-hidden="true" />
                <span className="sr-only">Remove fee filter</span>
              </button>
            )}
          </div>
          {(count > 0 || filters.sort !== 'rating') && (
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
              <RotateCcw aria-hidden="true" />
              Clear filters
            </Button>
          )}
        </div>
      </form>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load specialists</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : isLoading && !data ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading specialists">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex gap-4">
                <Skeleton className="size-20 rounded-2xl" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-1/3" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-32" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No specialists match these filters</EmptyTitle>
            <EmptyDescription>
              Try a different department, widen the fee range or clear your search to see all verified specialists.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={clearAll} className="gap-1.5">
              <RotateCcw aria-hidden="true" />
              Clear all filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            aria-busy={isValidating}
            aria-live="polite"
          >
            {items.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
              <p className="text-sm text-muted-foreground tabular">
                Page {page} of {totalPages} · showing {items.length} of {total}
              </p>
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      disabled={page <= 1}
                      onClick={() => update({ page: page - 1 })}
                    >
                      <ChevronLeft data-icon="inline-start" aria-hidden="true" />
                      Previous
                    </Button>
                  </PaginationItem>
                  {pageNumbers.map((p, index) => (
                    <PaginationItem key={p} className="flex items-center gap-1.5">
                      {index > 0 && p - pageNumbers[index - 1] > 1 && (
                        <span className="px-1 text-sm text-muted-foreground">…</span>
                      )}
                      <Button
                        variant={p === page ? 'default' : 'outline'}
                        size="sm"
                        aria-current={p === page ? 'page' : undefined}
                        aria-label={`Page ${p}`}
                        className="min-w-8 tabular"
                        onClick={() => update({ page: p })}
                      >
                        {p}
                      </Button>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      disabled={page >= totalPages}
                      onClick={() => update({ page: page + 1 })}
                    >
                      Next
                      <ChevronRight data-icon="inline-end" aria-hidden="true" />
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  )
}
