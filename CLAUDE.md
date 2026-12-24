# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site: a Vite + React 19 + TypeScript SPA with a Neon backend (Postgres, Object Storage, Functions, Managed Auth / Admin JWT).

Detailed technical documentation lives in `docs/`:
- [docs/architecture.md](docs/architecture.md) — system topology, frontend routing, data flow, and state/motion pipeline
- [docs/backend.md](docs/backend.md) — Neon IaC (`neon.ts`), Drizzle schema, Hono routes, and S3 object storage
- [docs/design.md](docs/design.md) — Obsidian Architectural tokens (`src/tokens.css`), typography, themes, Lenis/GSAP/Framer Motion
- [docs/security.md](docs/security.md) — scrypt password hashing, HS256 admin JWTs, JWKS fallback, upload/URL validation

## Commands

```bash
npm run dev            # Vite dev server with HMR
npm run build          # tsc -b (typecheck) then vite build
npm run lint           # oxlint
npm run knip           # unused files/exports/dependencies check
npm run preview        # serve the production build locally

npm run db:generate    # generate Drizzle migration SQL from api/src/db/schema.ts
npm run db:migrate     # apply migrations (uses DATABASE_URL_UNPOOLED)
npm run seed           # seed DB from src/data/portfolio.ts (uses DATABASE_URL_UNPOOLED)
npm run neon:deploy    # apply neon.ts to the linked branch

npm run verify:e2e       # script-level check of all three services against the live branch
npm run verify:browser   # Playwright check driving the real UI (needs `npm run dev` running)
```

There is no unit-test runner configured. `oxlint` is the only linter.

`verify:e2e` and `verify:browser` both read `.env`; the browser one drives the app at `http://localhost:5173` and points Playwright at a Chromium build already on the machine (`CHROMIUM_PATH` overrides).

## Architecture

```
Browser (Vite SPA)
  └─> Neon Function  "api"  (Hono, Node 24)   https://<branch>-api.compute.<region>.aws.neon.tech
        ├─> Lakebase Postgres   (pooled DATABASE_URL)
        ├─> Neon Object Storage (AWS_* S3 env vars)
        └─> Auth Verification   (HS256 Admin JWT + NEON_AUTH_JWKS_URL fallback)
```

The SPA is **client-only** — the browser calls the Neon Function directly, so the Function authenticates the caller itself (JWT verification) and enforces per-user ownership on assets. Do not add a Node/Express server to the Vite app; the Function is the backend. See [docs/architecture.md](docs/architecture.md) for the full breakdown.

### Layout

| Path | Purpose |
| --- | --- |
| `neon.ts` | Neon infrastructure-as-code: auth, the `api` Function, and the private `vijaykumardvk` bucket |
| `api/src/index.ts` | Hono app — all public & authenticated HTTP routes |
| `api/src/auth.ts` | Scrypt password verification, HS256 admin JWTs, and Managed Auth JWKS fallback (`jose`) |
| `api/src/db/` | Drizzle schema (11 tables) and the module-scope `pg` pool (`max: 5`) |
| `api/src/storage.ts` | S3 client for Neon Object Storage (`forcePathStyle: true`, presigned URLs) |
| `src/lib/auth.ts` | `useSyncExternalStore` admin session store backed by `localStorage` |
| `src/lib/api.ts` | Browser → Function client; attaches `Authorization: Bearer <token>` |
| `src/data/portfolio.ts` | Static portfolio content — seed source and API fallback |
| `src/hooks/usePortfolio.ts` | React Query hooks with graceful fallback to static data |
| `src/hooks/useAdminPortfolio.ts` | Admin React Query mutations and cache invalidation |
| `src/store/sceneStore.ts` | Zustand store for `activeSection`, `scrollProgress`, `reducedMotion`, and `theme` |
| `src/motion/` | Lenis smooth scroll (`scroll.ts`), GSAP ScrollTrigger reveals (`useScrollReveals.ts`), Framer Motion variants |
| `src/components/` | Section components, `AuthPanel.tsx`, `AdminPanel.tsx`, `ProtectedRoute.tsx`, `admin/*` |
| `scripts/` | `migrate.ts`, `seed.ts`, `e2e.ts`, `browser-e2e.ts` |
| `docs/` | `architecture.md`, `backend.md`, `design.md`, `security.md` |

### Frontend patterns

