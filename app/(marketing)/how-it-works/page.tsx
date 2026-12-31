import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from 'lucide-react'
import { Heartbeat } from '@/components/heartbeat'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Learn how CareSync works for patients and specialists — searching verified specialists, reserving slots, secure payments, digital prescriptions and credential verification.',
}

const journey = [
  {
    icon: Search,
    title: 'Search and compare',
    description: 'Filter verified specialists by department, city and consultation fee.',
    points: [
      'Every listing is a verified specialist with a published fee',
      'Sort by rating, experience or fee',
      'Read reviews from patients who completed a consultation',
    ],
  },
  {
    icon: CalendarClock,
    title: 'Reserve a real slot',
    description: 'Pick an open date and time — online video or in-person chamber.',
    points: [
      'The moment you reserve, the slot is locked for you',
      'Add symptoms so the specialist can prepare',
      'Your appointment starts as Pending until payment is verified',
    ],
  },
  {
    icon: CreditCard,
    title: 'Pay the exact fee',
    description: 'Checkout charges the consultation fee stored with your appointment.',
    points: [
      'No hidden booking fees for patients',
      'Payments are verified server-side before confirmation',
      'Failed or cancelled payments never confirm an appointment',
    ],
  },
  {
    icon: ClipboardList,
    title: 'Consult and follow up',
    description: 'Attend your consultation and keep everything in your dashboard.',
    points: [
      'The specialist updates progress: Pending → In Progress → Completed',
      'Digital prescriptions and clinical notes appear after the visit',
      'Download a PDF receipt for every successful payment',
    ],
  },
]

const patientFaqs = [
  {
    q: 'How do I know a specialist is verified?',
    a: 'Every specialist profile shows a Verified badge only after a CareSync administrator has reviewed the medical license and board documents. Profiles that are pending or rejected never appear in search or specialist listings.',
  },
  {
    q: 'Which payment methods can I use?',
    a: 'Checkout runs through SSLCommerz, which supports Visa, Mastercard, and mobile banking such as bKash and Nagad. When gateway credentials are not configured in this environment, CareSync uses a clearly labelled sandbox simulator so you can test the full booking and receipt flow without real money.',
  },
  {
    q: 'Can I cancel or reschedule an appointment?',
    a: 'You can cancel a Pending or Confirmed appointment from your dashboard. The reserved slot is released immediately so someone else can book it. To reschedule, cancel and reserve a new slot. If you already paid, contact support and our team will review a refund.',
  },
  {
    q: 'What happens if two patients try to book the same slot?',
    a: 'Slot reservation is atomic — the first request to claim the slot wins. Anyone who tries afterwards sees a message that the slot was just booked and is asked to pick another open time. A partial unique index on active appointments makes double-booking impossible even under concurrent requests.',
  },
  {
    q: 'How do I get a receipt or invoice?',
    a: 'Open your patient dashboard and go to Payments. Every successful payment has a Download receipt button that generates a PDF invoice with your booking reference, transaction ID, doctor and amount.',
  },
  {
    q: 'Can I consult online instead of visiting the chamber?',
    a: 'Yes. Specialists publish both online video and in-person slots. The mode is shown next to every time slot, and online consultations are marked clearly on your appointment card.',
  },
]

