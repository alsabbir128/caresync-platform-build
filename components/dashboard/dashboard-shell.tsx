'use client'

import { useEffect, useState, type ComponentType } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BarChart3,
  Bookmark,
  CalendarClock,
  CalendarPlus,
  CreditCard,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Logo, LogoMark } from '@/components/logo'
import { ModeToggle } from '@/components/mode-toggle'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ROLE_LABELS } from '@/lib/constants'
import { initials } from '@/lib/format'
import type { Role, SessionUser } from '@/lib/types'

interface NavItem {
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
}

const NAV: Record<Role, NavItem[]> = {
  user: [
    { href: '/dashboard/patient', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/patient/appointments', label: 'My appointments', icon: CalendarClock },
    { href: '/dashboard/patient/payments', label: 'Payments & receipts', icon: CreditCard },
    { href: '/dashboard/patient/saved', label: 'Saved specialists', icon: Bookmark },
  ],
  operator: [
    { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/operator/schedule', label: 'My schedule', icon: CalendarPlus },
    { href: '/dashboard/operator/patients', label: 'Patient queue', icon: Users },
    { href: '/dashboard/operator/earnings', label: 'Earnings & analytics', icon: BarChart3 },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin/doctors', label: 'Doctor verification', icon: ShieldCheck },
    { href: '/dashboard/admin/users', label: 'Users', icon: UserCog },
    { href: '/dashboard/admin/appointments', label: 'Appointments', icon: CalendarClock },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: ReceiptText },
    { href: '/dashboard/admin/inbox', label: 'Support inbox', icon: Inbox },
  ],
}

const ROLE_ICON: Record<Role, ComponentType<{ className?: string }>> = {
  user: Stethoscope,
  operator: Stethoscope,
  admin: ShieldCheck,
}

function NavLinks({
  user,
  pathname,
  onNavigate,
}: {
  user: SessionUser
  pathname: string
  onNavigate?: () => void
}) {
  const items = NAV[user.role]
  const RoleIcon = ROLE_ICON[user.role]

  return (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4">
      <p className="flex items-center gap-1.5 px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        <RoleIcon className="size-3.5" aria-hidden="true" />
        {ROLE_LABELS[user.role]} workspace
      </p>
      {items.map((item) => {
        const active = item.href === pathname
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
              active
                ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function UserCard({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar className="size-9">
        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {initials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  )
}

export function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  async function signOut() {
    setSigningOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      toast.success('You have been signed out.')
      router.push('/')
      router.refresh()
    } catch {
      toast.error('Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <Logo />
        </div>
        <NavLinks user={user} pathname={pathname} />
        <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
          <UserCard user={user} />
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 justify-start gap-1.5"
              render={<Link href="/" />}
            >
              <ExternalLink aria-hidden="true" />
              Public site
            </Button>
            <ModeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={signOut}
              disabled={signingOut}
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={<Button variant="ghost" size="icon" aria-label="Open dashboard navigation" />}
              >
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="w-[86vw] max-w-xs gap-0 bg-sidebar p-0">
                <SheetHeader className="border-b border-sidebar-border px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <LogoMark className="size-7 rounded-lg" />
                    {ROLE_LABELS[user.role]} workspace
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigate your CareSync {ROLE_LABELS[user.role]?.toLowerCase()} dashboard.
                  </SheetDescription>
                </SheetHeader>
                <div className="flex flex-1 flex-col overflow-y-auto pt-2">
                  <NavLinks user={user} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                  <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
                    <UserCard user={user} />
                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="sm" className="flex-1 gap-1.5" render={<Link href="/" />}>
                        <ExternalLink aria-hidden="true" />
                        Public site
                      </Button>
                      <ModeToggle />
                      <Button variant="ghost" size="icon" aria-label="Sign out" onClick={signOut} disabled={signingOut}>
                        <LogOut />
                      </Button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <Logo compact />
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>
          <Avatar className="size-8">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="text-[11px] font-semibold">{initials(user.name)}</AvatarFallback>
          </Avatar>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
