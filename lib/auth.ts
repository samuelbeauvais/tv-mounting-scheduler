import { cookies } from 'next/headers'

const SESSION_COOKIE_NAME = 'admin-session'
const SESSION_SECRET = process.env.ADMIN_PASSWORD || ''
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours

export async function createSession() {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, SESSION_SECRET, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

export async function validateSession(): Promise<boolean> {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE_NAME)
  return session?.value === SESSION_SECRET
}

export async function destroySession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export function validatePassword(password: string): boolean {
  return password === process.env.ADMIN_PASSWORD
}
