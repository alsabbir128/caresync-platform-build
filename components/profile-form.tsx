'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, ShieldCheck, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ROLE_LABELS } from '@/lib/constants'
import { formatDate, initials } from '@/lib/format'
import type { SessionUser } from '@/lib/types'

interface ProfileUser extends SessionUser {
  phone?: string | null
  bio?: string | null
  createdAt?: string
  provider?: string
}

export function ProfileForm({ user }: { user: ProfileUser }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? '')
  const [bio, setBio] = useState(user.bio ?? '')
  const [image, setImage] = useState(user.image ?? '')
  const [errors, setErrors] = useState<{ name?: string; image?: string; phone?: string }>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function uploadAvatar(file: File) {
    setUploading(true)
    try {
      const body = new FormData()
      body.append('image', file)
      const response = await fetch('/api/upload/imgbb', { method: 'POST', body })
      const data = (await response.json()) as { url?: string; error?: string; message?: string }
      if (response.status === 503) {
        toast.info(data.error ?? 'Image uploads are not configured. Paste an image URL instead.')
        return
      }
      if (!response.ok || !data.url) {
        toast.error(data.error ?? 'Upload failed.')
        return
      }
      setImage(data.url)
      setErrors((prev) => ({ ...prev, image: undefined }))
      toast.success('Photo uploaded. Save your profile to apply it.')
    } catch {
      toast.error('Upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (name.trim().length < 2) nextErrors.name = 'Please enter your full name.'
    if (image.trim() && !/^https?:\/\//i.test(image.trim()) && !image.trim().startsWith('/images/')) {
      nextErrors.image = 'Use a full image URL starting with https://'
    }
    if (phone.trim() && !/^[+0-9\s-]{6,24}$/.test(phone.trim())) nextErrors.phone = 'Enter a valid phone number.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), bio: bio.trim(), image: image.trim() }),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not update your profile.')
        return
      }
      toast.success(data.message ?? 'Profile updated.')
      router.refresh()
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
      <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Personal details</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This information appears on your appointments and prescriptions.
        </p>

        <FieldGroup className="mt-6 gap-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="relative inline-flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-accent font-display text-xl font-bold text-accent-foreground ring-1 ring-border" aria-hidden="true">
              {image ? (
                <img src={image} alt="" className="size-full object-cover" />
              ) : (
                initials(name || user.name)
              )}
            </span>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? <Spinner data-icon="inline-start" /> : <Upload data-icon="inline-start" aria-hidden="true" />}
                  {uploading ? 'Uploading…' : 'Upload photo'}
                </Button>
                {image && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setImage('')}>
                    Remove
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) uploadAvatar(file)
                }}
              />
              <p className="text-xs text-muted-foreground">JPG, PNG or WEBP up to 5 MB. Or paste an image URL below.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={Boolean(errors.name)}
                autoComplete="name"
                className="h-10"
              />
              <FieldError>{errors.name}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
              <Input id="profile-email" value={user.email} readOnly disabled className="h-10" />
              <FieldDescription>Email is used for sign-in and cannot be changed here.</FieldDescription>
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.phone)}>
            <FieldLabel htmlFor="profile-phone">Phone number</FieldLabel>
            <Input
              id="profile-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              autoComplete="tel"
              placeholder="+8801XXXXXXXXX"
              className="h-10"
            />
            <FieldError>{errors.phone}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.image)}>
            <FieldLabel htmlFor="profile-image">Profile photo URL</FieldLabel>
            <div className="relative">
              <Camera
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-image"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                aria-invalid={Boolean(errors.image)}
                placeholder="https://…"
                className="h-10 pl-9"
              />
            </div>
            <FieldDescription>Direct uploads use ImgBB when configured; otherwise paste a hosted image URL.</FieldDescription>
            <FieldError>{errors.image}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="profile-bio">Short bio</FieldLabel>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value.slice(0, 600))}
              rows={3}
              placeholder={
                user.role === 'operator'
                  ? 'Shown on your specialist profile summary.'
                  : 'Optional — helps specialists understand your context.'
              }
            />
            <FieldDescription>{bio.length}/600 characters</FieldDescription>
          </Field>
        </FieldGroup>

        <div className="mt-6 flex items-center gap-3">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving && <Spinner data-icon="inline-start" />}
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Back
          </Button>
        </div>
      </form>

      <aside className="flex flex-col gap-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-base font-bold">Account</h2>
          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Role</dt>
              <dd>
                <Badge variant="secondary">{ROLE_LABELS[user.role] ?? user.role}</Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium capitalize">{user.status}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Sign-in method</dt>
              <dd className="font-medium capitalize">{user.provider ?? 'credentials'}</dd>
            </div>
            {user.createdAt && (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(user.createdAt, 'd MMM yyyy')}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="flex gap-3 rounded-2xl border border-teal/30 bg-teal/5 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            CareSync never shares your contact details with other patients. Specialists only see your name, contact
            number and the symptoms you add to an appointment.
          </p>
        </div>
      </aside>
    </div>
  )
}
