import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { asc, desc, eq } from 'drizzle-orm'
import { db, schema } from './db'
import { buildContactEmailHtml } from './emailTemplate'
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  authenticate,
  hashPassword,
  signAdminToken,
  verifyPassword,
  type AuthenticatedUser,
} from './auth'
import {
  BUCKET,
  deleteObject,
  getObject,
  listObjects,
  putObject,
} from './storage'

const app = new Hono()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

function formatPeriod(fromDate?: string | null, toDate?: string | null, fallback?: string | null): string {
  const from = fromDate?.trim()
  const to = toDate?.trim()
  if (from) return `${from} — ${to || 'Present'}`
  return fallback?.trim() ?? ''
}

async function ensureDefaultAdmin() {
  await db
    .insert(schema.adminUsers)
    .values({
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      role: 'admin',
    })
    .onConflictDoNothing({ target: schema.adminUsers.email })
}

async function requireAdmin(request: Request): Promise<AuthenticatedUser | null> {
  return authenticate(request)
}

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['authorization', 'content-type'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
)

app.get('/health', (c) =>
  c.json({
    ok: true,
    service: 'portfolio-api',
    branch: process.env.NEON_BRANCH ?? null,
  }),
)

/** Public: admin sign-in (no registration endpoint). */
app.post('/auth/login', async (c) => {
  const body = await c.req
    .json<{ email?: string; password?: string }>()
    .catch(() => null)

  const email = body?.email?.trim().toLowerCase() ?? ''
  const password = body?.password ?? ''

  if (!email || !EMAIL_RE.test(email)) {
    return c.json({ error: 'Please enter a valid email address.' }, 400)
  }
  if (!password || password.length < 8) {
    return c.json({ error: 'Password must be at least 8 characters.' }, 400)
  }

  await ensureDefaultAdmin()

  const [admin] = await db
    .select()
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, email))
    .limit(1)

  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    return c.json({ error: 'Invalid email or password.' }, 401)
  }

  const token = await signAdminToken(admin)
  return c.json({
    token,
    user: {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    },
  })
})

/** Auth required: verify current admin session. */
app.get('/auth/me', async (c) => {
  const user = await requireAdmin(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  return c.json({ user })
})

/** Auth required: change admin password. */
app.patch('/auth/password', async (c) => {
  const user = await requireAdmin(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req
    .json<{ currentPassword?: string; newPassword?: string }>()
    .catch(() => null)

  const currentPassword = body?.currentPassword ?? ''
  const newPassword = body?.newPassword ?? ''

  if (!currentPassword) {
    return c.json({ error: 'Current password is required.' }, 400)
  }
  if (newPassword.length < 8) {
    return c.json({ error: 'New password must be at least 8 characters.' }, 400)
  }

  const email = (user.email ?? DEFAULT_ADMIN_EMAIL).toLowerCase()
  const [admin] = await db
    .select()
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, email))
    .limit(1)

  if (!admin || !verifyPassword(currentPassword, admin.passwordHash)) {
    return c.json({ error: 'Current password is incorrect.' }, 401)
  }

  await db
    .update(schema.adminUsers)
    .set({
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date(),
    })
    .where(eq(schema.adminUsers.id, admin.id))

  return c.json({ updated: true })
})

function extractStorageKey(value: string | null | undefined): string | null {
  if (!value) return null
  if (value.startsWith('/api/public/assets/')) {
    return decodeURIComponent(value.slice('/api/public/assets/'.length))
  }
  try {
    const u = new URL(value)
    const prefix = `/${BUCKET}/`
    const idx = u.pathname.indexOf(prefix)
    if (idx !== -1) {
      const key = decodeURIComponent(u.pathname.slice(idx + prefix.length))
      if (key.startsWith('uploads/')) return key
    }
  } catch {
    // Not a full URL
  }
  return null
}

function normalizeAssetUrl(value: string | null | undefined): string | null {
  if (!value) return value ?? null
  const key = extractStorageKey(value)
  if (!key) return value
  return `/api/public/assets/${key}`
}

