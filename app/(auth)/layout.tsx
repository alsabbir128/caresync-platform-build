import Link from 'next/link'
import { ArrowLeft, BadgeCheck, CalendarClock, ShieldCheck } from 'lucide-react'
import { Heartbeat } from '@/components/heartbeat'
import { Logo } from '@/components/logo'
import { ModeToggle } from '@/components/mode-toggle'

const highlights = [
  {
    icon: BadgeCheck,
    title: 'Verified specialists only',
    text: 'Every profile is reviewed by our clinical operations team before it goes live.',
  },
  {
    icon: CalendarClock,
    title: 'Live consultation slots',
    text: 'Reserve online or in-person slots that lock the instant you book.',
  },
  {
    icon: ShieldCheck,
    title: 'Prescriptions and receipts in one place',
    text: 'Your dashboard keeps visits, prescriptions and payment records organised.',
  },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-ink text-ink-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative flex flex-1 flex-col justify-between p-10 xl:p-14">
          <Logo className="[&_span]:text-ink-foreground" />

          <div className="flex max-w-lg flex-col gap-6">
            <p className="eyebrow text-teal">Patient & specialist portal</p>
            <h1 className="font-display text-4xl leading-[1.08] font-extrabold text-balance xl:text-5xl">
              Specialist care that fits around your life.
            </h1>
            <Heartbeat className="h-5 max-w-sm text-teal" animated />
            <ul className="flex flex-col gap-5">
              {highlights.map((item) => (
                <li key={item.title} className="flex gap-3.5">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
                    <item.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold">{item.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs leading-relaxed text-ink-muted/80">
            Medical emergency? Call 999 or go to your nearest emergency department. CareSync is not an emergency
            service.
          </p>
        </div>
      </aside>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to site
            </Link>
            <span className="lg:hidden">
              <Logo compact />
            </span>
          </div>
          <ModeToggle />
        </div>
        <main className="flex flex-1 items-start justify-center px-4 pb-12 sm:px-8 lg:items-center">
          <div className="w-full max-w-xl py-4">{children}</div>
        </main>
      </div>
    </div>
  )
}
