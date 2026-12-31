'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'

export function SaveButton({
  doctorId,
  initialSaved = false,
  variant = 'icon',
  className,
}: {
  doctorId: string
  initialSaved?: boolean
  variant?: 'icon' | 'full'
  className?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [saved, setSaved] = useState(initialSaved)
  const [pending, setPending] = useState(false)

  async function toggle() {
    setPending(true)
    try {
      const response = await fetch(
        saved ? `/api/saved?doctorId=${encodeURIComponent(doctorId)}` : '/api/saved',
        saved
          ? { method: 'DELETE' }
          : {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ doctorId }),
            }
      )
      const data = (await response.json()) as { error?: string; message?: string; saved?: boolean }

      if (response.status === 401) {
        toast.info('Sign in to save specialists to your list.')
        router.push(`/login?next=${encodeURIComponent(pathname)}`)
        return
      }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not update your saved list.')
        return
      }
      setSaved(Boolean(data.saved))
      toast.success(data.message ?? (saved ? 'Removed from saved.' : 'Saved.'))
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setPending(false)
    }
  }

  if (variant === 'full') {
    return (
      <Button variant="outline" onClick={toggle} disabled={pending} className={cn('gap-2', className)}>
        {saved ? <BookmarkCheck className="text-teal" aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
        {pending ? 'Updating…' : saved ? 'Saved' : 'Save specialist'}
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      disabled={pending}
      aria-label={saved ? 'Remove from saved specialists' : 'Save specialist'}
      aria-pressed={saved}
      className={cn('text-muted-foreground hover:text-teal', saved && 'text-teal', className)}
    >
      {saved ? <BookmarkCheck /> : <Bookmark />}
    </Button>
  )
}