function normalizeProjectImages<T extends { image: string | null; images?: string[] | null }>(row: T): T {
  const image = normalizeAssetUrl(row.image)
  const images = Array.isArray(row.images)
    ? row.images.map((url) => normalizeAssetUrl(url) ?? url).filter(Boolean)
    : row.images
  return { ...row, image, images }
}

/** Public: list portfolio projects. */
app.get('/projects', async (c) => {
  const includeInactive = c.req.query('includeInactive') === 'true'
  const query = db.select().from(schema.projects)
  const rows = includeInactive
    ? await query.orderBy(desc(schema.projects.order), asc(schema.projects.id))
    : await query
        .where(eq(schema.projects.active, true))
        .orderBy(desc(schema.projects.order), asc(schema.projects.id))
  return c.json(rows.map(normalizeProjectImages))
})

/** Public: read one project. */
app.get('/projects/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const [row] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, id))
    .limit(1)

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(normalizeProjectImages(row))
})

/** Auth required: create a project owned by the caller. */
app.post('/projects', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    title?: string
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
  }>()

  const title = body.title?.trim()
  if (!title) return c.json({ error: 'title is required' }, 400)

  const [row] = await db
    .insert(schema.projects)
    .values({
      title,
      description: body.description ?? '',
      longDescription: body.longDescription ?? [],
      tech: body.tech ?? [],
      repoUrl: body.repoUrl ?? null,
      liveUrl: body.liveUrl ?? null,
      featured: body.featured ?? false,
      active: body.active ?? true,
      image: normalizeAssetUrl(body.image) ?? null,
      images: Array.isArray(body.images)
        ? body.images.map((url) => normalizeAssetUrl(url) ?? url)
        : [],
      category: body.category ?? null,
      order: body.order ?? 0,
    })
    .returning()

  return c.json(normalizeProjectImages(row), 201)
})

/** Auth required: update a project. */
app.patch('/projects/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    title: string
    description: string
    longDescription: string[]
    tech: string[]
    repoUrl: string | null
    liveUrl: string | null
    featured: boolean
    active: boolean
    image: string | null
    images: string[]
    category: string | null
    order: number
  }>>()

  const [row] = await db
    .update(schema.projects)
    .set({
      title: body.title,
      description: body.description,
      longDescription: body.longDescription,
      tech: body.tech,
      repoUrl: body.repoUrl,
      liveUrl: body.liveUrl,
      featured: body.featured,
      active: body.active,
      image: body.image !== undefined ? normalizeAssetUrl(body.image) : undefined,
      images: Array.isArray(body.images)
        ? body.images.map((url) => normalizeAssetUrl(url) ?? url)
        : body.images,
      category: body.category,
      order: body.order,
    })
    .where(eq(schema.projects.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(normalizeProjectImages(row))
})

/** Auth required: delete a project. */
app.delete('/projects/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.projects).where(eq(schema.projects.id, id))
  return c.json({ deleted: id })
})

/** Auth required: upload an object to Neon Object Storage. */
app.post('/assets', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req
    .parseBody()
    .catch(() => null)

  const file = body?.['file']
  if (!(file instanceof File)) {
    return c.json({ error: 'file field is required' }, 400)
  }

  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
    return c.json({ error: 'Only PNG, JPEG, WebP, GIF, or SVG images are allowed.' }, 400)
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
    return c.json({ error: 'Image size must be between 1 byte and 5 MB.' }, 400)
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  // Versioned key: a cached object is only as fresh as its key, so each write
  // gets a new one rather than overwriting an existing object.
  const key = `uploads/${user.id}/${Date.now()}-${safeName}`

  await putObject(key, bytes, file.type || 'application/octet-stream')

  const [row] = await db
    .insert(schema.assets)
    .values({
      bucket: BUCKET,
      key,
      contentType: file.type || 'application/octet-stream',
      size: bytes.byteLength,
      uploadedBy: user.id,
    })
    .returning()

  return c.json({ ...row, url: `/api/public/assets/${key}` }, 201)
})

