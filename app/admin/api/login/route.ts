import { NextRequest, NextResponse } from 'next/server'
import { createSession, validatePassword } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    console.log('Login attempt received')
    console.log('Password provided:', password ? '***' : 'empty')
    console.log('ENV ADMIN_PASSWORD set:', !!process.env.ADMIN_PASSWORD)

    if (!validatePassword(password)) {
      console.log('Password validation failed')
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }

    console.log('Password validation successful, creating session...')
    await createSession()
    console.log('Session created successfully')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
