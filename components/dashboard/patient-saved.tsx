'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { BookmarkX } from 'lucide-react'
import { DoctorCard } from '@/components/doctor-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchJson } from '@/lib/swr'
import type { DoctorSummary } from '@/lib/types'

export function PatientSaved() {
  const { data, error, isLoading } = useSWR<{ specialists: DoctorSummary[] }>('/api/saved', fetchJson)
  const specialists = data?.specialists ?? []

  return (
    <>
      <PageHeader
        eyebrow="Patient dashboard"
        title="Saved specialists"
        description="Your shortlist of verified specialists. Book an open slot or remove someone you no longer need."
        actions={
          <Button variant="outline" render={<Link href="/specialists" />}>
            Find more specialists
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load your saved specialists</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {isLoading && !data ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : specialists.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkX />
            </EmptyMedia>
            <EmptyTitle>No saved specialists yet</EmptyTitle>
            <EmptyDescription>
              Tap the bookmark icon on any specialist card to keep them here for later.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="gap-1.5" render={<Link href="/specialists" />}>
              Browse verified specialists
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {specialists.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} saved />
          ))}
        </div>
      )}
    </>
  )
}