/** Public: stream uploaded asset bytes directly with long-term caching. */
app.get('/public/assets/*', async (c) => {
  const rawPath = c.req.path.replace(/^\/(?:api\/)?public\/assets\//, '')
  const key = decodeURIComponent(rawPath)
  if (!key.startsWith('uploads/')) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  const bytes = await getObject(key).catch(() => null)
  if (!bytes) return c.json({ error: 'Not found' }, 404)

  const [meta] = await db
    .select({ contentType: schema.assets.contentType })
    .from(schema.assets)
    .where(eq(schema.assets.key, key))
    .limit(1)

  return c.body(bytes as unknown as ArrayBuffer, 200, {
    'Content-Type': meta?.contentType ?? 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable',
  })
})

/** Auth required: list stored assets with permanent public URLs. */
app.get('/assets', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const rows = await db
    .select()
    .from(schema.assets)
    .orderBy(desc(schema.assets.createdAt))

  const objects = await listObjects(`uploads/${user.id}/`)
  const objectKeys = new Set(objects.map((o) => o.Key))

  const withUrls = rows.map((row) => ({
    ...row,
    url: `/api/public/assets/${row.key}`,
    presentInBucket: objectKeys.has(row.key),
  }))

  return c.json(withUrls)
})

/** Auth required: download an asset's bytes. */
app.get('/assets/:key', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const key = decodeURIComponent(c.req.param('key'))
  if (!key.startsWith(`uploads/${user.id}/`)) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  const bytes = await getObject(key)
  if (!bytes) return c.json({ error: 'Not found' }, 404)

  const [meta] = await db
    .select()
    .from(schema.assets)
    .where(eq(schema.assets.key, key))
    .limit(1)

  return c.body(bytes as unknown as ArrayBuffer, 200, {
    'Content-Type': meta?.contentType ?? 'application/octet-stream',
  })
})

/** Auth required: delete an asset (row + object). */
app.delete('/assets/:key', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const key = decodeURIComponent(c.req.param('key'))
  if (!key.startsWith(`uploads/${user.id}/`)) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  await deleteObject(key)
  await db.delete(schema.assets).where(eq(schema.assets.key, key))

  return c.json({ deleted: key })
})

/** Public: get profile. */
app.get('/profile', async (c) => {
  const [row] = await db
    .select()
    .from(schema.profile)
    .limit(1)

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json({ ...row, avatar: normalizeAssetUrl(row.avatar) })
})

/** Auth required: update profile. */
app.patch('/profile', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json()

  const [row] = await db
    .update(schema.profile)
    .set({
      name: body.name,
      title: body.title,
      tagline: body.tagline,
      email: body.email,
      phone: body.phone,
      location: body.location,
      website: body.website,
      github: body.github,
      linkedin: body.linkedin,
      twitter: body.twitter,
      instagram: body.instagram,
      summary: body.summary,
      avatar: body.avatar,
      updatedAt: new Date(),
    })
    .where(eq(schema.profile.id, 1))
    .returning()

  return c.json(row)
})

/** Public: list specializations. */
app.get('/specializations', async (c) => {
  const rows = await db
    .select()
    .from(schema.specializations)
    .orderBy(schema.specializations.order, asc(schema.specializations.id))
  return c.json(rows)
})

