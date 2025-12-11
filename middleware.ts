import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    const session = request.cookies.get('admin-session')

    // Allow login page and API routes
    if (
      pathname === '/admin/login' ||
      pathname.startsWith('/admin/api/')
    ) {
      // If already logged in and trying to access login page, redirect to dashboard
      if (pathname === '/admin/login' && session?.value) {
        return NextResponse.redirect(new URL('/admin', request.url))
      }
      return NextResponse.next()
    }

    // Check authentication for all other admin routes
    // Simply check if session cookie exists (value validation happens server-side)
    if (!session?.value) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}
