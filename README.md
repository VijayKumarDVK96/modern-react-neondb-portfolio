# Portfolio

Personal developer portfolio built as a **Vite + React 19 + TypeScript** SPA backed by **Neon** (Lakebase Postgres, Neon Functions with Hono, Neon Object Storage, and Managed Auth / Admin JWT).

## Features

- **Public Portfolio SPA:** Hero with interactive `DeveloperIdCard`, Specializations, Projects, Skills, Experience & Education timeline, Certifications, and Contact sections.
- **Obsidian Architectural Design System:** Dark-first theme with Precision Indigo & Electric Cyan accents, light mode toggle (`data-theme="light"`), Lenis smooth scroll, GSAP ScrollTrigger reveals, and Framer Motion transitions (with `prefers-reduced-motion` support).
- **Resilient Data Fetching:** `@tanstack/react-query` hooks render immediately with static fallback data from `src/data/portfolio.ts` and hydrate from the live Neon Function API.
- **Admin Dashboard (`/auth`, `/admin`):** Lazy-loaded CRUD interface for managing profile, projects, skills & categories, experience, education, specializations, certifications, contact details, and S3-backed image uploads.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, React Router 7, TanStack Query 5, Zustand 5, Framer Motion, GSAP, Lenis, Tailwind CSS + CSS Design Tokens
- **Backend:** Neon Functions (Node 24, Hono), Drizzle ORM (`pg`), `jose` (JWT/JWKS), `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`
- **Tooling:** `oxlint`, `knip`, `drizzle-kit`, `playwright`, `tsx`

## Documentation

- [Architecture](docs/architecture.md) — system topology, frontend routing, data flow, and state/motion pipeline
- [Backend & Database](docs/backend.md) — `neon.ts` IaC, Drizzle schema, Hono API endpoints, and S3 object storage
- [Design System & Motion](docs/design.md) — color/type/spacing tokens, dark & light themes, Lenis/GSAP/Framer Motion
- [Security & Auth](docs/security.md) — scrypt password hashing, HS256 admin JWTs, JWKS fallback, upload & URL validation
- [CLAUDE.md](CLAUDE.md) — repository conventions and AI coding guidance

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

`.env` is gitignored and holds Neon database, auth, and S3 credentials (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `AWS_*`, `NEON_FUNCTION_API_BASE_URL`, optional `ADMIN_JWT_SECRET`), plus optional Resend email settings for the contact form (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_TO_EMAIL`).

Set the browser-facing Vite and Resend variables in `.env`:

```env
VITE_NEON_AUTH_URL=<branch auth URL, includes /neondb/auth>
VITE_NEON_API_URL=<function base URL>
RESEND_API_KEY=<resend api key for contact form emails>
RESEND_FROM_EMAIL=Portfolio Contact <onboarding@resend.dev>
RESEND_TO_EMAIL=vijay.dvk96@gmail.com
```

### 3. Database & Local Development

```bash
npm run db:migrate     # Apply Drizzle migrations (uses DATABASE_URL_UNPOOLED)
npm run seed           # Seed initial portfolio data from src/data/portfolio.ts
npm run dev            # Start Vite dev server at http://localhost:5173
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Typecheck (`tsc -b`, including `api/`) and build production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run `oxlint` |
| `npm run knip` | Check for unused files, exports, and dependencies |
| `npm run db:generate` | Generate Drizzle SQL migrations from `api/src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations using `DATABASE_URL_UNPOOLED` |
| `npm run seed` | Seed Postgres from `src/data/portfolio.ts` |
| `npm run neon:deploy` | Deploy `neon.ts` configuration and Functions to the linked Neon branch |
| `npm run verify:e2e` | Run script-level E2E checks against the live Neon branch |
| `npm run verify:browser` | Run Playwright browser E2E checks against `http://localhost:5173` |