/** Public: get one specialization. */
app.get('/specializations/:id', async (c) => {
  const id = Number(c.req.param('id'))

  const [row] = await db
    .select()
    .from(schema.specializations)
    .where(eq(schema.specializations.id, id))
    .limit(1)

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: create a specialization. */
app.post('/specializations', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    title?: string
    description?: string
    icon?: string
    color?: string
    order?: number
  }>()

  const title = body.title?.trim()
  if (!title) return c.json({ error: 'title is required' }, 400)

  const [row] = await db
    .insert(schema.specializations)
    .values({
      title,
      description: body.description ?? '',
      icon: body.icon ?? 'FaStar',
      color: body.color ?? '#38BDF8',
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update a specialization. */
app.patch('/specializations/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    title: string
    description: string
    icon: string
    color: string
    order: number
  }>>()

  const [row] = await db
    .update(schema.specializations)
    .set({
      title: body.title,
      description: body.description,
      icon: body.icon,
      color: body.color,
      order: body.order,
    })
    .where(eq(schema.specializations.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete a specialization. */
app.delete('/specializations/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.specializations).where(eq(schema.specializations.id, id))
  return c.json({ deleted: id })
})

/** Public: list education entries. */
app.get('/education', async (c) => {
  const rows = await db
    .select()
    .from(schema.education)
    .orderBy(schema.education.order, asc(schema.education.id))
  return c.json(rows)
})

/** Auth required: create an education entry. */
app.post('/education', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    degree?: string
    institution?: string
    location?: string
    fromDate?: string
    toDate?: string
    period?: string
    description?: string
    highlights?: string[]
    order?: number
  }>()

  const degree = body.degree?.trim()
  const institution = body.institution?.trim()
  if (!degree) return c.json({ error: 'degree is required' }, 400)
  if (!institution) return c.json({ error: 'institution is required' }, 400)

  const fromDate = body.fromDate?.trim() || null
  const toDate = body.toDate?.trim() || null
  const period = formatPeriod(fromDate, toDate, body.period)
  if (!period) return c.json({ error: 'fromDate or period is required' }, 400)

  const description = body.description?.trim() ?? null
  const highlights =
    body.highlights && body.highlights.length > 0
      ? body.highlights
      : description
        ? description.split('\n').map((s) => s.trim()).filter(Boolean)
        : []

  const [row] = await db
    .insert(schema.education)
    .values({
      degree,
      institution,
      location: body.location?.trim() || null,
      fromDate,
      toDate,
      period,
      description,
      highlights,
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update an education entry. */
app.patch('/education/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    degree: string
    institution: string
    location: string | null
    fromDate: string | null
    toDate: string | null
    period: string
    description: string | null
    highlights: string[]
    order: number
  }>>()

  const period =
    body.fromDate !== undefined || body.toDate !== undefined
      ? formatPeriod(body.fromDate, body.toDate, body.period)
      : body.period

  const highlights =
    body.highlights !== undefined
      ? body.highlights
      : body.description !== undefined
        ? (body.description ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
        : undefined

  const [row] = await db
    .update(schema.education)
    .set({
      degree: body.degree?.trim(),
      institution: body.institution?.trim(),
      location: body.location,
      fromDate: body.fromDate,
      toDate: body.toDate,
      period,
      description: body.description,
      highlights,
      order: body.order,
    })
    .where(eq(schema.education.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete an education entry. */
app.delete('/education/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.education).where(eq(schema.education.id, id))
  return c.json({ deleted: id })
})

/** Public: list experience entries. */
app.get('/experience', async (c) => {
  const rows = await db
    .select()
    .from(schema.experience)
    .orderBy(schema.experience.order, asc(schema.experience.id))
  return c.json(rows)
})

/** Auth required: create an experience entry. */
app.post('/experience', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    role?: string
    company?: string
    location?: string
    fromDate?: string
    toDate?: string
    period?: string
    type?: string
    description?: string
    highlights?: string[]
    technologies?: string[]
    order?: number
  }>()

  const role = body.role?.trim()
  const company = body.company?.trim()
  if (!role) return c.json({ error: 'position (role) is required' }, 400)
  if (!company) return c.json({ error: 'company is required' }, 400)

  const fromDate = body.fromDate?.trim() || null
  const toDate = body.toDate?.trim() || null
  const period = formatPeriod(fromDate, toDate, body.period)
  if (!period) return c.json({ error: 'fromDate or period is required' }, 400)

  const description = body.description?.trim() ?? null
  const highlights =
    body.highlights && body.highlights.length > 0
      ? body.highlights
      : description
        ? description.split('\n').map((s) => s.trim()).filter(Boolean)
        : []

  const [row] = await db
    .insert(schema.experience)
    .values({
      role,
      company,
      location: body.location?.trim() || null,
      fromDate,
      toDate,
      period,
      type: body.type?.trim() || null,
      description,
      highlights,
      technologies: body.technologies ?? [],
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update an experience entry. */
app.patch('/experience/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    role: string
    company: string
    location: string | null
    fromDate: string | null
    toDate: string | null
    period: string
    type: string | null
    description: string | null
    highlights: string[]
    technologies: string[]
    order: number
  }>>()

  const period =
    body.fromDate !== undefined || body.toDate !== undefined
      ? formatPeriod(body.fromDate, body.toDate, body.period)
      : body.period

  const highlights =
    body.highlights !== undefined
      ? body.highlights
      : body.description !== undefined
        ? (body.description ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
        : undefined

  const [row] = await db
    .update(schema.experience)
    .set({
      role: body.role?.trim(),
      company: body.company?.trim(),
      location: body.location,
      fromDate: body.fromDate,
      toDate: body.toDate,
      period,
      type: body.type,
      description: body.description,
      highlights,
      technologies: body.technologies,
      order: body.order,
    })
    .where(eq(schema.experience.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete an experience entry. */
app.delete('/experience/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.experience).where(eq(schema.experience.id, id))
  return c.json({ deleted: id })
})

const DEFAULT_SKILL_CATEGORIES = [
  { slug: 'languages', label: 'Languages', order: 0 },
  { slug: 'frontend', label: 'Frontend', order: 1 },
  { slug: 'backend', label: 'Backend', order: 2 },
  { slug: 'cloudDevops', label: 'Cloud & DevOps', order: 3 },
  { slug: 'testing', label: 'Testing', order: 4 },
  { slug: 'tools', label: 'Tools', order: 5 },
]

async function ensureDefaultSkillCategories() {
  for (const cat of DEFAULT_SKILL_CATEGORIES) {
    await db
      .insert(schema.skillCategories)
      .values(cat)
      .onConflictDoNothing({ target: schema.skillCategories.slug })
  }
}

/** Public: list skill categories. */
app.get('/skill-categories', async (c) => {
  await ensureDefaultSkillCategories()
  const rows = await db
    .select()
    .from(schema.skillCategories)
    .orderBy(schema.skillCategories.order, asc(schema.skillCategories.id))
  return c.json(rows)
})

/** Auth required: create a skill category. */
app.post('/skill-categories', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{ label?: string; slug?: string; order?: number }>()
  const label = body.label?.trim() ?? ''
  if (!label) return c.json({ error: 'Category name is required.' }, 400)

  const rawSlug = (body.slug?.trim() || label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!rawSlug) return c.json({ error: 'Valid category slug is required.' }, 400)

  const [existing] = await db
    .select()
    .from(schema.skillCategories)
    .where(eq(schema.skillCategories.slug, rawSlug))
    .limit(1)
  if (existing) return c.json({ error: 'Category already exists.' }, 409)

  const [row] = await db
    .insert(schema.skillCategories)
    .values({
      slug: rawSlug,
      label,
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update a skill category (and sync skills if slug changed). */
app.patch('/skill-categories/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{ label: string; order: number }>>()
  const label = body.label?.trim()
  if (body.label !== undefined && !label) {
    return c.json({ error: 'Category name is required.' }, 400)
  }

  const [row] = await db
    .update(schema.skillCategories)
    .set({
      label,
      order: body.order,
    })
    .where(eq(schema.skillCategories.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete a skill category. */
app.delete('/skill-categories/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const [cat] = await db
    .select()
    .from(schema.skillCategories)
    .where(eq(schema.skillCategories.id, id))
    .limit(1)
  if (!cat) return c.json({ error: 'Not found' }, 404)

  const assigned = await db
    .select({ id: schema.skills.id })
    .from(schema.skills)
    .where(eq(schema.skills.category, cat.slug))
    .limit(1)

  if (assigned.length > 0) {
    return c.json(
      { error: `Cannot delete "${cat.label}" while skills are assigned to it.` },
      409,
    )
  }

  await db.delete(schema.skillCategories).where(eq(schema.skillCategories.id, id))
  return c.json({ deleted: id })
})

/** Public: list skills. */
app.get('/skills', async (c) => {
  const rows = await db
    .select()
    .from(schema.skills)
    .orderBy(schema.skills.order, asc(schema.skills.id))
  return c.json(rows.map((r) => ({ ...r, image: normalizeAssetUrl(r.image) })))
})

/** Auth required: create a skill. */

/** Auth required: create a skill. */
app.post('/skills', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    category?: string
    name?: string
    level?: number
    icon?: string
    image?: string | null
    color?: string
    order?: number
  }>()

  const name = body.name?.trim()
  const category = body.category?.trim()
  if (!name) return c.json({ error: 'name is required' }, 400)
  if (!category) return c.json({ error: 'category is required' }, 400)

  const [row] = await db
    .insert(schema.skills)
    .values({
      category,
      name,
      level: body.level ?? 100,
      icon: body.icon?.trim() || 'FaCode',
      image: body.image?.trim() || null,
      color: body.color?.trim() || '#6366f1',
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update a skill. */
app.patch('/skills/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    category: string
    name: string
    level: number
    icon: string
    image: string | null
    color: string
    order: number
  }>>()

  const [row] = await db
    .update(schema.skills)
    .set({
      category: body.category?.trim(),
      name: body.name?.trim(),
      level: body.level,
      icon: body.icon,
      image: body.image,
      color: body.color,
      order: body.order,
    })
    .where(eq(schema.skills.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete a skill. */
app.delete('/skills/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.skills).where(eq(schema.skills.id, id))
  return c.json({ deleted: id })
})

/** Public: list certifications. */
app.get('/certifications', async (c) => {
  const rows = await db
    .select()
    .from(schema.certifications)
    .orderBy(schema.certifications.order, asc(schema.certifications.id))
  return c.json(rows.map((r) => ({ ...r, image: normalizeAssetUrl(r.image) })))
})

/** Auth required: create a certification. */

/** Auth required: create a certification. */
app.post('/certifications', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{
    name?: string
    issuer?: string
    date?: string
    expiry?: string
    credentialId?: string
    url?: string
    image?: string | null
    order?: number
  }>()

  const name = body.name?.trim()
  const issuer = body.issuer?.trim()
  const date = body.date?.trim()
  if (!name) return c.json({ error: 'name is required' }, 400)
  if (!issuer) return c.json({ error: 'provider (issuer) is required' }, 400)
  if (!date) return c.json({ error: 'year (date) is required' }, 400)
  if (body.url && !isValidHttpUrl(body.url)) {
    return c.json({ error: 'link must be a valid http(s) URL' }, 400)
  }

  const [row] = await db
    .insert(schema.certifications)
    .values({
      name,
      issuer,
      date,
      expiry: body.expiry?.trim() || null,
      credentialId: body.credentialId?.trim() || null,
      url: body.url?.trim() ?? '',
      image: body.image?.trim() || null,
      order: body.order ?? 0,
    })
    .returning()

  return c.json(row, 201)
})

/** Auth required: update a certification. */
app.patch('/certifications/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  const body = await c.req.json<Partial<{
    name: string
    issuer: string
    date: string
    expiry: string | null
    credentialId: string | null
    url: string
    image: string | null
    order: number
  }>>()

  if (body.url && !isValidHttpUrl(body.url)) {
    return c.json({ error: 'link must be a valid http(s) URL' }, 400)
  }

  const [row] = await db
    .update(schema.certifications)
    .set({
      name: body.name?.trim(),
      issuer: body.issuer?.trim(),
      date: body.date?.trim(),
      expiry: body.expiry,
      credentialId: body.credentialId,
      url: body.url?.trim(),
      image: body.image,
      order: body.order,
    })
    .where(eq(schema.certifications.id, id))
    .returning()

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

/** Auth required: delete a certification. */
app.delete('/certifications/:id', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400)

  await db.delete(schema.certifications).where(eq(schema.certifications.id, id))
  return c.json({ deleted: id })
})

async function upsertContact(body: Record<string, unknown>) {
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  if (!email || !EMAIL_RE.test(email)) {
    return { error: 'A valid email address is required.' as const }
  }

  for (const urlField of ['github', 'linkedin', 'twitter', 'website'] as const) {
    const val = body[urlField]
    if (typeof val === 'string' && val.trim() && !isValidHttpUrl(val.trim())) {
      return { error: `${urlField} must be a valid http(s) URL.` as const }
    }
  }

  const values = {
    name: typeof body.name === 'string' ? body.name.trim() || null : null,
    dateOfBirth: typeof body.dateOfBirth === 'string' ? body.dateOfBirth.trim() || null : null,
    dateOfJoining: typeof body.dateOfJoining === 'string' ? body.dateOfJoining.trim() || null : null,
    email,
    phone: typeof body.phone === 'string' ? body.phone.trim() || null : null,
    location: typeof body.location === 'string' ? body.location.trim() || null : null,
    availability: typeof body.availability === 'string' ? body.availability.trim() || null : null,
    preferredContact: typeof body.preferredContact === 'string' ? body.preferredContact.trim() || null : null,
    responseTime: typeof body.responseTime === 'string' ? body.responseTime.trim() || null : null,
    github: typeof body.github === 'string' ? body.github.trim() || null : null,
    linkedin: typeof body.linkedin === 'string' ? body.linkedin.trim() || null : null,
    twitter: typeof body.twitter === 'string' ? body.twitter.trim() || null : null,
    website: typeof body.website === 'string' ? body.website.trim() || null : null,
  }

  const [row] = await db
    .insert(schema.contact)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({
      target: schema.contact.id,
      set: { ...values, updatedAt: new Date() },
    })
    .returning()

  return { row }
}

/** Auth required: create/update contact info. */
app.post('/contact', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<Record<string, unknown>>()
  const result = await upsertContact(body)
  if ('error' in result) return c.json({ error: result.error }, 400)
  return c.json(result.row)
})

app.patch('/contact', async (c) => {
  const user = await authenticate(c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<Record<string, unknown>>()
  const result = await upsertContact(body)
  if ('error' in result) return c.json({ error: result.error }, 400)
  return c.json(result.row)
})

/** Public: get contact info. */
app.get('/contact', async (c) => {
  const [row] = await db
    .select()
    .from(schema.contact)
    .limit(1)

  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json(row)
})

async function sendContactEmailViaResend(input: {
  name: string
  email: string
  message: string
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return { sent: false, error: 'RESEND_API_KEY is not configured.' }

  const to = process.env.RESEND_TO_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>'

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: `Portfolio inquiry from ${input.name}`,
        html: buildContactEmailHtml(input),
      }),
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      return { sent: false, error: `Resend ${res.status}: ${errText}` }
    }
    return { sent: true }
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : 'Network error' }
  }
}

/** Public: send a contact form inquiry via email. */
app.post('/messages', async (c) => {
  const body = await c.req
    .json<{ name?: string; email?: string; message?: string }>()
    .catch(() => null)

  const name = body?.name?.trim() ?? ''
  const email = body?.email?.trim() ?? ''
  const message = body?.message?.trim() ?? ''

  if (name.length < 2) {
    return c.json({ error: 'Name must be at least 2 characters.' }, 400)
  }
  if (!EMAIL_RE.test(email)) {
    return c.json({ error: 'Please enter a valid email address.' }, 400)
  }
  if (message.length < 10 || message.length > 2000) {
    return c.json({ error: 'Message must be between 10 and 2000 characters.' }, 400)
  }

  const emailResult = await sendContactEmailViaResend({ name, email, message })
  if (!emailResult.sent) {
    return c.json({ error: emailResult.error ?? 'Failed to send email.' }, 502)
  }

  return c.json({ emailSent: true, emailError: null }, 201)
})

export default {
  fetch(req: Request) {
    return app.fetch(req)
  },
}
