import bcrypt from 'bcryptjs'

// Default admin password (you can change this via environment variable)
const DEFAULT_PASSWORD = 'admin123'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD
const SESSION_COOKIE = 'admin-session'
const SESSION_VALUE = 'valid'
const SESSION_MAX_AGE = 24 * 60 * 60 // 24 hours in seconds

// Pre-computed hash for default password "admin123"
const DEFAULT_HASH = '$2b$10$1dQfHWMrD8ZRdv7mSNZ7b.0CZT35Hf15VDnPi11RPpOfP4MZ9v3ii'

let hashedPassword: string | null = null

async function getHashedPassword(): Promise<string> {
  if (!hashedPassword) {
    if (ADMIN_PASSWORD === DEFAULT_PASSWORD) {
      hashedPassword = DEFAULT_HASH
    } else {
      hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10)
    }
  }
  return hashedPassword
}

export async function verifyPassword(password: string): Promise<boolean> {
  const hash = await getHashedPassword()
  return bcrypt.compare(password, hash)
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function createSession(): Promise<void> {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, SESSION_VALUE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/'
  })
}

export async function deleteSession(): Promise<void> {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

export async function isAuthenticated(): Promise<boolean> {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE)
  return session?.value === SESSION_VALUE
}
