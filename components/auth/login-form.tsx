'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Info, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { dashboardPath } from '@/lib/constants'

interface LoginResponse {
  user?: { id: string; name: string; role: string; email: string }
  error?: string
  message?: string
}

const DEMO_ACCOUNTS = [
  { label: 'Patient', email: 'patient@caresync.com', password: 'Patient@123', hint: 'Rumana Akter' },
  { label: 'Specialist', email: 'farhana@caresync.com', password: 'Doctor@123', hint: 'Dr. Farhana Rahman' },
  { label: 'Admin', email: 'admin@caresync.com', password: 'Admin@1234', hint: 'CareSync Admin' },
]

const OAUTH_MESSAGES: Record<string, string> = {
  unavailable: 'Google sign-in is not configured in this environment yet. Use your email and password instead.',
  invalid_state: 'Google sign-in expired before it completed. Please try again.',
  failed: 'Google sign-in could not be completed. Please try again or use email and password.',
  suspended: 'That Google account is suspended on CareSync. Please contact support.',
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.6v3h3.86c2.26-2.08 3.58-5.15 3.58-8.63z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.19 7.19 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.29A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.37l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}

export function LoginForm({
  next,
  googleEnabled,
  oauthError,
}: {
  next?: string
  googleEnabled: boolean
  oauthError?: string
}) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null
  const oauthMessage = oauthError ? OAUTH_MESSAGES[oauthError] : null

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    const nextErrors: { email?: string; password?: string } = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = (await response.json()) as LoginResponse
      if (!response.ok || !data.user) {
        setFormError(data.error ?? 'Unable to sign in. Please try again.')
        return
      }
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}.`)
      router.push(safeNext ?? dashboardPath(data.user.role))
      router.refresh()
    } catch {
      setFormError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="eyebrow text-teal">Welcome back</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-balance">Sign in to CareSync</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Access your appointments, prescriptions, payment receipts or specialist dashboard.
        </p>
      </div>

      {oauthMessage && (
        <Alert>
          <Info />
          <AlertTitle>About Google sign-in</AlertTitle>
          <AlertDescription>{oauthMessage}</AlertDescription>
        </Alert>
      )}

      {formError && (
        <Alert variant="destructive">
          <AlertTitle>Sign in failed</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <FieldGroup className="gap-4">
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="login-email">Email address</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrors((prev) => ({ ...prev, email: undefined }))
              }}
              aria-invalid={Boolean(errors.email)}
              placeholder="you@example.com"
              className="h-10"
            />
            <FieldError>{errors.email}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }}
                aria-invalid={Boolean(errors.password)}
                placeholder="Enter your password"
                className="h-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </div>
            <FieldError>{errors.password}</FieldError>
          </Field>
        </FieldGroup>

        <Button type="submit" className="h-10 w-full gap-2" disabled={submitting}>
          {submitting && <Spinner data-icon="inline-start" />}
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        or continue with
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      {googleEnabled ? (
        <Button variant="outline" className="h-10 w-full gap-2" render={<a href="/api/auth/google" />}>
          <GoogleIcon />
          Continue with Google
        </Button>
      ) : (
        <div className="flex flex-col gap-2">
          <Button variant="outline" className="h-10 w-full gap-2" disabled aria-describedby="google-help">
            <GoogleIcon />
            Continue with Google
          </Button>
          <p id="google-help" className="text-xs leading-relaxed text-muted-foreground">
            Google OAuth is wired and ready — add <code className="rounded bg-muted px-1 py-0.5">GOOGLE_CLIENT_ID</code>{' '}
            and <code className="rounded bg-muted px-1 py-0.5">GOOGLE_CLIENT_SECRET</code> to enable it in this
            environment.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-teal" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold">Demo accounts</h3>
          <span className="text-xs text-muted-foreground">tap to fill</span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email)
                setPassword(account.password)
                setErrors({})
                setFormError(null)
                toast.info(`${account.label} credentials filled — press Sign in.`)
              }}
              className="flex flex-col items-start gap-0.5 rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-xs font-bold text-primary">{account.label}</span>
              <span className="text-[11px] text-muted-foreground">{account.hint}</span>
              <span className="text-[11px] text-muted-foreground/80 break-all">{account.email}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          All demo accounts use strong sample passwords. Patient: Patient@123 · Specialist: Doctor@123 · Admin:
          Admin@1234
        </p>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New to CareSync?{' '}
        <Link
          href={safeNext ? `/register?next=${encodeURIComponent(safeNext)}` : '/register'}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
