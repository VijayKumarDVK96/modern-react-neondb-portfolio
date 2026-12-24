import { useSyncExternalStore } from 'react'

const TOKEN_STORAGE_KEY = 'portfolio_admin_token'
const USER_STORAGE_KEY = 'portfolio_admin_user'

export type AdminUser = {
  id: number | string
  email: string
  role: 'admin'
}

type SessionData = {
  user: AdminUser
  token: string
}

export type SessionState = {
  data: SessionData | null
  isPending: boolean
}

const listeners = new Set<() => void>()
let cachedRawToken: string | null | undefined
let cachedSession: SessionData | null = null

function notify() {
  cachedRawToken = undefined
  for (const listener of listeners) listener()
}

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = atob(base64)
    const payload = JSON.parse(json) as { exp?: number }
    if (typeof payload.exp !== 'number') return false
    return Date.now() >= payload.exp * 1000
  } catch {
    return true
  }
}

export function getStoredAdminToken(): string | null {
  if (typeof window === 'undefined') return null
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY)
  if (!token) return null
  if (isTokenExpired(token)) {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
  return token
}

function readSnapshot(): SessionData | null {
  if (typeof window === 'undefined') return null
  const token = getStoredAdminToken()
  if (token === cachedRawToken) return cachedSession

  cachedRawToken = token
  if (!token) {
    cachedSession = null
    return null
  }

  try {
    const rawUser = window.localStorage.getItem(USER_STORAGE_KEY)
    const user = rawUser ? (JSON.parse(rawUser) as AdminUser) : null
    if (!user || !user.email) {
      cachedSession = null
      return null
    }
    cachedSession = { user, token }
    return cachedSession
  } catch {
    cachedSession = null
    return null
  }
}

export function setAdminSession(token: string, user: AdminUser): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  notify()
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  window.localStorage.removeItem(USER_STORAGE_KEY)
  notify()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (typeof window === 'undefined') return () => listeners.delete(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === TOKEN_STORAGE_KEY || e.key === USER_STORAGE_KEY) notify()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSession(): SessionState {
  const data = useSyncExternalStore(subscribe, readSnapshot, () => null)
  return { data, isPending: false }
}
