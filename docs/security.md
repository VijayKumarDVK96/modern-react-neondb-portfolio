# Security & Authentication

## Authentication Model (`api/src/auth.ts`, `src/lib/auth.ts`)

The application exposes **no public user registration**. Only administrative sign-in is supported via `POST /auth/login`.

### Password Storage & Verification

- Admin credentials are stored in Postgres (`admin_users` table in `api/src/db/schema.ts`).
- `hashPassword` generates a 16-byte random salt (`randomBytes(16).toString('hex')`) and derives a 64-byte key using `crypto.scryptSync(password, salt, 64)`, stored as `<salt>:<hexKey>`.
- `verifyPassword` compares the derived key against the stored hash using `crypto.timingSafeEqual` to prevent timing side-channel attacks.

### JWT Issuance & Verification

`POST /auth/login` issues a signed **HS256** JWT via `jose` (`SignJWT`):

- **Issuer (`iss`):** `portfolio-admin`
- **Audience (`aud`):** `portfolio-admin-api`
- **Subject (`sub`):** `String(admin.id)`
- **Claims:** `{ email, role }`
- **Expiration (`exp`):** `7d`
- **Signing Secret (`getJwtSecret()`):** Uses `process.env.ADMIN_JWT_SECRET` when present and at least 16 characters; otherwise derives a deterministic HMAC-SHA256 key from `DATABASE_URL` or `NEON_AUTH_BASE_URL` (falling back to `'portfolio-local-secret'` only if neither env var is set).

`authenticate(request)` in `api/src/auth.ts` verifies `Authorization: Bearer <token>` in two stages:

1. **Primary:** Verifies HS256 signature, `issuer`, `audience`, non-empty `sub`, and `role === 'admin'`.
2. **Fallback:** If `NEON_AUTH_JWKS_URL` is set, verifies the token against Neon Managed Auth's remote JWKS (`createRemoteJWKSet`) and `NEON_AUTH_BASE_URL` origin issuer, restricted to `DEFAULT_ADMIN_EMAIL`.

### Client-Side Session & Route Protection

- `src/lib/auth.ts` stores the JWT and user metadata in `localStorage` (`portfolio_admin_token`, `portfolio_admin_user`) and exposes `useSession()` via `useSyncExternalStore` (syncing across tabs via the `storage` event).
- `getStoredAdminToken()` decodes the JWT payload to check `exp` locally and clears expired sessions automatically.
- `AdminProtectedRoute` (`src/components/ProtectedRoute.tsx`) verifies the session server-side via `GET /auth/me` (`api.me()`) and clears the local session if the API returns `401`. It also checks `session.user.role === 'admin'`.

## Authorization & Input Validation (`api/src/index.ts`)

- **Public vs. Protected Routes:** All `GET` portfolio content routes (`/profile`, `/specializations`, `/education`, `/experience`, `/skill-categories`, `/skills`, `/certifications`, `/projects`, `/contact`, `/health`) are public. Every `POST`, `PATCH`, `DELETE` route and all `/assets*` routes (including `GET /assets`) require `authenticate(c.req.raw)` and return `401 Unauthorized` when missing or invalid.
- **URL & Email Validation:**
  - `EMAIL_RE` validates email format on `/auth/login` and `/contact`.
  - `isValidHttpUrl` restricts external links (`certifications.url`, `contact` social links) to `http:` or `https:` protocols, preventing `javascript:` or `data:` URI injection.

## Object Storage Security (`api/src/index.ts`, `api/src/storage.ts`)

- **Private Bucket:** `neon.ts` configures `vijaykumardvk` with `access: "private"`. AWS credentials never leave the Neon Function.
- **Presigned URLs:** `GET /assets` and `POST /assets` return short-lived presigned GET URLs (`expiresIn = 3600` seconds).
- **Upload Allowlist & Size Cap:** `POST /assets` enforces:
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/svg+xml`
  - Maximum size: `5 MB` (`5 * 1024 * 1024` bytes, non-empty)
  - Filename sanitization: `file.name.replace(/[^a-zA-Z0-9._-]/g, '_')`
- **Per-User Key Ownership:** Keys are namespaced as `uploads/${user.id}/${Date.now()}-${safeName}`. Both `GET /assets/:key` and `DELETE /assets/:key` enforce `key.startsWith(\`uploads/\${user.id}/\`)` and return `403 Forbidden` otherwise.

## Environment & Operational Notes

- `.env` is gitignored and holds live database, auth, and S3 credentials; `VITE_NEON_AUTH_URL` and `VITE_NEON_API_URL` are the only browser-exposed variables.
- **CORS:** `api/src/index.ts` currently configures `origin: '*'` with `allowHeaders: ['authorization', 'content-type']`. For tighter production hardening, restrict `origin` to the deployed frontend origin(s).
- **Default Admin Bootstrap:** `ensureDefaultAdmin()` seeds `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` on `POST /auth/login` if not already present. In production, set `ADMIN_JWT_SECRET` explicitly and rotate/change the seeded admin password in Postgres.
- **SVG Uploads:** `image/svg+xml` is permitted in `ALLOWED_IMAGE_TYPES`; since SVGs are served from private presigned S3 URLs rather than inline DOM injection, risk is reduced, though disabling `image/svg+xml` or serving with `Content-Disposition: attachment` is recommended if untrusted uploads are ever enabled.