const specialistFaqs = [
  {
    q: 'How do I join CareSync as a specialist?',
    a: 'Create an account and choose the Specialist option on the registration page. You provide your department, qualifications, license number, chamber details and credential documents. Your application goes to Pending until an administrator approves it.',
  },
  {
    q: 'When can I start publishing slots?',
    a: 'After admin approval. Once approved, your profile is visible and you can publish consultation slots from your dashboard. The system prevents overlapping slots on the same day and stops you from editing or removing a slot that already has a booked appointment.',
  },
  {
    q: 'How is my consultation queue managed?',
    a: 'Your patient queue lists every booked appointment with symptoms, payment status and contact details. You can confirm, start, mark attendance or no-show, write a digital prescription and mark a consultation completed — each transition is validated server-side.',
  },
  {
    q: 'Where can I see my earnings?',
    a: 'The Earnings section of your dashboard uses a live aggregation over your appointments to show paid revenue, monthly trends, completed consultations, unique patients and your average patient rating.',
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_right,black,transparent_70%)]" aria-hidden="true" />
        <div className="shell relative py-10 sm:py-14">
          <p className="eyebrow text-teal">How it works</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
            From first symptom to follow-up, in one calm flow
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            CareSync is designed so that patients always know what happens next — and specialists always know who
            they are seeing and why.
          </p>
          <Heartbeat className="mt-6 h-4 max-w-md text-teal/70" />
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="shell">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">The patient journey</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {journey.map((step, index) => (
              <li key={step.title} className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-extrabold text-muted-foreground tabular">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                <ul className="mt-auto flex flex-col gap-2 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                  {step.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CalendarCheck2 className="mt-0.5 size-3.5 shrink-0 text-teal" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <Video className="size-5 text-teal" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold">For patients</h3>
              </div>
              <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
                <li>• Browse specialists publicly — an account is only needed to reserve a slot.</li>
                <li>• Reserving locks the slot; paying confirms the appointment instantly.</li>
                <li>• Cancel Pending or Confirmed appointments from your dashboard and the slot reopens.</li>
                <li>• After a completed consultation, leave a rating and review on the specialist profile.</li>
                <li>• Save specialists to a shortlist and return whenever you need them.</li>
              </ul>
              <Button className="mt-2 w-fit gap-1.5" render={<Link href="/specialists" />}>
                Find a specialist
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <Stethoscope className="size-5 text-teal" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold">For specialists</h3>
              </div>
              <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
                <li>• Apply with your credentials; an administrator verifies them before your profile goes live.</li>
                <li>• Publish consultation slots by date, time, mode and fee — overlapping slots are blocked.</li>
                <li>• Manage your patient queue: confirm, start, mark attendance or no-show, complete.</li>
                <li>• Issue digital prescriptions and attach clinical notes that appear in your patient&apos;s dashboard.</li>
                <li>• Track paid revenue, monthly volume and patient ratings in Earnings.</li>
              </ul>
              <Button variant="outline" className="mt-2 w-fit gap-1.5" render={<Link href="/register?role=operator" />}>
                Apply to join
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="verification" className="relative scroll-mt-24 overflow-hidden bg-ink py-14 text-ink-foreground sm:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="shell relative grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="eyebrow text-teal">Verification</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-balance sm:text-4xl">
              No specialist goes live without an admin review
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
              When a specialist registers, their application is created in a Pending state. They cannot publish slots
              or appear in search until a CareSync administrator inspects their submitted license and board
              certificates and approves the profile.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Approval, rejection, verification badges and suspension are all controlled from the admin dashboard and
              enforced on the server for every profile and API route.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                className="gap-1.5 bg-ink-foreground text-ink hover:bg-ink-foreground/90"
                render={<Link href="/specialists" />}
              >
                Browse verified specialists
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                className="border-ink-foreground/20 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground dark:bg-transparent"
                render={<Link href="/about" />}
              >
                About CareSync
              </Button>
            </div>
          </div>
          <ul className="flex flex-col gap-3">
            {[
              {
                icon: FileText,
                title: 'Documents submitted at registration',
                text: 'License number, qualifications, specialization, chamber details and certificate uploads.',
              },
              {
                icon: ShieldCheck,
                title: 'Admin review queue',
                text: 'Pending applications are surfaced first in the admin dashboard with document previews.',
              },
              {
                icon: BadgeCheck,
                title: 'Approve, verify or reject with a reason',
                text: 'Rejections carry a reason. Only approved and verified specialists are shown to patients.',
              },
              {
                icon: Stethoscope,
                title: 'Ongoing account controls',
                text: 'Suspending a specialist also suspends their login and removes them from search immediately.',
              },
            ].map((item) => (
              <li key={item.title} className="flex gap-4 rounded-2xl border border-ink-foreground/10 bg-ink-foreground/[0.04] p-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="ai" className="scroll-mt-24 py-12 sm:py-16">
        <div className="shell">
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:p-10">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-teal/15 text-teal">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-balance sm:text-3xl">
              How the AI Health Assistant works
            </h2>
            <div className="grid gap-6 lg:grid-cols-3">
              <div>
                <h3 className="font-display text-base font-bold">1. It listens first</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Describe symptoms in plain language — English or Bangla. The assistant asks focused questions if it
                  needs more context.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-bold">2. It recommends a department</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Based on your description it maps to the most relevant of our six clinical departments and calls a
                  live lookup against verified CareSync specialists.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-bold">3. You book with one tap</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Specialist cards show real fees, cities, ratings and profiles. Choose one to open their calendar and
                  reserve an open slot.
                </p>
              </div>
            </div>
            <p className="mt-2 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm leading-relaxed text-foreground/85">
              <span className="font-semibold">Safety limits:</span> the assistant never diagnoses, never prescribes
              and never replaces a doctor. If you describe emergency symptoms such as chest pain or stroke signs, it
              tells you to call 999 immediately and stops triaging.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Button className="gap-1.5" render={<Link href="/ai-assistant" />}>
                <Sparkles data-icon="inline-start" aria-hidden="true" />
                Try the AI assistant
              </Button>
              <Button variant="outline" render={<Link href="/specialists" />}>
                Browse specialists instead
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card py-12 sm:py-16">
        <div className="shell grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-teal">Patient FAQ</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-balance sm:text-3xl">Common questions</h2>
            <Accordion className="mt-6 rounded-2xl border border-border bg-background px-5">
              {patientFaqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`patient-${index}`}>
                  <AccordionTrigger className="py-4 text-left font-semibold">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    <p className="leading-relaxed">{faq.a}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <div>
            <p className="eyebrow text-teal">Specialist FAQ</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-balance sm:text-3xl">
              Joining the CareSync network
            </h2>
            <Accordion className="mt-6 rounded-2xl border border-border bg-background px-5">
              {specialistFaqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`specialist-${index}`}>
                  <AccordionTrigger className="py-4 text-left font-semibold">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    <p className="leading-relaxed">{faq.a}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button className="gap-1.5" render={<Link href="/register?role=operator" />}>
                Apply as a specialist
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button variant="outline" render={<Link href="/contact" />}>
                Contact support
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
