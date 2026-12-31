import Link from 'next/link'
import { cn } from 'cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30',
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M4 17h5l2.5-6.5L15 23l3-9 2 3h8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export function Logo({
  className,
  href = '/',
  compact = false,
}: {
  className?: string
  href?: string
  compact?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      aria-label="CareSync home"
    >
      <LogoMark />
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
          Care<span className="text-primary">Sync</span>
        </span>
      )}
    </Link>
  )
}
