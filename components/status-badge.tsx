import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'
import { APPOINTMENT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/lib/constants'

const STYLES: Record<string, string> = {
  pending: 'border-warning/40 bg-warning/15 text-foreground',
  unpaid: 'border-warning/40 bg-warning/15 text-foreground',
  confirmed: 'border-info/35 bg-info/10 text-info',
  'in-progress': 'border-teal/40 bg-teal/10 text-teal',
  completed: 'border-success/40 bg-success/10 text-success',
  paid: 'border-success/40 bg-success/10 text-success',
  failed: 'border-destructive/40 bg-destructive/10 text-destructive',
  cancelled: 'border-border bg-muted text-muted-foreground',
  refunded: 'border-border bg-muted text-muted-foreground',
  open: 'border-info/35 bg-info/10 text-info',
  resolved: 'border-success/40 bg-success/10 text-success',
  approved: 'border-success/40 bg-success/10 text-success',
  rejected: 'border-destructive/40 bg-destructive/10 text-destructive',
  suspended: 'border-destructive/40 bg-destructive/10 text-destructive',
  active: 'border-success/40 bg-success/10 text-success',
}

const DOTS: Record<string, string> = {
  pending: 'bg-warning',
  unpaid: 'bg-warning',
  confirmed: 'bg-info',
  'in-progress': 'bg-teal',
  completed: 'bg-success',
  paid: 'bg-success',
  failed: 'bg-destructive',
  cancelled: 'bg-muted-foreground',
  refunded: 'bg-muted-foreground',
  open: 'bg-info',
  resolved: 'bg-success',
  approved: 'bg-success',
  rejected: 'bg-destructive',
  suspended: 'bg-destructive',
  active: 'bg-success',
}

export function StatusBadge({
  status,
  kind = 'appointment',
  className,
}: {
  status: string
  kind?: 'appointment' | 'payment' | 'generic'
  className?: string
}) {
  const labels = kind === 'payment' ? PAYMENT_STATUS_LABELS : APPOINTMENT_STATUS_LABELS
  const label = labels[status] ?? status.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  return (
    <Badge
      variant="outline"
      className={cn('gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold', STYLES[status], className)}
    >
      <span className={cn('size-1.5 rounded-full', DOTS[status] ?? 'bg-muted-foreground')} aria-hidden="true" />
      {label}
    </Badge>
  )
}
