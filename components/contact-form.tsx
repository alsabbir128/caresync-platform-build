'use client'

import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

const EMPTY: FormState = { name: '', email: '', subject: '', message: '' }

function validate(values: FormState) {
  const errors: Partial<Record<keyof FormState, string>> = {}
  if (values.name.trim().length < 2) errors.name = 'Please enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (values.subject.trim().length < 3) errors.subject = 'Add a short subject.'
  if (values.message.trim().length < 10) errors.message = 'Please share at least a sentence about how we can help.'
  return errors
}

export function ContactForm() {
  const [values, setValues] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setServerError(null)
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = (await response.json()) as { error?: string; message?: string; field?: string }
      if (!response.ok) {
        if (data.field && data.field in EMPTY) {
          setErrors({ [data.field]: data.error })
        } else {
          setServerError(data.error ?? 'Could not send your message.')
        }
        return
      }
      toast.success(data.message ?? 'Message sent. We will get back to you shortly.')
      setValues(EMPTY)
      setSent(true)
    } catch {
      setServerError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-success/40 bg-success/5 p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-success/15 text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold">Message received</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Thanks for reaching out. Our care team replies within one business day. For urgent clinical concerns,
            please book a consultation or call our support line.
          </p>
        </div>
        <Button variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold">Send us a message</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Questions about bookings, payments, refunds or joining as a specialist — we read every message.
      </p>

      {serverError && (
        <Alert variant="destructive" className="mt-4">
          <AlertTitle>Your message was not sent</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <FieldGroup className="mt-5 gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="contact-name">Full name</FieldLabel>
            <Input
              id="contact-name"
              value={values.name}
              onChange={(event) => update('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              placeholder="e.g. Rumana Akter"
            />
            <FieldError>{errors.name}</FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="contact-email">Email address</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              value={values.email}
              onChange={(event) => update('email', event.target.value)}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              placeholder="you@example.com"
            />
            <FieldError>{errors.email}</FieldError>
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.subject)}>
          <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
          <Input
            id="contact-subject"
            value={values.subject}
            onChange={(event) => update('subject', event.target.value)}
            aria-invalid={Boolean(errors.subject)}
            placeholder="e.g. Rescheduling an appointment"
          />
          <FieldError>{errors.subject}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel htmlFor="contact-message">How can we help?</FieldLabel>
          <Textarea
            id="contact-message"
            value={values.message}
            onChange={(event) => update('message', event.target.value.slice(0, 2000))}
            aria-invalid={Boolean(errors.message)}
            rows={5}
            placeholder="Share your booking reference or transaction ID if your question is about a specific appointment."
          />
          <FieldDescription>Please do not include sensitive medical details. {values.message.length}/2000</FieldDescription>
          <FieldError>{errors.message}</FieldError>
        </Field>
      </FieldGroup>

      <Button type="submit" className="mt-5 h-10 w-full gap-2 sm:w-auto" disabled={submitting}>
        {submitting && <Spinner data-icon="inline-start" />}
        {submitting ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
