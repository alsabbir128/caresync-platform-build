'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Star } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

export function ReviewForm({
  doctorId,
  defaultRating = 5,
}: {
  doctorId: string
  defaultRating?: number
}) {
  const router = useRouter()
  const [rating, setRating] = useState(defaultRating)
  const [hovered, setHovered] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (comment.trim().length < 5) {
      toast.error('Please write at least a few words about your visit.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch(`/api/doctors/${doctorId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not save your review.')
        return
      }
      toast.success(data.message ?? 'Thank you for your review.')
      setComment('')
      router.refresh()
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const display = hovered ?? rating

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-base font-bold">Share your experience</h3>
        <p className="text-sm text-muted-foreground">
          You had a completed consultation with this specialist. Your review helps other patients choose with confidence.
        </p>
      </div>

      <Field>
        <FieldLabel>Your rating</FieldLabel>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating out of 5">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? '' : 's'}`}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setRating(value)}
              className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star
                className={cn(
                  'size-6',
                  value <= display ? 'fill-warning text-warning' : 'fill-transparent text-muted-foreground/40'
                )}
                aria-hidden="true"
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-semibold tabular">{display} / 5</span>
        </div>
      </Field>

      <Field>
        <FieldLabel htmlFor="review-comment">Your review</FieldLabel>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value.slice(0, 1000))}
          placeholder="What went well? How was the doctor's explanation and the booking experience?"
          rows={4}
        />
        <FieldDescription>Be fair and specific. {comment.length}/1000</FieldDescription>
      </Field>

      <div>
        <Button type="submit" disabled={submitting} className="gap-2">
          {submitting && <Spinner data-icon="inline-start" />}
          {submitting ? 'Publishing…' : 'Publish review'}
        </Button>
      </div>
    </form>
  )
}
