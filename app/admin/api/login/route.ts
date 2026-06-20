import { NextRequest, NextResponse } from 'next/server'
import { verifyPassword, createSession, isAuthenticated } from '@/lib/auth'

export async function HEAD() {
  if (await isAuthenticated()) {
    return new NextResponse(null, { status: 200 })
  }
  return new NextResponse(null, { status: 401 })
}

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      )
    }

    const isValid = await verifyPassword(password)

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      )
    }

    await createSession()

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
