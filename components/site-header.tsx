'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Logo } from '@/components/logo'
import { ModeToggle } from '@/components/mode-toggle'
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { NAV_LINKS, ROLE_LABELS, dashboardPath } from '@/lib/constants'
import { initials } from '@/lib/format'
import type { SessionUser } from '@/lib/types'

export function SiteHeader({ user }: { user: SessionUser | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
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

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl transition-shadow',
        scrolled && 'shadow-[0_8px_30px_-18px_rgba(8,35,70,0.35)]'
      )}
    >
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive(link.href)
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                link.href === '/ai-assistant' && 'text-teal hover:text-teal'
              )}
            >
              {link.href === '/ai-assistant' && <Sparkles className="size-3.5" aria-hidden="true" />}
              {link.href === '/ai-assistant' ? 'AI Assistant' : link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ModeToggle className="hidden sm:inline-flex" />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm" className="h-9 gap-2 pl-1.5 pr-2.5" aria-label="Account menu" />
                }
              >
                <Avatar className="size-6">
                  {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                  <AvatarFallback className="text-[10px] font-semibold">{initials(user.name)}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate sm:inline">{user.name.split(' ')[0]}</span>
                <ChevronDown aria-hidden="true" data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-foreground">{user.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => router.push(dashboardPath(user.role))}>
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/profile')}>
                    <UserRound aria-hidden="true" />
                    My profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/specialists')}>
                    <ShieldCheck aria-hidden="true" />
                    Find specialists
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={signOut} disabled={signingOut} variant="destructive">
                    <LogOut aria-hidden="true" />
                    {signingOut ? 'Signing out…' : 'Sign out'}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button variant="ghost" size="sm" className="h-9 px-3" render={<Link href="/login" />}>
                Sign in
              </Button>
              <Button size="sm" className="h-9 px-3.5" render={<Link href="/register" />}>
                Get started
              </Button>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation menu" />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm gap-0 p-0">
              <SheetHeader className="border-b border-border px-5 py-4 text-left">
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription className="sr-only">Navigate CareSync and manage your account.</SheetDescription>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive(link.href) ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/70'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2 border-t border-border px-5 py-4">
                <div className="mb-1 flex items-center justify-between sm:hidden">
                  <span className="text-sm text-muted-foreground">Appearance</span>
                  <ModeToggle />
                </div>
                {user ? (
                  <>
                    <div className="flex items-center gap-2 rounded-lg bg-muted/60 p-3">
                      <Avatar className="size-9">
                        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                        <AvatarFallback className="text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <Badge variant="secondary" className="mt-0.5 text-[10px]">
                          {ROLE_LABELS[user.role] ?? user.role}
                        </Badge>
                      </div>
                    </div>
                    <Button className="w-full" render={<Link href={dashboardPath(user.role)} />}>
                      Go to dashboard
                    </Button>
                    <Button variant="outline" className="w-full" render={<Link href="/profile" />}>
                      My profile
                    </Button>
                    <Button variant="ghost" className="w-full" onClick={signOut} disabled={signingOut}>
                      {signingOut ? 'Signing out…' : 'Sign out'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button className="w-full" render={<Link href="/register" />}>
                      Create account
                    </Button>
                    <Button variant="outline" className="w-full" render={<Link href="/login" />}>
                      Sign in
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