- **Data flow:** React Query hooks in `src/hooks/usePortfolio.ts` fetch from the Neon Function API and fall back to static data in `src/data/portfolio.ts` when the API is unreachable or returns empty. Every public section renders immediately via `initialData` and refetches in the background.
- **Routing:** Four route branches in `src/App.tsx` — public portfolio (`/*`), login (`/auth`), admin (`/admin`, lazy-loaded), and `/unauthorized`. Hash fragments (`/#about`, `/#projects`, etc.) select individual sections; `/#home` (or no hash) shows all sections stacked; `/#admin` redirects to `/admin`.
- **Admin access:** `AdminProtectedRoute` in `src/components/ProtectedRoute.tsx` checks `session.user.role === 'admin'` and verifies the JWT server-side via `GET /auth/me` (`api.me()`), clearing local storage on `401`.
- **Icons:** The `Icon` component dynamically imports `react-icons` packs by name prefix (`Fa` → `fa6`/`fa`, `Si` → `si`, `Vsc` → `vsc`). Icon names stored in the database must match `react-icons` export names exactly.
- **Styling & Motion:** Design tokens live in `src/tokens.css` (Obsidian Architectural dark/light themes) and `src/tokens.ts`, imported by `src/base.css` and `src/index.css` (Tailwind CSS is also configured). Smooth scroll uses Lenis + GSAP ScrollTrigger (`src/motion/`), and UI transitions use Framer Motion (`LazyMotion` + `domAnimation`), all respecting `prefers-reduced-motion`. See [docs/design.md](docs/design.md).

### Neon & Auth specifics

- **Driver choice:** `pg` + Drizzle over the pooled `DATABASE_URL`, because Neon Functions are long-running and reuse an isolate across requests — a persistent pool at module scope is correct. Do **not** use `@neondatabase/serverless` here; its HTTP transport targets isolated, lambda-style runtimes.
- **Pool discipline:** Create the pool once at module scope and call `attachDatabasePool(pool)` from `@neon/functions`, or an idle-client disconnect becomes an uncaughtException that kills the isolate. Keep `max` small (`5`) — each isolate holds its own pool.
- **Migrations use the direct URL.** `DATABASE_URL_UNPOOLED` for anything session-scoped (migrations, dumps, `LISTEN`/`NOTIFY`); the pooled `DATABASE_URL` for normal query traffic.
- **Object Storage is S3-compatible** and needs `forcePathStyle: true`. Credentials arrive as AWS-standard `AWS_*` env vars that the AWS SDK picks up automatically.
- **Write each object to a new key** (`uploads/<user>/<timestamp>-<name>`) rather than overwriting, then repoint the row — a cached object is only as fresh as its key.
- **The `api` Function has a public HTTPS URL.** Public `GET` routes serve portfolio content; all mutations and `/assets*` routes require a valid admin JWT (`authenticate()` in `api/src/auth.ts`), and `/assets/:key` enforces per-user `uploads/<user.id>/` prefix ownership. See [docs/security.md](docs/security.md).
- **Auth implementation:** `POST /auth/login` verifies scrypt hashes in `admin_users` (no public registration) and signs 7-day HS256 JWTs (`portfolio-admin` / `portfolio-admin-api`), with a fallback in `authenticate()` to Neon Managed Auth JWKS (`NEON_AUTH_JWKS_URL`) restricted to `DEFAULT_ADMIN_EMAIL`.
- **The bucket is private.** Reads go through presigned URLs (`expiresIn = 3600`); the browser never sees bucket credentials.

### Branch workflow

`.neon` pins the linked branch (currently `production`). `neon checkout <name> --create` creates a branch; with `neon.ts` present, the declared services and bucket policy are applied automatically on create. Non-default branches get a 7-day TTL via the `branch` closure in `neon.ts`.

`neon deploy` (or `neon config apply`) applies `neon.ts` and re-pulls env vars into `.env`. Pass `--env .env` when the Function config reads `process.env`.

## Environment

`.env` is gitignored and holds live credentials — `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `AWS_*`, `NEON_FUNCTION_API_BASE_URL`, and optionally `ADMIN_JWT_SECRET`.

Two browser-facing aliases are **not** created by env pull and must be set by hand:

```
VITE_NEON_AUTH_URL=<branch auth URL, includes /neondb/auth>
VITE_NEON_API_URL=<function base URL>
```

Optional Resend email delivery variables (forwarded to the `api` Function on `neon deploy --env .env`):

```
RESEND_API_KEY=<resend api key>
RESEND_FROM_EMAIL=Portfolio Contact <onboarding@resend.dev>
RESEND_TO_EMAIL=<recipient email, defaults to vijay.dvk96@gmail.com>
```

## Conventions

- 2-space indent, single quotes, no semicolons.
- TypeScript is strict with `verbatimModuleSyntax` and `erasableSyntaxOnly`: use `import type` for type-only imports; no enums.
- `api/` has its own `tsconfig.json`, referenced from the root `tsconfig.json`, so `npm run build` typechecks the Function source too.
- Import assets from `src/assets/` via Vite asset imports; `public/` files are referenced by absolute URL path.
- The repo is **not** a git repository — `git init` if version control is needed.
