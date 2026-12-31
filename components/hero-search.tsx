'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DEPARTMENTS } from '@/lib/constants'

const ITEMS = [
  { value: 'all', label: 'All departments' },
  ...DEPARTMENTS.map((d) => ({ value: d.slug, label: d.name })),
]

export function HeroSearch({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter()
  const [query, setQuery] = useState(initialQuery)
  const [department, setDepartment] = useState('all')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (department !== 'all') params.set('department', department)
    router.push(`/specialists${params.size ? `?${params.toString()}` : ''}`)
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Find a specialist"
      className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-[0_24px_60px_-32px_rgba(10,38,84,0.45)] sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <label htmlFor="hero-search-q" className="sr-only">
          Search by name, condition or clinic
        </label>
        <Input
          id="hero-search-q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Doctor, specialty or clinic"
          className="h-11 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </div>
      <div className="h-px bg-border sm:h-7 sm:w-px" aria-hidden="true" />
      <Select items={ITEMS} value={department} onValueChange={(value) => setDepartment(value ?? 'all')}>
        <SelectTrigger
          className="h-11 w-full border-0 bg-transparent px-3 shadow-none sm:w-48 dark:bg-transparent"
          aria-label="Filter by department"
        >
          <SelectValue placeholder="All departments" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button type="submit" className="h-11 px-5">
        Search specialists
      </Button>
    </form>
  )
}
