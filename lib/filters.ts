export interface DoctorFilterState {
  q: string
  department: string
  city: string
  fee: string
  sort: string
  page: number
}

export const FEE_OPTIONS = [
  { value: 'any', label: 'Any fee' },
  { value: 'under-1000', label: 'Under Tk 1,000' },
  { value: '1000-1500', label: 'Tk 1,000 – Tk 1,500' },
  { value: 'above-1500', label: 'Above Tk 1,500' },
] as const

export const SORT_OPTIONS = [
  { value: 'rating', label: 'Top rated' },
  { value: 'experience', label: 'Most experienced' },
  { value: 'fee-asc', label: 'Fee: low to high' },
  { value: 'fee-desc', label: 'Fee: high to low' },
] as const

export const DEFAULT_FILTERS: DoctorFilterState = {
  q: '',
  department: 'all',
  city: 'all',
  fee: 'any',
  sort: 'rating',
  page: 1,
}

export function filterStateFromParams(params: Record<string, string | string[] | undefined>): DoctorFilterState {
  const read = (key: string) => {
    const value = params[key]
    return Array.isArray(value) ? value[0] : value
  }
  const department = read('department') ?? 'all'
  const fee = read('fee') ?? 'any'
  const sort = read('sort') ?? 'rating'
  const page = Number.parseInt(read('page') ?? '1', 10)

  return {
    q: read('q') ?? '',
    department,
    city: read('city') ?? 'all',
    fee: FEE_OPTIONS.some((o) => o.value === fee) ? fee : 'any',
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : 'rating',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

export function feeToRange(fee: string) {
  if (fee === 'under-1000') return { minFee: undefined, maxFee: 999 }
  if (fee === '1000-1500') return { minFee: 1000, maxFee: 1500 }
  if (fee === 'above-1500') return { minFee: 1501, maxFee: undefined }
  return { minFee: undefined, maxFee: undefined }
}

export function filtersToQuery(filters: DoctorFilterState, pageSize = 6) {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.department !== 'all') params.set('department', filters.department)
  if (filters.city !== 'all') params.set('city', filters.city)
  const { minFee, maxFee } = feeToRange(filters.fee)
  if (filters.fee !== 'any') params.set('fee', filters.fee)
  if (typeof minFee === 'number') params.set('minFee', String(minFee))
  if (typeof maxFee === 'number') params.set('maxFee', String(maxFee))
  if (filters.sort !== 'rating') params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  params.set('pageSize', String(pageSize))
  return params
}

export function activeFilterCount(filters: DoctorFilterState) {
  let count = 0
  if (filters.q.trim()) count += 1
  if (filters.department !== 'all') count += 1
  if (filters.city !== 'all') count += 1
  if (filters.fee !== 'any') count += 1
  return count
}
