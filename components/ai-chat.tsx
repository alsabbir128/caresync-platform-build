'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { ArrowUpRight, MapPin, RotateCcw, SendHorizontal, Sparkles, Square, TriangleAlert } from 'lucide-react'
import { LogoMark } from '@/components/logo'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { cn } from 'cn'

interface RecommendedSpecialist {
  id: string
  name: string
  specialization: string
  qualifications: string
  experienceYears: number
  fee: string
  clinic: string
  city: string
  rating: number
  image: string | null
  profileUrl: string
}

interface RecommendationOutput {
  department: string
  reason: string
  totalAvailable: number
  specialists: RecommendedSpecialist[]
}

const SUGGESTIONS = [
  "I've had a one-sided headache for three days and light bothers me.",
  'My 4-year-old has had a fever and cough since yesterday.',
  'Raised, itchy rash on both forearms after changing soap.',
  'Follow-up for blood pressure — my evening readings are 150/95.',
  'Knee pain when running, mild swelling after every session.',
]

function textOf(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === 'text')
    .map((part) => (part as { text: string }).text)
    .join('')
}

function RecommendationCards({ output }: { output: RecommendationOutput }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="border-teal/30 bg-teal/10 font-semibold text-teal">
          {output.department.replace(/-/g, ' ')}
        </Badge>
        <span>
          {output.totalAvailable} verified specialist{output.totalAvailable === 1 ? '' : 's'} available
        </span>
      </div>
      {output.reason ? <p className="text-xs leading-relaxed text-muted-foreground">{output.reason}</p> : null}
      <ul className="flex flex-col gap-2">
        {output.specialists.map((doctor) => (
          <li key={doctor.id}>
            <Link
              href={doctor.profileUrl}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {doctor.image ? (
                <img src={doctor.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="size-12 shrink-0 rounded-xl bg-accent" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{doctor.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {doctor.specialization} · {doctor.experienceYears} yrs
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                  <span className="font-semibold text-foreground">{doctor.fee}</span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <MapPin className="size-3" aria-hidden="true" />
                    {doctor.city}
                  </span>
                  <span className="text-muted-foreground">★ {doctor.rating.toFixed(1)}</span>
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                Book
                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Fees, ratings and availability come live from CareSync specialist records.
      </p>
    </div>
  )
}

function AssistantParts({ message }: { message: UIMessage }) {
  return (
    <div className="flex w-full flex-col gap-2.5">
      {message.parts.map((part, index) => {
        const record = part as unknown as Record<string, unknown>
        const type = typeof record.type === 'string' ? record.type : ''

        if (type === 'text') {
          const text = String(record.text ?? '')
          if (!text.trim()) return null
          return (
            <div
              key={index}
              className="max-w-[92%] rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground"
            >
              {text}
            </div>
          )
        }

        if (type === 'data-specialists') {
          const data = record.data as RecommendationOutput | undefined
          if (!data?.specialists?.length) return null
          return (
            <div
              key={index}
              className="max-w-[92%] rounded-2xl rounded-tl-md border border-border bg-background p-3.5"
            >
              <RecommendationCards output={data} />
            </div>
          )
        }

        if (type.startsWith('tool-') || type === 'dynamic-tool') {
          const state = String(record.state ?? '')
          const output = record.output as RecommendationOutput | undefined
          if (state === 'output-available' && output?.specialists) {
            return (
              <div key={index} className="max-w-[92%] rounded-2xl rounded-tl-md border border-border bg-background p-3.5">
                <RecommendationCards output={output} />
              </div>
            )
          }
          return (
            <div
              key={index}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground"
            >
              <Spinner className="size-3.5" />
              Finding verified specialists…
            </div>
          )
        }

        return null
      })}
    </div>
  )
}

export function AiChat({ initialPrompt }: { initialPrompt?: string }) {
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoSent = useRef(false)

  const { messages, sendMessage, status, error, stop, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: '/api/ai/assistant' }),
  })

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (initialPrompt && !autoSent.current) {
      autoSent.current = true
      sendMessage({ text: initialPrompt })
    }
  }, [initialPrompt, sendMessage])

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, status])

  function submitText(value: string) {
    const text = value.trim()
    if (!text || busy) return
    setInput('')
    sendMessage({ text })
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    submitText(input)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
      event.preventDefault()
      submitText(input)
    }
  }

  function resetChat() {
    stop()
    setMessages([])
    setInput('')
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-50px_rgba(10,40,90,0.5)]">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background/60 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <LogoMark className="size-9" />
          <div>
            <p className="flex items-center gap-1.5 font-display text-sm font-bold">
              CareSync AI Health Assistant
              <Sparkles className="size-3.5 text-teal" aria-hidden="true" />
            </p>
            <p className="text-xs text-muted-foreground">Department guidance · never a diagnosis</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={resetChat} className="gap-1.5 text-muted-foreground">
            <RotateCcw aria-hidden="true" />
            New chat
          </Button>
        )}
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation with CareSync AI"
        className="flex max-h-[34rem] min-h-[26rem] flex-1 flex-col gap-6 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="m-auto flex max-w-xl flex-col items-center gap-4 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Sparkles className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-balance">How are you feeling today?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Describe your symptoms in your own words. I&apos;ll help you work out which department to see and
                show verified specialists with open slots. For emergencies, call 999.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => submitText(suggestion)}
                  className="rounded-full border border-border bg-background px-3.5 py-2 text-left text-xs text-foreground/85 transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            if (message.role === 'user') {
              return (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-primary-foreground">
                    {textOf(message)}
                  </div>
                </div>
              )
            }
            return (
              <div key={message.id} className="flex items-start gap-3">
                <LogoMark className="mt-0.5 size-8 shrink-0 rounded-lg" />
                <AssistantParts message={message} />
              </div>
            )
          })
        )}

        {status === 'submitted' && (
          <div className="flex items-start gap-3">
            <LogoMark className="mt-0.5 size-8 shrink-0 rounded-lg" />
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              Thinking through your symptoms…
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-background/60 px-4 py-4 sm:px-6">
        {error && (
          <Alert variant="destructive" className="mb-3">
            <TriangleAlert />
            <AlertTitle>Something interrupted the assistant</AlertTitle>
            <AlertDescription>
              {error.message || 'Please try again in a moment.'} If this keeps happening, book a specialist directly
              or contact support.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={onSubmit}>
          <InputGroup className="rounded-2xl bg-card">
            <InputGroupTextarea
              value={input}
              onChange={(event) => setInput(event.target.value.slice(0, 1500))}
              onKeyDown={onKeyDown}
              placeholder="Describe your symptoms, how long they've lasted and anything that makes them better or worse…"
              rows={2}
              aria-label="Message the CareSync AI health assistant"
              className="min-h-14 max-h-40 px-4 text-sm"
            />
            <InputGroupAddon align="block-end" className="justify-between gap-2 border-t border-border/70 px-3 py-2">
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                Enter to send · Shift + Enter for a new line
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                {busy && (
                  <Button type="button" variant="outline" size="sm" onClick={() => stop()} className="gap-1.5">
                    <Square aria-hidden="true" />
                    Stop
                  </Button>
                )}
                <InputGroupButton
                  type="submit"
                  variant="default"
                  size="sm"
                  disabled={busy || !input.trim()}
                  className={cn('gap-1.5', busy && 'opacity-60')}
                >
                  <SendHorizontal aria-hidden="true" />
                  Send
                </InputGroupButton>
              </div>
            </InputGroupAddon>
          </InputGroup>
        </form>

        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          CareSync AI offers general guidance and is not a medical diagnosis. It cannot prescribe medicine. If you have
          chest pain, difficulty breathing, stroke symptoms or heavy bleeding, call{' '}
          <a href="tel:999" className="font-semibold text-foreground underline underline-offset-2">
            999
          </a>{' '}
          or go to the nearest emergency department.
        </p>
      </div>
    </div>
  )
}
