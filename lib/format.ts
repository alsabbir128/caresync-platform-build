import { format, parseISO } from 'date-fns'

export function formatCurrency(amount: number, currency = 'BDT') {
  if (currency === 'BDT') {
    return `Tk ${Math.round(amount).toLocaleString('en-US')}`
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

export function formatDate(date: string | Date, pattern = 'd MMM yyyy') {
  if (!date) return '—'
  const parsed = typeof date === 'string' ? parseISO(date.length > 10 ? date : `${date}T00:00:00`) : date
  if (Number.isNaN(parsed.getTime())) return '—'
  return format(parsed, pattern)
}

export function formatTime(time: string) {
  if (!time) return '—'
  const [h, m] = time.split(':').map(Number)
  if (Number.isNaN(h)) return time
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m ?? 0).padStart(2, '0')} ${suffix}`
}

export function formatDateTime(value: string | Date) {
  if (!value) return '—'
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return '—'
  return format(d, 'd MMM yyyy, h:mm a')
}

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function todayISO(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

export function monthLabel(year: number, month: number) {
  return format(new Date(year, month - 1, 1), 'MMM')
}

export function titleCase(value: string) {
  return value
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
