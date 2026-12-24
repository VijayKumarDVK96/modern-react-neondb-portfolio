# Architecture

## Overview

This repository is a personal portfolio application built as a **client-only Vite + React 19 + TypeScript SPA** backed by a **Neon** serverless platform stack (Neon Functions, Lakebase Postgres, Neon Object Storage, and Managed Auth / Admin JWT).

```
Browser (Vite + React 19 SPA)
  └─> Neon Function "api" (Hono, Node 24)
        ├─> Lakebase Postgres    (pooled DATABASE_URL via pg + Drizzle ORM)
        ├─> Neon Object Storage  (S3-compatible via @aws-sdk/client-s3)
        └─> Auth Verification    (HS256 Admin JWT + Neon Managed Auth JWKS fallback)
```

There is no separate Express/Node server inside the Vite app; `api/src/index.ts` is the sole backend, deployed via `neon.ts`.

## Repository Layout

| Path | Role |
| --- | --- |
| `neon.ts` | Neon infrastructure-as-code (`auth`, `api` Function, `vijaykumardvk` private bucket, branch TTL policy) |
| `api/src/index.ts` | Hono HTTP API routes for public portfolio reads, admin CRUD, auth, and asset uploads |
| `api/src/auth.ts` | Password hashing (`scrypt`), HS256 admin JWT signing/verification, and Managed Auth JWKS fallback |
| `api/src/db/index.ts` | Module-scope `pg` connection pool (`max: 5`) with `attachDatabasePool` + Drizzle instance |
| `api/src/db/schema.ts` | Drizzle PostgreSQL schema (11 tables) |
| `api/src/storage.ts` | S3-compatible client (`forcePathStyle: true`) and presigned URL helpers for Neon Object Storage |
| `api/drizzle/` | Generated SQL migrations |
| `src/App.tsx` | Root router (`/`, `/auth`, `/admin`, `/unauthorized`), lazy-loaded admin/auth chunks, motion & scroll setup |
| `src/main.tsx` | React root with `StrictMode`, `QueryClientProvider`, and `BrowserRouter` |
| `src/lib/api.ts` | Typed browser HTTP client targeting `VITE_NEON_API_URL` |
| `src/lib/auth.ts` | `useSyncExternalStore` session manager backed by `localStorage` |
| `src/lib/validators.ts` | Client-side form validation helpers |
| `src/hooks/usePortfolio.ts` | Public React Query hooks with `initialData` / fallback to `src/data/portfolio.ts` |
| `src/hooks/useAdminPortfolio.ts` | Admin React Query mutations & cache invalidation |
| `src/store/sceneStore.ts` | Zustand store for `activeSection`, `scrollProgress`, `reducedMotion`, and `theme` |
| `src/motion/` | Lenis smooth scroll (`scroll.ts`), GSAP ScrollTrigger reveals (`useScrollReveals.ts`), Framer Motion variants (`variants.ts`) |
| `src/components/` | Portfolio sections, `DeveloperIdCard`, `FloatingDock`, `AuthPanel`, `AdminPanel`, `ProtectedRoute`, `Icon` |
| `src/components/admin/` | Modular admin UI (`DashboardOverview`, `CrudManager`, `SkillsAdminSection`, `ContactDetailsForm`, `AdminField`) |
| `scripts/` | `migrate.ts`, `seed.ts`, `e2e.ts`, `browser-e2e.ts` |
| `docs/` | Detailed technical documentation (`architecture.md`, `backend.md`, `design.md`, `security.md`) |

## Frontend Architecture

### Routing & Code Splitting

`src/App.tsx` defines four top-level route branches:

- `/auth` — `AuthPage` (redirects to `/admin` if a valid session exists)
- `/admin` — `AdminProtectedRoute` wrapping `AdminPanel`
- `/unauthorized` — `UnAuthorizedPage`
- `/*` — `Portfolio` (public SPA)

`AuthPanel`, `AdminPanel`, `AdminProtectedRoute`, and `UnAuthorizedPage` are loaded with `React.lazy` and wrapped in `<Suspense>` so public visitors do not download admin bundle code.

On `/*`, `location.hash` selects the view:
- No hash or `#home` renders all sections stacked: `Hero`, `Specializations`, `Projects`, `Skills`, `Experience`, `Certifications`, `Contact`, plus `FloatingDock`.
- `#about`, `#experience`, `#skills`, `#projects`, `#certifications`, or `#contact` renders that individual section.
- `#admin` redirects to `/admin`.

### Data Flow & Graceful Degradation

Public sections consume hooks from `src/hooks/usePortfolio.ts` built on `@tanstack/react-query`:
1. Each query uses static data from `src/data/portfolio.ts` as `initialData` / fallback so the initial render is immediate with zero layout shift.
2. In the background, `src/lib/api.ts` fetches live data from `VITE_NEON_API_URL`.
3. If the API is unreachable or returns empty, the UI continues rendering the static fallback data cleanly.

### State & Motion Pipeline

- **Server state:** `@tanstack/react-query` (`refetchOnWindowFocus: false`, `retry: 1` in `src/main.tsx`).
- **UI/Scene state:** `useSceneStore` (Zustand) tracks `activeSection`, `scrollProgress` (`0..1`), `reducedMotion`, and `theme` (`'dark' | 'light'`, persisted in `localStorage` under `portfolio-theme`).
- **Scroll & Reveals:** `createScroll` in `src/motion/scroll.ts` initializes Lenis (`lerp: 0.1`, `smoothWheel: true`) synced with GSAP's ticker and `ScrollTrigger.update()`. When `prefers-reduced-motion: reduce` is active, it falls back to native `window` scroll listeners.
- **Icons:** `src/components/Icon.tsx` dynamically imports `react-icons` packs by prefix (`Fa` → `fa6`/`fa`, `Si` → `si`, `Vsc` → `vsc`). Database icon strings must match `react-icons` export names.

## Related Docs

- [Backend & Database](backend.md)
- [Design System & Motion](design.md)
- [Security & Auth](security.md)
