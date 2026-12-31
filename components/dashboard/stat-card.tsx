import type { ComponentType } from 'react'
import { cn } from 'cn'

const TONES = {
  primary: 'bg-primary/10 text-primary',
  teal: 'bg-teal/12 text-teal',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-warning-foreground',
} as const

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
}: {
  label: string
  value: string | number
  hint?: string
  icon: ComponentType<{ className?: string }>
  tone?: keyof typeof TONES
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-xl', TONES[tone])}>
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <div>
        <p className="font-display text-2xl font-extrabold tracking-tight tabular sm:text-3xl">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}
