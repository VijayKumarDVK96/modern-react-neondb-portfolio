# Backend & Database

## Infrastructure (`neon.ts`)

Neon services are declared as code in `neon.ts` using `@neon/config/v1`:

- **Managed Auth:** `auth: true`
- **Neon Function (`api`):** Named `"Portfolio API"`, entry point `./api/src/index.ts`, with `STORAGE_BUCKET: "vijaykumardvk"` injected into its environment.
- **Object Storage Bucket:** `vijaykumardvk` with `access: "private"`.
- **Branch Policy:** Default branch uses project defaults; new non-default branches are provisioned with a `7d` TTL (`ttl: "7d"`).

Apply infrastructure changes and pull environment variables with:

```bash
npm run neon:deploy
```

## Database & Pool Discipline (`api/src/db/`)

- **ORM & Driver:** `drizzle-orm/node-postgres` with `pg.Pool` over the **pooled** `DATABASE_URL`.
- **Why `pg` instead of `@neondatabase/serverless`:** Neon Functions run in long-lived isolates reused across requests, so a module-scope `pg` pool (`max: 5`) is appropriate.
- **Isolate Safety:** `attachDatabasePool(pool)` from `@neon/functions` is called at module scope so idle-client disconnects do not become uncaught exceptions that crash the isolate.
- **Migrations:** `drizzle.config.ts` targets `./api/src/db/schema.ts` → `./api/drizzle` using `DATABASE_URL_UNPOOLED` (direct connection), because PgBouncer transaction pooling breaks session-scoped migration tooling.

### Schema (`api/src/db/schema.ts`)

| Table | Purpose | Key Columns |
| --- | --- | --- |
| `admin_users` | Admin accounts (no public registration) | `id`, `email` (unique), `password_hash`, `role` (`'admin'`) |
| `profile` | Single-row hero/bio & social links | `id`, `name`, `title`, `tagline`, `email`, `summary`, `avatar`, social URLs |
| `specializations` | Core expertise cards | `id`, `title`, `description`, `icon`, `color`, `order` |
| `education` | Academic history | `id`, `degree`, `institution`, `from_date`, `to_date`, `period`, `highlights[]`, `order` |
| `experience` | Work history | `id`, `role`, `company`, `from_date`, `to_date`, `period`, `type`, `highlights[]`, `technologies[]`, `order` |
| `skill_categories` | Dynamic skill tabs | `id`, `slug` (unique), `label`, `order` |
| `skills` | Skills grouped by category slug | `id`, `category`, `name`, `level`, `icon`, `image`, `color`, `order` |
| `certifications` | Credentials & badges | `id`, `name`, `issuer`, `date`, `expiry`, `credential_id`, `url`, `image`, `order` |
| `contact` | Single-row (`id = 1`) contact & availability | `id`, `email`, `phone`, `location`, `availability`, `preferred_contact`, `response_time`, social URLs |
| `projects` | Portfolio project showcase | `id`, `title`, `description`, `long_description[]`, `tech[]`, `repo_url`, `live_url`, `featured`, `image`, `category`, `order` |
| `assets` | Object storage metadata | `id`, `bucket`, `key` (unique), `content_type`, `size`, `uploaded_by`, `created_at` |

### Database Commands

```bash
npm run db:generate   # Generate Drizzle SQL migrations from api/src/db/schema.ts
npm run db:migrate    # Apply migrations via DATABASE_URL_UNPOOLED
npm run seed          # Seed DB from src/data/portfolio.ts via DATABASE_URL_UNPOOLED
```

## HTTP API (`api/src/index.ts`)

Built with **Hono** (`export default { fetch: (req) => app.fetch(req) }`).

