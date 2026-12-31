import type { Metadata } from 'next'
import { Clock3, Mail, MapPin, PhoneCall, Siren } from 'lucide-react'
import { ContactForm } from '@/components/contact-form'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Contact & Support',
  description:
    'Contact the CareSync care team for help with bookings, payments, refunds or specialist onboarding. Call, email or visit our Dhaka office.',
}

const hours = [
  { day: 'Saturday – Thursday', time: '9:00 AM – 9:00 PM' },
  { day: 'Friday', time: '2:00 PM – 9:00 PM' },
  { day: 'Online bookings', time: 'Open 24 / 7' },
]

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_right,black,transparent_65%)]" aria-hidden="true" />
        <div className="shell relative py-10 sm:py-14">
          <p className="eyebrow text-teal">Help & support</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
            Talk to the CareSync care team
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Whether it is a booking to reschedule, a receipt for reimbursement or a question about joining as a
            specialist, we are here to help.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="shell grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <ContactForm />

          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={`tel:${SITE.supportPhone.replace(/\s/g, '')}`}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <PhoneCall className="size-5 text-teal" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Call us</span>
                <span className="text-sm font-semibold">{SITE.supportPhone}</span>
              </a>
              <a
                href={`mailto:${SITE.supportEmail}`}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail className="size-5 text-teal" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Email us</span>
                <span className="text-sm font-semibold break-all">{SITE.supportEmail}</span>
              </a>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <Clock3 className="size-5 text-teal" aria-hidden="true" />
                <h2 className="font-display text-base font-bold">Support hours</h2>
              </div>
              <dl className="mt-4 flex flex-col divide-y divide-border text-sm">
                {hours.map((item) => (
                  <div key={item.day} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">{item.day}</dt>
                    <dd className="font-medium tabular">{item.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
              <div className="flex items-center gap-2">
                <Siren className="size-5 text-warning-foreground" aria-hidden="true" />
                <h2 className="font-display text-base font-bold">Medical emergencies</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                CareSync support cannot provide emergency care. Call{' '}
                <a href="tel:999" className="font-bold underline underline-offset-2">
                  {SITE.emergencyNumber}
                </a>{' '}
                or go to the nearest hospital emergency department immediately.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-start gap-2.5 p-4">
                <MapPin className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold">Head office</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{SITE.address}</p>
                </div>
              </div>
              <iframe
                title="Map showing the CareSync head office in Dhanmondi, Dhaka"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.3650%2C23.7355%2C90.3905%2C23.7535&layer=mapnik&marker=23.7445%2C90.3778"
                className="h-64 w-full border-t border-border"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
