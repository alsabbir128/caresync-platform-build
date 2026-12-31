import { cn } from 'cn'

interface HeartbeatProps {
  className?: string
  strokeClassName?: string
  animated?: boolean
}

/** The CareSync signature: an ECG trace that doubles as a divider. */
export function Heartbeat({ className, strokeClassName, animated = false }: HeartbeatProps) {
  return (
    <svg
      viewBox="0 0 600 32"
      preserveAspectRatio="none"
      className={cn('h-6 w-full', className)}
      role="presentation"
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M0 16h128l10-11 12 22 13-27 12 32 11-24 9 8h40l10-9 11 18 12-22 12 26 11-19 8 6h51l10-11 12 22 13-27 12 32 11-24 9 8h40l10-9 11 18 12-22 12 26 11-19 8 6h120"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(animated && 'animate-pulse-dash', strokeClassName)}
      />
    </svg>
  )
}
