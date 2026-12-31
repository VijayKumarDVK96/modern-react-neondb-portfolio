/**
 * Client for the Neon Function backend.
 *
 * The app is a client-only Vite SPA, so the browser calls the Function
 * directly. `VITE_NEON_API_URL` is the branch's Function base URL.
 */
import { getStoredAdminToken, type AdminUser } from './auth'

const BASE_URL = (import.meta.env.VITE_NEON_API_URL ?? '').replace(/\/+$/, '')

/**
 * Resolve relative `/api/public/assets/...` or `/public/assets/...` URLs
 * returned by the Neon Function against `VITE_NEON_API_URL` so `<img>` tags
 * load directly from the Function even when the SPA is hosted separately.
 */
export function resolveAssetUrl(url: string | null | undefined): string | null {
  if (!url) return url ?? null
  if (url.startsWith('/api/public/assets/')) {
    return `${BASE_URL}/public/assets/${url.slice('/api/public/assets/'.length)}`
  }
  if (url.startsWith('/public/assets/')) {
    return `${BASE_URL}${url}`
  }
  return url
}

function normalizeProject<T extends { image: string | null; images?: string[] | null }>(p: T): T {
  return {
    ...p,
    image: resolveAssetUrl(p.image),
    images: Array.isArray(p.images)
      ? p.images.map((u) => resolveAssetUrl(u) ?? u)
      : p.images,
  }
}

export type Project = {
  id: number
  title: string
  description: string
  longDescription: string[]
  tech: string[]
  repoUrl: string | null
  liveUrl: string | null
  featured: boolean
  active?: boolean
  image: string | null
  images?: string[]
  category: string | null
  order: number
  createdAt: string
}

export type Asset = {
  id: number
  bucket: string
  key: string
  contentType: string
  size: number
  uploadedBy: string | null
  createdAt: string
  url: string
  presentInBucket: boolean
}

export type Specialization = {
  id: number
  title: string
  description: string
  icon: string
  color: string
  order: number
  createdAt: string
}

export type Education = {
  id: number
  degree: string
  institution: string
  location: string | null
  fromDate?: string | null
  toDate?: string | null
  period: string
  description?: string | null
  highlights: string[]
  order: number
  createdAt: string
}

export type Experience = {
  id: number
  role: string
  company: string
  location: string | null
  fromDate?: string | null
  toDate?: string | null
  period: string
  type: string | null
  description?: string | null
  highlights: string[]
  technologies: string[]
  order: number
  createdAt: string
}

export type SkillCategory = {
  id: number
  slug: string
  label: string
  order: number
  createdAt: string
}

export type Skill = {
  id: number
  category: string
  name: string
  level: number
  icon: string
  image?: string | null
  color: string
  order: number
  createdAt: string
}

export type Certification = {
  id: number
  name: string
  issuer: string
  date: string
  expiry: string | null
  credentialId: string | null
  url: string
  image?: string | null
  order: number
  createdAt: string
}

export type Profile = {
  id: number
  name: string
  title: string
  tagline: string
  email: string
  phone: string | null
  location: string | null
  website: string | null
  github: string | null
  linkedin: string | null
  twitter: string | null
  instagram: string | null
  summary: string
  avatar: string | null
  updatedAt: string
}

export type Contact = {
  id: number
  name?: string | null
  dateOfBirth?: string | null
  dateOfJoining?: string | null
  email: string
  phone: string | null
  location: string | null
  availability: string | null
  preferredContact: string | null
  responseTime: string | null
  github: string | null
  linkedin: string | null
  twitter: string | null
  website: string | null
  updatedAt: string
}

