'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { Ban, ChevronDown, RotateCcw, Search, ShieldCheck, UserCog, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ROLE_LABELS } from '@/lib/constants'
import { formatDate, initials } from '@/lib/format'
import { fetchJson } from '@/lib/swr'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'user' | 'operator' | 'admin'
  status: 'active' | 'suspended'
  image: string | null
  phone: string | null
  provider: string
  createdAt: string
  doctorVerification: string | null
  department: string | null
}

const ROLE_FILTERS = [
  { value: 'all', label: 'All roles' },
  { value: 'user', label: 'Patients' },
  { value: 'operator', label: 'Specialists' },
  { value: 'admin', label: 'Administrators' },
]

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
]

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  const queryString = useMemo(() => {
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (role !== 'all') params.set('role', role)
    if (status !== 'all') params.set('status', status)
    return params.toString()
  }, [search, role, status])

  const query = useSWR<{ users: AdminUser[] }>(`/api/admin/users${queryString ? `?${queryString}` : ''}`, fetchJson)
  const users = query.data?.users ?? []

  async function act(user: AdminUser, body: Record<string, unknown>, key: string) {
    setBusyId(`${user.id}:${key}`)
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        toast.error(data.error ?? 'Could not update this account.')
        return
      }
      toast.success(data.message ?? 'Account updated.')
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
        title="Users & access"
        description="Search accounts, review roles and suspend or reactivate access. Role and status changes take effect on the server immediately."
      />

      {query.error && (
        <Alert variant="destructive">
          <AlertTitle>We couldn&apos;t load accounts</AlertTitle>
          <AlertDescription>{query.error.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="admin-user-search" className="sr-only">
            Search users
          </label>
          <Input
            id="admin-user-search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name or email"
            className="h-9 pl-9"
          />
        </div>
        <Select items={ROLE_FILTERS} value={role} onValueChange={(value) => setRole(value ?? 'all')}>
          <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Filter by role">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {ROLE_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select items={STATUS_FILTERS} value={status} onValueChange={(value) => setStatus(value ?? 'all')}>
          <SelectTrigger className="h-9 w-full sm:w-40" aria-label="Filter by status">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <span className="ml-auto text-xs text-muted-foreground tabular">{users.length} accounts shown</span>
      </div>

      {query.isLoading && !query.data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : users.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UserRound />
            </EmptyMedia>
            <EmptyTitle>No accounts match these filters</EmptyTitle>
            <EmptyDescription>Try a different search term, role or status.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sign-in</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const isSelf = user.id === currentUserId
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9">
                            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                            <AvatarFallback className="text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                              {user.name}
                              {isSelf && (
                                <Badge variant="secondary" className="text-[10px]">
                                  You
                                </Badge>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-medium">
                          {ROLE_LABELS[user.role] ?? user.role}
                        </Badge>
                        {user.role === 'operator' && user.doctorVerification && (
                          <p className="mt-1 text-[11px] text-muted-foreground capitalize">
                            Profile: {user.doctorVerification}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={user.status} kind="generic" />
                      </TableCell>
                      <TableCell className="text-sm capitalize text-muted-foreground">{user.provider}</TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(user.createdAt, 'd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        {isSelf ? (
                          <span className="text-xs text-muted-foreground">Managed in profile</span>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={<Button variant="outline" size="sm" className="gap-1.5" disabled={busyId?.startsWith(user.id)} />}
                            >
                              Actions
                              <ChevronDown data-icon="inline-end" aria-hidden="true" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuLabel className="flex flex-col gap-0.5">
                                <span className="text-sm font-semibold text-foreground">{user.name}</span>
                                <span className="text-xs font-normal break-all text-muted-foreground">{user.email}</span>
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuGroup>
                                {user.role !== 'operator' && (
                                  <>
                                    {user.role === 'user' ? (
                                      <DropdownMenuItem
                                        onClick={() => act(user, { action: 'set-role', role: 'admin' }, 'role')}
                                      >
                                        <ShieldCheck aria-hidden="true" />
                                        Make administrator
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem
                                        onClick={() => act(user, { action: 'set-role', role: 'user' }, 'role')}
                                      >
                                        <UserCog aria-hidden="true" />
                                        Change to patient
                                      </DropdownMenuItem>
                                    )}
                                  </>
                                )}
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuGroup>
                                {user.status === 'active' ? (
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => act(user, { action: 'suspend' }, 'suspend')}
                                  >
                                    <Ban aria-hidden="true" />
                                    Suspend account
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem
                                    onClick={() => act(user, { action: 'reactivate' }, 'reactivate')}
                                  >
                                    <RotateCcw aria-hidden="true" />
                                    Reactivate account
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </>
  )
}
