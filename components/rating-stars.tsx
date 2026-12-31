import { Star } from 'lucide-react'
import { cn } from 'cn'

export function RatingStars({
  rating,
  className,
  showValue = true,
  count,
}: {
  rating: number
  className?: string
  showValue?: boolean
  count?: number
}) {
  const rounded = Math.round(rating)
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={cn(
              'size-3.5',
              n <= rounded ? 'fill-warning text-warning' : 'fill-transparent text-muted-foreground/35'
            )}
          />
        ))}
      </span>
      {showValue && (
        <span className="text-xs font-semibold text-foreground tabular">
          {rating > 0 ? rating.toFixed(1) : 'New'}
          {typeof count === 'number' && count > 0 ? (
            <span className="font-normal text-muted-foreground"> ({count})</span>
          ) : null}
        </span>
      )}
      <span className="sr-only">
        {rating > 0 ? `Rated ${rating.toFixed(1)} out of 5` : 'Not yet rated'}
        {typeof count === 'number' && count > 0 ? ` from ${count} reviews` : ''}
      </span>
    </span>
  )
}
