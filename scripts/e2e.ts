/**
 * End-to-end verification of the wired Neon services against the live branch:
 *
 *  1. Auth      — sign in via POST /auth/login, verify GET /auth/me & 401 rejection
 *  2. Postgres  — create, read, and delete a test project through the Function
 *  3. Storage   — upload a PNG image, list, download, presigned GET, and delete
 *
 * Usage: node --env-file=.env --import tsx scripts/e2e.ts
 */
import { randomUUID } from 'node:crypto'
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '../api/src/auth'

const API = process.env.NEON_FUNCTION_API_BASE_URL ?? process.env.VITE_NEON_API_URL
if (!API) {
  throw new Error('NEON_FUNCTION_API_BASE_URL or VITE_NEON_API_URL is required')
}

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD

// Minimal valid 1x1 transparent PNG
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

let failures = 0

function check(label: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log(`PASS  ${label}`)
  } else {
    failures++
    console.error(`FAIL  ${label}`, detail ?? '')
  }
}

async function main() {
  console.log(`API  ${API}`)
  console.log(`user ${ADMIN_EMAIL}\n`)

  // --- 1. Health -------------------------------------------------------
  const health = await fetch(`${API}/health`)
  const healthBody = await health.json()
  check('Function /health returns 200', health.status === 200, health.status)
  check(
    'Function reports the production branch',
    healthBody.branch === 'production',
    healthBody,
  )

  // --- 2. Auth: sign in via /auth/login --------------------------------
  const loginRes = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  const loginBody = await loginRes.json()
  check('POST /auth/login returns 200', loginRes.status === 200, loginBody)

  const token = loginBody?.token
  check('Login returns a 3-segment JWT', typeof token === 'string' && token.split('.').length === 3, token)

  // --- 3. Auth: /auth/me & unauthenticated rejection -------------------
  const unauth = await fetch(`${API}/assets`)
  check('Unauthenticated /assets is rejected with 401', unauth.status === 401, unauth.status)

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'content-type': 'application/json',
  }

  const meRes = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
  const meBody = await meRes.json()
  check('GET /auth/me verifies admin JWT', meRes.status === 200 && meBody?.user?.role === 'admin', meBody)

  // --- 4. Postgres: create, read, delete a project ---------------------
  const createRes = await fetch(`${API}/projects`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: `E2E Project ${randomUUID().slice(0, 6)}`,
      description: 'Created by the e2e verification script',
      tech: ['React', 'TypeScript'],
    }),
  })
  const created = await createRes.json()
  check('Authenticated POST /projects returns 201', createRes.status === 201, {
    status: createRes.status,
    body: created,
  })

  if (created?.id !== undefined) {
    const oneRes = await fetch(`${API}/projects/${created.id}`)
    const one = await oneRes.json()
    check('GET /projects/:id returns the created row', oneRes.status === 200 && one.id === created.id, one)

    const delProjRes = await fetch(`${API}/projects/${created.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    })
    check('DELETE /projects/:id cleans up test row', delProjRes.status === 200, delProjRes.status)
  }

  // --- 5. Object Storage: upload PNG, list, download, delete -----------
  const boundary = `----e2e${randomUUID().replace(/-/g, '')}`
  const form = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="e2e.png"\r\nContent-Type: image/png\r\n\r\n`,
    ),
    TINY_PNG,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ])

  const uploadRes = await fetch(`${API}/assets`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'content-type': `multipart/form-data; boundary=${boundary}`,
    },
    body: form,
  })
  const uploaded = await uploadRes.json()
  check('Authenticated POST /assets (PNG) returns 201', uploadRes.status === 201, uploaded)
  check(
    'Upload records a bucket key',
    typeof uploaded?.key === 'string' && uploaded.key.startsWith('uploads/'),
    uploaded,
  )

  const assetsRes = await fetch(`${API}/assets`, { headers: authHeaders })
  const assets = await assetsRes.json()
  const found = Array.isArray(assets) ? assets.find((a: { key?: string }) => a.key === uploaded.key) : undefined
  check('GET /assets lists the uploaded object', Boolean(found), assetsRes.status)
  check('Object is present in the bucket', found?.presentInBucket === true, found)

  if (typeof found?.url === 'string') {
    const presignedRes = await fetch(found.url)
    const presignedBuf = Buffer.from(await presignedRes.arrayBuffer())
    check(
      'Presigned URL serves the exact PNG bytes',
      presignedRes.status === 200 && presignedBuf.equals(TINY_PNG),
      presignedRes.status,
    )
  }

  if (typeof uploaded?.key === 'string') {
    const deleteRes = await fetch(`${API}/assets/${encodeURIComponent(uploaded.key)}`, {
      method: 'DELETE',
      headers: authHeaders,
    })
    check('DELETE /assets cleans up uploaded object', deleteRes.status === 200, deleteRes.status)
  }

  console.log(`\n${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
