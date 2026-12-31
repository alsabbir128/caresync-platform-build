'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, ShieldCheck, Stethoscope, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { CITIES, DEPARTMENTS, dashboardPath } from '@/lib/constants'
import { doctorRegisterSchema, patientRegisterSchema } from '@/lib/server/validation'

type Role = 'user' | 'operator'
type FieldErrors = Record<string, string>

const DEPARTMENT_ITEMS = DEPARTMENTS.map((d) => ({ value: d.slug, label: d.name }))
const CITY_ITEMS = CITIES.map((c) => ({ value: c, label: c }))

const INITIAL = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  image: '',
  department: '',
  specialization: '',
  qualifications: '',
  licenseNumber: '',
  experienceYears: '',
  consultationFee: '',
  clinic: '',
  city: '',
  address: '',
  bio: '',
  documents: '',
}

export function RegisterForm({ defaultRole, next }: { defaultRole: Role; next?: string }) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(defaultRole)
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null

  function update<K extends keyof typeof INITIAL>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }

  function switchRole(nextRole: Role) {
    if (nextRole === role) return
    setRole(nextRole)
    setErrors({})
    setFormError(null)
  }

  function validate(): { ok: boolean; payload?: Record<string, unknown> } {
    const nextErrors: FieldErrors = {}

    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    const base = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      image: form.image.trim() || undefined,
    }

    if (role === 'user') {
      const parsed = patientRegisterSchema.safeParse({ ...base, role: 'user' })
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? 'form')
          nextErrors[key] = nextErrors[key] ?? issue.message
        }
      }
      setErrors(nextErrors)
      return Object.keys(nextErrors).length === 0 ? { ok: true, payload: { ...base, role: 'user' } } : { ok: false }
    }

    const documents = form.documents
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4)

    const payload = {
      ...base,
      role: 'operator',
      department: form.department,
      specialization: form.specialization.trim(),
      qualifications: form.qualifications.trim(),
      licenseNumber: form.licenseNumber.trim(),
      experienceYears: form.experienceYears === '' ? undefined : Number(form.experienceYears),
      consultationFee: form.consultationFee === '' ? undefined : Number(form.consultationFee),
      clinic: form.clinic.trim(),
      city: form.city,
      address: form.address.trim(),
      bio: form.bio.trim(),
      documents,
    }

    const parsed = doctorRegisterSchema.safeParse(payload)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        nextErrors[key] = nextErrors[key] ?? issue.message
      }
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0 ? { ok: true, payload } : { ok: false }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    const result = validate()
    if (!result.ok || !result.payload) {
      if (!errors.form) toast.error('Please fix the highlighted fields.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.payload),
      })
      const data = (await response.json()) as {
        user?: { role: Role; name: string }
        message?: string
        error?: string
        field?: string
      }
      if (!response.ok || !data.user) {
        if (data.field) setErrors({ [data.field]: data.error ?? 'Please check this field.' })
        setFormError(data.error ?? 'We could not create your account. Please try again.')
        return
      }
      toast.success(data.message ?? 'Account created.')
      router.push(data.user.role === 'operator' ? '/dashboard/operator' : (safeNext ?? dashboardPath(data.user.role)))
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
        <p className="eyebrow text-teal">Get started</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-balance">Create your CareSync account</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Patients can book in seconds. Specialists apply for verification and start publishing slots once approved.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Account type">
        <button
          type="button"
          aria-pressed={role === 'user'}
          onClick={() => switchRole('user')}
          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            role === 'user' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border bg-card hover:border-primary/40'
          }`}
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <UserRound className="size-4.5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-bold">I&apos;m a patient</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              Book verified specialists and manage your care.
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-pressed={role === 'operator'}
          onClick={() => switchRole('operator')}
          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            role === 'operator' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border bg-card hover:border-primary/40'
          }`}
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
            <Stethoscope className="size-4.5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-bold">I&apos;m a specialist</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              Apply for verification and publish your chamber slots.
            </span>
          </span>
        </button>
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertTitle>Account not created</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <FieldSet className="gap-4 rounded-2xl border border-border bg-card p-5">
          <FieldLegend className="text-base font-bold">Account details</FieldLegend>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="reg-name">Full name</FieldLabel>
                <Input
                  id="reg-name"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  autoComplete="name"
                  placeholder={role === 'operator' ? 'Dr. Full Name' : 'Your full name'}
                  className="h-10"
                />
                <FieldError>{errors.name}</FieldError>
              </Field>
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="reg-email">Email address</FieldLabel>
                <Input
                  id="reg-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-10"
                />
                <FieldError>{errors.email}</FieldError>
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.password)}>
                <FieldLabel htmlFor="reg-password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(event) => update('password', event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
                    className="h-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                  </button>
                </div>
                {errors.password ? (
                  <FieldError>{errors.password}</FieldError>
                ) : (
                  <FieldDescription>At least 6 characters with one uppercase and one lowercase letter.</FieldDescription>
                )}
              </Field>
              <Field data-invalid={Boolean(errors.confirmPassword)}>
                <FieldLabel htmlFor="reg-confirm">Confirm password</FieldLabel>
                <Input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(event) => update('confirmPassword', event.target.value)}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className="h-10"
                />
                <FieldError>{errors.confirmPassword}</FieldError>
              </Field>
            </div>

            <Field data-invalid={Boolean(errors.image)}>
              <FieldLabel htmlFor="reg-image">Profile photo URL (optional)</FieldLabel>
              <Input
                id="reg-image"
                value={form.image}
                onChange={(event) => update('image', event.target.value)}
                aria-invalid={Boolean(errors.image)}
                placeholder="https://…"
                className="h-10"
              />
              <FieldError>{errors.image}</FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>

        {role === 'operator' && (
          <FieldSet className="gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <FieldLegend className="text-base font-bold">Professional details</FieldLegend>
              <span className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal/10 px-2 py-0.5 text-[11px] font-semibold text-teal">
                <ShieldCheck className="size-3" aria-hidden="true" />
                Reviewed by admin before going live
              </span>
            </div>
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.department)}>
                  <FieldLabel htmlFor="reg-department">Department</FieldLabel>
                  <Select
                    items={DEPARTMENT_ITEMS}
                    value={form.department || null}
                    onValueChange={(value) => update('department', value ?? '')}
                  >
                    <SelectTrigger id="reg-department" className="h-10 w-full" aria-invalid={Boolean(errors.department)}>
                      <SelectValue placeholder="Choose a department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {DEPARTMENT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{errors.department}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.specialization)}>
                  <FieldLabel htmlFor="reg-specialization">Specialization / title</FieldLabel>
                  <Input
                    id="reg-specialization"
                    value={form.specialization}
                    onChange={(event) => update('specialization', event.target.value)}
                    aria-invalid={Boolean(errors.specialization)}
                    placeholder="e.g. Consultant Cardiologist"
                    className="h-10"
                  />
                  <FieldError>{errors.specialization}</FieldError>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.qualifications)}>
                  <FieldLabel htmlFor="reg-qualifications">Qualifications</FieldLabel>
                  <Input
                    id="reg-qualifications"
                    value={form.qualifications}
                    onChange={(event) => update('qualifications', event.target.value)}
                    aria-invalid={Boolean(errors.qualifications)}
                    placeholder="e.g. MBBS, MD (Cardiology), FCPS"
                    className="h-10"
                  />
                  <FieldError>{errors.qualifications}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.licenseNumber)}>
                  <FieldLabel htmlFor="reg-license">Medical license number</FieldLabel>
                  <Input
                    id="reg-license"
                    value={form.licenseNumber}
                    onChange={(event) => update('licenseNumber', event.target.value)}
                    aria-invalid={Boolean(errors.licenseNumber)}
                    placeholder="e.g. BMDC-A-12345"
                    className="h-10"
                  />
                  <FieldError>{errors.licenseNumber}</FieldError>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.experienceYears)}>
                  <FieldLabel htmlFor="reg-experience">Years of experience</FieldLabel>
                  <Input
                    id="reg-experience"
                    type="number"
                    min={0}
                    max={60}
                    value={form.experienceYears}
                    onChange={(event) => update('experienceYears', event.target.value)}
                    aria-invalid={Boolean(errors.experienceYears)}
                    placeholder="e.g. 10"
                    className="h-10"
                  />
                  <FieldError>{errors.experienceYears}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.consultationFee)}>
                  <FieldLabel htmlFor="reg-fee">Standard consultation fee (Tk)</FieldLabel>
                  <Input
                    id="reg-fee"
                    type="number"
                    min={100}
                    max={50000}
                    value={form.consultationFee}
                    onChange={(event) => update('consultationFee', event.target.value)}
                    aria-invalid={Boolean(errors.consultationFee)}
                    placeholder="e.g. 1200"
                    className="h-10"
                  />
                  <FieldError>{errors.consultationFee}</FieldError>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.clinic)}>
                  <FieldLabel htmlFor="reg-clinic">Clinic / hospital</FieldLabel>
                  <Input
                    id="reg-clinic"
                    value={form.clinic}
                    onChange={(event) => update('clinic', event.target.value)}
                    aria-invalid={Boolean(errors.clinic)}
                    placeholder="e.g. Meridian Medical Centre"
                    className="h-10"
                  />
                  <FieldError>{errors.clinic}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.city)}>
                  <FieldLabel htmlFor="reg-city">City</FieldLabel>
                  <Select
                    items={CITY_ITEMS}
                    value={form.city || null}
                    onValueChange={(value) => update('city', value ?? '')}
                  >
                    <SelectTrigger id="reg-city" className="h-10 w-full" aria-invalid={Boolean(errors.city)}>
                      <SelectValue placeholder="Choose a city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {CITY_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{errors.city}</FieldError>
                </Field>
              </div>

              <Field data-invalid={Boolean(errors.address)}>
                <FieldLabel htmlFor="reg-address">Chamber address</FieldLabel>
                <Input
                  id="reg-address"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  aria-invalid={Boolean(errors.address)}
                  placeholder="House / road, area, city"
                  className="h-10"
                />
                <FieldError>{errors.address}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.bio)}>
                <FieldLabel htmlFor="reg-bio">Professional biography</FieldLabel>
                <Textarea
                  id="reg-bio"
                  value={form.bio}
                  onChange={(event) => update('bio', event.target.value.slice(0, 1200))}
                  aria-invalid={Boolean(errors.bio)}
                  rows={4}
                  placeholder="Describe your clinical focus, experience and approach to patient care."
                />
                <FieldDescription>Shown on your public profile. {form.bio.length}/1200</FieldDescription>
                <FieldError>{errors.bio}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.documents)}>
                <FieldLabel htmlFor="reg-documents">Credential document links (optional)</FieldLabel>
                <Textarea
                  id="reg-documents"
                  value={form.documents}
                  onChange={(event) => update('documents', event.target.value)}
                  aria-invalid={Boolean(errors.documents)}
                  rows={3}
                  placeholder={"One link per line — medical license, board certificate…\nhttps://…"}
                />
                <FieldDescription>
                  Up to 4 image links. Sample credentials are attached for demo accounts if left blank.
                </FieldDescription>
                <FieldError>{errors.documents}</FieldError>
              </Field>
            </FieldGroup>
          </FieldSet>
        )}

        <Button type="submit" className="h-10 w-full gap-2" disabled={submitting}>
          {submitting && <Spinner data-icon="inline-start" />}
          {submitting
            ? 'Creating your account…'
            : role === 'operator'
              ? 'Submit specialist application'
              : 'Create patient account'}
        </Button>

        {role === 'operator' && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            By applying you confirm the information is accurate. You will be able to sign in immediately, but your
            public profile and slot publishing stay disabled until an administrator approves your credentials.
          </p>
        )}
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : '/login'}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