export type SendMessageResponse = {
  emailSent: boolean
  emailError: string | null
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/**
 * Mint a short-lived Managed Auth JWT and attach it to the request.
 *
 * The Function is a public HTTPS URL, so it authenticates the caller itself.
 * A valid token is not permission to read another user's rows — the Function
 * enforces ownership on top of this check.
 *
 * The React adapter returns the JWT at `data.session.token`, while the
 * vanilla client returns it at `data.token`. The published type only
 * describes the latter, so the session path is read through a narrow cast.
 */
async function authHeaders(): Promise<Record<string, string>> {
  const token = getStoredAdminToken()
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

async function jsonRequest<T>(
  path: string,
  method: 'POST' | 'PATCH' | 'PUT',
  input: unknown,
  auth = true,
): Promise<T> {
  return request<T>(path, {
    method,
    auth,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
}

async function request<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = init

  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  }
  if (auth) Object.assign(finalHeaders, await authHeaders())

  const res = await fetch(`${BASE_URL}${path}`, { ...rest, headers: finalHeaders })

  const text = await res.text()
  let body: { error?: string } | null = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = { error: text }
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`)
  }
  return body as T
}

export const api = {
  health: () => request<{ ok: boolean; service: string; branch: string | null }>('/health', { auth: false }),

  // Auth (no registration)
  login: (input: { email: string; password: string }) =>
    jsonRequest<{ token: string; user: AdminUser }>('/auth/login', 'POST', input, false),

  me: () => request<{ user: AdminUser }>('/auth/me'),

  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    jsonRequest<{ updated: boolean }>('/auth/password', 'PATCH', input),

    // Projects
  listProjects: async (options?: { includeInactive?: boolean }) => {
    const rows = await request<Project[]>(
      options?.includeInactive ? '/projects?includeInactive=true' : '/projects',
      { auth: false },
    )
    return rows.map(normalizeProject)
  },

  getProject: async (id: number) => {
    const row = await request<Project>(`/projects/${id}`, { auth: false })
    return normalizeProject(row)
  },

  createProject: (input: {
    title: string
    description?: string
    longDescription?: string[]
    tech?: string[]
    repoUrl?: string
    liveUrl?: string
    featured?: boolean
    active?: boolean
    image?: string
    images?: string[]
    category?: string
    order?: number
  }) =>
    request<Project>('/projects', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateProject: (id: number, input: {
    title?: string | null
    description?: string | null
    longDescription?: string[] | null
    tech?: string[] | null
    repoUrl?: string | null
    liveUrl?: string | null
    featured?: boolean | null
    active?: boolean | null
    image?: string | null
    images?: string[] | null
    category?: string | null
    order?: number | null
  }) =>
    request<Project>(`/projects/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteProject: (id: number) =>
    request<void>(`/projects/${id}`, {
      method: 'DELETE',
    }),

  // Profile
  getProfile: async () => {
    const row = await request<Profile>('/profile', { auth: false })
    return { ...row, avatar: resolveAssetUrl(row.avatar) }
  },

  updateProfile: (input: {
    name?: string
    title?: string
    tagline?: string
    email?: string
    phone?: string | null
    location?: string | null
    website?: string | null
    github?: string | null
    linkedin?: string | null
    twitter?: string | null
    instagram?: string | null
    summary?: string
    avatar?: string | null
  }) =>
    request<Profile>('/profile', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  // Specializations
  listSpecializations: () => request<Specialization[]>('/specializations', { auth: false }),

  getSpecialization: (id: number) => request<Specialization>(`/specializations/${id}`, { auth: false }),

  createSpecialization: (input: Partial<Specialization>) =>
    request<Specialization>('/specializations', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateSpecialization: (id: number, input: Partial<Specialization>) =>
    request<Specialization>(`/specializations/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteSpecialization: (id: number) =>
    request<void>(`/specializations/${id}`, {
      method: 'DELETE',
    }),

  // Education
  listEducation: () => request<Education[]>('/education', { auth: false }),

  createEducation: (input: Partial<Education>) =>
    request<Education>('/education', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateEducation: (id: number, input: Partial<Education>) =>
    request<Education>(`/education/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteEducation: (id: number) =>
    request<void>(`/education/${id}`, {
      method: 'DELETE',
    }),

  // Experience
  listExperience: () => request<Experience[]>('/experience', { auth: false }),

  createExperience: (input: Partial<Experience>) =>
    request<Experience>('/experience', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateExperience: (id: number, input: Partial<Experience>) =>
    request<Experience>(`/experience/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteExperience: (id: number) =>
    request<void>(`/experience/${id}`, {
      method: 'DELETE',
    }),

  // Skill Categories
  listSkillCategories: () => request<SkillCategory[]>('/skill-categories', { auth: false }),

  createSkillCategory: (input: { label: string; slug?: string; order?: number }) =>
    jsonRequest<SkillCategory>('/skill-categories', 'POST', input),

  updateSkillCategory: (id: number, input: { label?: string; order?: number }) =>
    jsonRequest<SkillCategory>(`/skill-categories/${id}`, 'PATCH', input),

  deleteSkillCategory: (id: number) =>
    request<void>(`/skill-categories/${id}`, {
      method: 'DELETE',
    }),

  // Skills
  listSkills: async () => {
    const rows = await request<Skill[]>('/skills', { auth: false })
    return rows.map((r) => ({ ...r, image: resolveAssetUrl(r.image) }))
  },

  createSkill: (input: Partial<Skill>) =>
    request<Skill>('/skills', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateSkill: (id: number, input: Partial<Skill>) =>
    request<Skill>(`/skills/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteSkill: (id: number) =>
    request<void>(`/skills/${id}`, {
      method: 'DELETE',
    }),

  // Certifications
  listCertifications: async () => {
    const rows = await request<Certification[]>('/certifications', { auth: false })
    return rows.map((r) => ({ ...r, image: resolveAssetUrl(r.image) }))
  },

  createCertification: (input: Partial<Certification>) =>
    request<Certification>('/certifications', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  updateCertification: (id: number, input: Partial<Certification>) =>
    request<Certification>(`/certifications/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),

  deleteCertification: (id: number) =>
    request<void>(`/certifications/${id}`, {
      method: 'DELETE',
    }),

  // Contact
  getContact: () => request<Contact>('/contact', { auth: false }),

  updateContact: (input: Partial<Omit<Contact, 'id' | 'updatedAt'>>) =>
    jsonRequest<Contact>('/contact', 'POST', input),

  // Assets
  listAssets: async () => {
    const rows = await request<Asset[]>('/assets')
    return rows.map((r) => ({ ...r, url: resolveAssetUrl(r.url) ?? r.url }))
  },

  uploadAsset: async (file: File) => {
    const form = new FormData()
    form.append('file', file)
    const row = await request<Asset>('/assets', { method: 'POST', body: form })
    return { ...row, url: resolveAssetUrl(row.url) ?? row.url }
  },

  deleteAsset: (key: string) =>
    request<{ deleted: string }>(`/assets/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    }),

  // Contact mail
  sendMessage: (input: { name: string; email: string; message: string }) =>
    jsonRequest<SendMessageResponse>('/messages', 'POST', input, false),
}