### Public Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health and active `NEON_BRANCH` |
| `POST` | `/auth/login` | Admin email/password sign-in; seeds default admin on conflict-do-nothing, returns `{ token, user }` |
| `GET` | `/profile` | Fetch single-row profile |
| `GET` | `/specializations`, `/specializations/:id` | List or read specializations |
| `GET` | `/education` | List education entries |
| `GET` | `/experience` | List experience entries |
| `GET` | `/skill-categories` | List skill categories |
| `GET` | `/skills` | List skills |
| `GET` | `/certifications` | List certifications |
| `GET` | `/projects`, `/projects/:id` | List or read portfolio projects |
| `GET` | `/contact` | Fetch contact details |
| `POST` | `/messages` | Submit a contact form inquiry (persists to `messages` and sends email via Resend when `RESEND_API_KEY` is set) |

### Authenticated Admin Endpoints (`Authorization: Bearer <token>`)

| Resource | Endpoints | Notes |
| --- | --- | --- |
| Session | `GET /auth/me`, `PATCH /auth/password` | Validates bearer JWT; updates admin password |
| Messages | `GET /messages`, `PATCH /messages/:id`, `DELETE /messages/:id` | View, mark read/unread, and delete contact inquiries |
| Profile | `PATCH /profile` | Updates profile fields |
| Specializations | `POST /specializations`, `PATCH /specializations/:id`, `DELETE /specializations/:id` | Full CRUD |
| Education | `POST /education`, `PATCH /education/:id`, `DELETE /education/:id` | Computes `period` via `formatPeriod(fromDate, toDate, period)` |
| Experience | `POST /experience`, `PATCH /experience/:id`, `DELETE /experience/:id` | Computes `period` via `formatPeriod` |
| Skill Categories | `POST /skill-categories`, `PATCH /skill-categories/:id`, `DELETE /skill-categories/:id` | Full CRUD |
| Skills | `POST /skills`, `PATCH /skills/:id`, `DELETE /skills/:id` | Full CRUD |
| Certifications | `POST /certifications`, `PATCH /certifications/:id`, `DELETE /certifications/:id` | Validates `http(s)` URL |
| Projects | `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id` | Full CRUD |
| Contact | `POST /contact`, `PATCH /contact` | Upserts row `id = 1`; validates email & `http(s)` social URLs |
| Assets | `POST /assets`, `GET /assets`, `GET /assets/:key`, `DELETE /assets/:key` | S3 object upload/list/download/delete |

## Email Delivery (Resend)

- `POST /messages` persists the inquiry to Postgres and forwards an HTML email via `https://api.resend.com/emails` when `RESEND_API_KEY` is configured in `.env` (forwarded to the `api` Function in `neon.ts`).
- Optional variables: `RESEND_FROM_EMAIL` (defaults to `Portfolio Contact <onboarding@resend.dev>`) and `RESEND_TO_EMAIL` (defaults to `vijay.dvk96@gmail.com`).

## Object Storage (`api/src/storage.ts`)

- Uses `@aws-sdk/client-s3` with `forcePathStyle: true` (required by Neon Object Storage) and `@aws-sdk/s3-request-presigner`.
- Credentials (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`) are read automatically from the environment.
- **Versioned Keys:** Uploads write to `uploads/<user.id>/<timestamp>-<sanitizedFilename>` rather than overwriting existing keys, preventing stale CDN/browser caches.
- **Upload Constraints:** `POST /assets` accepts multipart `file` uploads of `image/jpeg`, `image/png`, `image/webp`, `image/gif`, or `image/svg+xml` up to `5 MB` (`MAX_IMAGE_BYTES`).
- **Private Bucket Reads:** `GET /assets` returns presigned GET URLs (`expiresIn = 3600` seconds) so bucket credentials never reach the browser.

## Postman Collection

Import both files in Postman to test every public and authenticated endpoint:

- [portfolio-api.postman_collection.json](portfolio-api.postman_collection.json) — Postman v2.1 collection covering all 11 resource groups (`Health & Auth`, `Profile`, `Projects`, `Specializations`, `Education`, `Experience`, `Skill Categories`, `Skills`, `Certifications`, `Contact`, `Assets`). `POST /auth/login` includes a test script that automatically saves `adminToken`.
- [portfolio-api.postman_environment.json](portfolio-api.postman_environment.json) — Environment template with `baseUrl`, `adminEmail`, `adminPassword`, `adminToken`, and resource ID placeholders.
