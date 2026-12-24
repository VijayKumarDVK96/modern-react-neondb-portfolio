import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { SignJWT, createRemoteJWKSet, jwtVerify } from 'jose'

export const DEFAULT_ADMIN_EMAIL = 'vijay.dvk96@gmail.com'
export const DEFAULT_ADMIN_PASSWORD = '1TqP8*IX2#'

const TOKEN_ISSUER = 'portfolio-admin'
const TOKEN_AUDIENCE = 'portfolio-admin-api'
const TOKEN_TTL = '7d'

function getJwtSecret(): Uint8Array {
  const explicit = process.env.ADMIN_JWT_SECRET
  if (explicit && explicit.length >= 16) {
    return new TextEncoder().encode(explicit)
  }
  const seed = process.env.DATABASE_URL ?? process.env.NEON_AUTH_BASE_URL ?? 'portfolio-local-secret'
  const derived = createHmac('sha256', 'portfolio-admin-jwt-key').update(seed).digest()
  return new Uint8Array(derived)
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  if (!salt || !keyHex) return false

  try {
    const keyBuffer = Buffer.from(keyHex, 'hex')
    const derived = scryptSync(password, salt, 64)
    if (keyBuffer.length !== derived.length) return false
    return timingSafeEqual(keyBuffer, derived)
  } catch {
    return false
  }
}

export type AuthenticatedUser = {
  id: string
  email: string | null
  role: 'admin'
}

export async function signAdminToken(user: {
  id: number
  email: string
  role: string
}): Promise<string> {
  return new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(getJwtSecret())
}

const jwks = createRemoteJWKSet(
  new URL(process.env.NEON_AUTH_JWKS_URL ?? 'https://invalid.local/jwks'),
)
const managedIssuer = new URL(
  process.env.NEON_AUTH_BASE_URL ?? 'https://invalid.local',
).origin

export async function authenticate(
  request: Request,
): Promise<AuthenticatedUser | null> {
  const header = request.headers.get('authorization')
  if (!header?.toLowerCase().startsWith('bearer ')) return null
  const token = header.slice(7).trim()
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
    })
    if (!payload.sub || payload.role !== 'admin') return null
    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      role: 'admin',
    }
  } catch {
    // Fallback to Neon Managed Auth JWT if configured, restricted to admin email
    if (!process.env.NEON_AUTH_JWKS_URL) return null
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer: managedIssuer })
      const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : null
      if (!payload.sub || email !== DEFAULT_ADMIN_EMAIL) return null
      return {
        id: payload.sub,
        email,
        role: 'admin',
      }
    } catch {
      return null
    }
  }
}
