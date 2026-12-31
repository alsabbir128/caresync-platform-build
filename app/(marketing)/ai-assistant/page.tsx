import type { Metadata } from 'next'
import { BrainCircuit, MessagesSquare, ShieldAlert, ShieldCheck } from 'lucide-react'
import { AiChat } from '@/components/ai-chat'
import { Heartbeat } from '@/components/heartbeat'

export const metadata: Metadata = {
  title: 'AI Health Assistant',
  description:
    'Describe your symptoms to the CareSync AI Health Assistant. Get department guidance and book verified specialists with open slots — free, private and no account needed.',
}

const safetyPoints = [
  {
    icon: MessagesSquare,
    title: 'Understands plain language',
    description: 'Talk the way you would to a friend. The assistant asks focused follow-up questions when it needs them.',
  },
  {
    icon: BrainCircuit,
    title: 'Triage, not diagnosis',
    description:
      'It maps symptoms to one of our six clinical departments, then shows real verified specialists with live fees and profiles.',
  },
  {
    icon: ShieldAlert,
    title: 'Red flags go straight to 999',
    description:
      'Chest pain, breathing difficulty, stroke signs or heavy bleeding are never triaged in chat — you are told to seek emergency care immediately.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    description: 'No account is needed and conversations are not written to your CareSync medical record.',
  },
]

export default async function AiAssistantPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const promptParam = params.prompt
  const initialPrompt = Array.isArray(promptParam) ? promptParam[0] : promptParam

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div
          className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_70%_at_75%_20%,black,transparent)]"
          aria-hidden="true"
        />
        <div className="shell relative py-10 sm:py-14">
          <p className="eyebrow text-teal">CareSync AI</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">
            Not sure who to see? Start with a conversation.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Our AI health assistant helps you understand which specialist fits your symptoms and recommends verified
            CareSync doctors you can book right away.
          </p>
          <Heartbeat className="mt-6 h-4 max-w-md text-teal/70" />
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="shell grid gap-8 lg:grid-cols-[1fr_330px] lg:items-start">
          <div className="min-w-0">
            <AiChat initialPrompt={initialPrompt} />
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-display text-base font-bold">How the assistant helps</h2>
              <ul className="mt-4 flex flex-col gap-4">
                {safetyPoints.map((point) => (
                  <li key={point.title} className="flex gap-3">
                    <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <point.icon className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{point.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{point.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
              <p className="font-semibold text-foreground">Medical emergency?</p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/80">
                Do not use chat. Call{' '}
                <a href="tel:999" className="font-semibold underline underline-offset-2">
                  999
                </a>{' '}
                or go to your nearest emergency department immediately.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
