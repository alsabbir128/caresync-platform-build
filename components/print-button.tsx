'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function PrintButton({ label = 'Print prescription' }: { label?: string }) {
  return (
    <Button onClick={() => window.print()} className="gap-2 print:hidden">
      <Printer aria-hidden="true" />
      {label}
    </Button>
  )
}
