'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { Inbox, Mail, RotateCcw, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDateTime } from '@/lib/format'
import { fetchJson } from '@/lib/swr'
import type { ContactTicket } from '@/lib/types'

export function AdminInbox() {
  const query = useSWR<{ tickets: ContactTicket[] }>('/api/admin/messages', fetchJson)
  const [tab, setTab] = useState<'open' | 'resolved' | 'all'>('open')
  const [busyId, setBusyId] = useState<string | null>(null)

  const tickets = useMemo(() => query.data?.tickets ?? [], [query.data])
  const grouped = useMemo(
    () => ({
      open: tickets.filter((t) => t.status === 'open'),
      resolved: tickets.filter((t) => t.status === 'resolved'),
      all: tickets,
    }),
    [tickets]
  )

  async function setStatus(ticket: ContactTicket, status: 'open' | 'resolved') {
    setBusyId(ticket.id)
    try {
      const response = await fetch(`/api/admin/messages/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not update the ticket.')
        return
      }
      toast.success(status === 'resolved' ? 'Ticket marked as resolved.' : 'Ticket reopened.')
      await query.mutate()
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Support inbox"
        description="Messages submitted through the public contact form. Reply by email and track which conversations are still open."
      />

      {query.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load the inbox</AlertTitle>
          <AlertDescription>{query.error.message}</AlertDescription>
        </Alert>
      )}

      <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
        <TabsList>
          {(['open', 'resolved', 'all'] as const).map((key) => (
            <TabsTrigger key={key} value={key} className="gap-1.5 px-3 capitalize">
              {key}
              <span className="rounded-full bg-muted px-1.5 text-[10px] font-bold tabular text-muted-foreground">
                {grouped[key].length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {(['open', 'resolved', 'all'] as const).map((key) => (
          <TabsContent key={key} value={key} className="mt-4">
            {query.isLoading && !query.data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-36 rounded-2xl" />
                ))}
              </div>
            ) : grouped[key].length === 0 ? (
              <Empty className="border border-dashed border-border bg-card py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>{key === 'open' ? 'Inbox zero' : 'No tickets here'}</EmptyTitle>
                  <EmptyDescription>
                    {key === 'open'
                      ? 'Every patient message has been resolved.'
                      : 'Switch tabs to see tickets in other states.'}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-3">
                {grouped[key].map((ticket) => (
                  <li key={ticket.id}>
                    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="font-display text-base font-bold">{ticket.subject}</h2>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {ticket.name} ·{' '}
                            <a href={`mailto:${ticket.email}`} className="underline-offset-2 hover:underline">
                              {ticket.email}
                            </a>{' '}
                            · {formatDateTime(ticket.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={ticket.status} kind="generic" />
                      </div>
                      <p className="rounded-xl bg-muted/60 p-4 text-sm leading-relaxed text-foreground/85">
                        {ticket.message}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          render={<a href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}`} />}
                        >
                          <Mail data-icon="inline-start" aria-hidden="true" />
                          Reply by email
                        </Button>
                        {ticket.status === 'open' ? (
                          <Button
                            size="sm"
                            className="gap-1.5"
                            disabled={busyId === ticket.id}
                            onClick={() => setStatus(ticket, 'resolved')}
                          >
                            <CheckCircle2 aria-hidden="true" />
                            Mark resolved
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            disabled={busyId === ticket.id}
                            onClick={() => setStatus(ticket, 'open')}
                          >
                            <RotateCcw aria-hidden="true" />
                            Reopen ticket
                          </Button>
                        )}
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
