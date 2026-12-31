import Link from 'next/link'
import { Compass, Home } from 'lucide-react'
import { Heartbeat } from '@/components/heartbeat'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card/70">
        <div className="shell flex h-16 items-center">
          <Logo />
        </div>
      </header>
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
        <div
          className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]"
          aria-hidden="true"
        />
        <div className="relative flex max-w-lg flex-col items-center gap-5 text-center">
          <p className="font-display text-7xl font-extrabold tracking-tight text-primary tabular">404</p>
          <Heartbeat className="h-5 w-64 text-teal" />
          <h1 className="font-display text-2xl font-extrabold text-balance sm:text-3xl">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            The link may have changed, or the specialist profile is no longer available. Try searching for a
            verified specialist instead.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button className="gap-1.5" render={<Link href="/specialists" />}>
              <Compass data-icon="inline-start" aria-hidden="true" />
              Find specialists
            </Button>
            <Button variant="outline" className="gap-1.5" render={<Link href="/" />}>
              <Home data-icon="inline-start" aria-hidden="true" />
              Back to home
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
