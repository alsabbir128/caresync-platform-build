import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'caresync_session'

/**
 * Lightweight edge guard: bounces visitors without a session cookie to the login page.
 * Real authorization (signature, role and account status) is always re-verified server-side
 * in the dashboard layouts and every API route.
 */
export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value)
  if (!hasSession) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile'],
}
