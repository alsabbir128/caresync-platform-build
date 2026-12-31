import Link from 'next/link'
import { Mail, MapPin, PhoneCall, Siren } from 'lucide-react'
import { Heartbeat } from '@/components/heartbeat'
import { Logo } from '@/components/logo'
import { SITE } from '@/lib/constants'

const columns = [
  {
    title: 'Care',
    links: [
      { href: '/specialists', label: 'Find specialists' },
      { href: '/departments', label: 'Clinics & departments' },
      { href: '/how-it-works', label: 'How it works' },
      { href: '/ai-assistant', label: 'AI health assistant' },
    ],
  },
  {
    title: 'For patients',
    links: [
      { href: '/register', label: 'Create an account' },
      { href: '/login', label: 'Sign in' },
      { href: '/dashboard/patient', label: 'Patient dashboard' },
      { href: '/contact', label: 'Help & support' },
    ],
  },
  {
    title: 'For specialists',
    links: [
      { href: '/register?role=operator', label: 'Apply as a specialist' },
      { href: '/dashboard/operator', label: 'Specialist dashboard' },
      { href: '/how-it-works#verification', label: 'Verification process' },
      { href: '/about', label: 'About CareSync' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-ink-foreground">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 text-primary/70">
        <Heartbeat className="h-8" strokeClassName="opacity-60" />
      </div>
      <div className="shell relative pt-16 pb-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="flex flex-col gap-4">
            <Logo className="[&_span]:text-ink-foreground" />
            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              CareSync connects patients across Bangladesh with verified specialists, transparent fees and
              real-time consultation slots — online or in person.
            </p>
            <div className="mt-1 flex items-start gap-3 rounded-xl border border-ink-foreground/10 bg-ink-foreground/5 p-3.5">
              <Siren className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink-foreground">Medical emergency?</span> Call{' '}
                <a href="tel:999" className="font-semibold text-ink-foreground underline underline-offset-2">
                  {SITE.emergencyNumber}
                </a>{' '}
                or go to your nearest emergency department. CareSync is not an emergency service.
              </p>
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <h3 className="eyebrow text-ink-foreground/60">{column.title}</h3>
              <ul className="flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-muted transition-colors hover:text-ink-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 grid gap-3 border-t border-ink-foreground/10 pt-6 text-sm text-ink-muted sm:grid-cols-3">
          <a href={`mailto:${SITE.supportEmail}`} className="flex items-center gap-2 hover:text-ink-foreground">
            <Mail className="size-4" aria-hidden="true" />
            {SITE.supportEmail}
          </a>
          <a href={`tel:${SITE.supportPhone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-ink-foreground">
            <PhoneCall className="size-4" aria-hidden="true" />
            {SITE.supportPhone}
          </a>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {SITE.address}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-ink-foreground/10 pt-6 text-xs text-ink-muted/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CareSync Health Technologies. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            CareSync provides booking and telehealth coordination. It does not replace in-person emergency care or
            independent medical advice.
          </p>
        </div>
      </div>
    </footer>
  )
}
