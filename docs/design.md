# Design System & Motion

## Visual Direction

The portfolio uses the **Obsidian Architectural Studio** design system — a dark-first architectural aesthetic with Precision Indigo and Electric Cyan accents, subtle 64px coordinate gridlines, and soft radial mesh gradients. A full light theme is also supported via `data-theme="light"`.

Styling is driven by CSS custom properties in `src/tokens.css`, base element rules in `src/base.css`, and component/section styles in `src/index.css` (with Tailwind CSS also configured for utility usage). Motion constants and palette values are mirrored in TypeScript at `src/tokens.ts`.

## Theme Switching

- Theme state (`'dark' | 'light'`) lives in `useSceneStore` (`src/store/sceneStore.ts`) and defaults to `'dark'`.
- Persisted in `localStorage` under `portfolio-theme`.
- `setTheme` sets `document.documentElement.dataset.theme` (`'dark'` or `'light'`) and updates `<meta name="theme-color">` (`#09090B` for dark, `#FAFAFA` for light).

## Color Tokens (`src/tokens.css`)

### Dark Theme (`:root`, `:root[data-theme='dark']`)

| Token | Value | Usage |
| --- | --- | --- |
| `--color-surface-strong` | `#09090b` | Primary page background |
| `--color-surface-muted` | `#050507` | Deepest recessed surface |
| `--color-surface-card` / `--color-surface-warm` | `#111115` | Cards and elevated panels |
| `--color-surface-alt` | `#16161c` | Alternate surface |
| `--color-surface-elevated` | `#1a1a22` | Raised interactive elements |
| `--color-text-primary` | `#f4f4f5` | Primary body & heading text |
| `--color-text-secondary` | `#a1a1aa` | Muted labels & descriptions |
| `--color-accent-primary` | `#6366f1` | Precision Indigo primary accent |
| `--color-accent-primary-hover` | `#818cf8` | Indigo hover / dark focus ring |
| `--color-accent-cyan` | `#38bdf8` | Electric Cyan accent & focus ring |
| `--color-accent-emerald` | `#10b981` | Emerald status / success accent |
| `--color-accent-amber` | `#f59e0b` | Amber highlight |
| `--color-accent-coral` | `#fb7185` | Coral highlight |
| `--color-feedback-error` | `#f87171` | Error text & validation state |

### Light Theme (`:root[data-theme='light']`)

| Token | Value | Usage |
| --- | --- | --- |
| `--color-surface-strong` | `#fafafa` | Primary page background |
| `--color-surface-card` / `--color-surface-elevated` | `#ffffff` | Cards & elevated surfaces |
| `--color-text-primary` | `#09090b` | Primary text |
| `--color-text-secondary` | `#52525b` | Secondary text |
| `--color-accent-primary` | `#4f46e5` | Primary Indigo |
| `--color-accent-cyan` | `#0284c7` | Cyan accent |
| `--color-accent-emerald` | `#059669` | Emerald accent |
| `--color-feedback-error` | `#dc2626` | Error state |

## Typography & Scale

- **Display (`--font-display`):** `"Space Grotesk", "Inter", system-ui, -apple-system, sans-serif` (headings use `font-weight: 700`, `letter-spacing: -0.03em`, `line-height: 1.08`, `text-wrap: balance`)
- **Body (`--font-sans`):** `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Monospace (`--font-mono`):** `"JetBrains Mono", ui-monospace, Consolas, monospace`

| Token | Size |
| --- | --- |
| `--text-xs` | `15px` |
| `--text-sm` | `17px` |
| `--text-md` | `19px` |
| `--text-lg` | `22px` |
| `--text-xl` | `28px` |
| `--text-2xl` | `clamp(24px, 2.2vw + 0.9rem, 36px)` |
| `--text-3xl` | `clamp(30px, 3vw + 1rem, 46px)` |
| `--text-4xl` | `clamp(40px, 4.6vw + 1rem, 68px)` |

## Layout, Spacing & Elevation

- **Container & Chrome:** `--container-max: 1260px`, `--banner-height: 76px`
- **Spacing scale:** `--space-1` (`4px`) through `--space-13` (`104px`)
- **Border radii:** `--radius-xs` (`10px`), `--radius-sm` (`16px`), `--radius-md` (`24px`), `--radius-lg` (`32px`), `--radius-xl` (`9999px`)
- **Z-index layers:** `--z-canvas: 0`, `--z-base: 1`, `--z-raised: 10`, `--z-nav: 100`, `--z-modal: 400`, `--z-tooltip: 600`

## Motion & Scroll Architecture (`src/motion/`, `src/tokens.ts`)

Motion is split across two complementary layers, both respecting `prefers-reduced-motion`:

1. **Timing & Easing Tokens:**
   - `--dur-instant`: `160ms`
   - `--dur-fast`: `300ms`
   - `--dur-normal`: `700ms`
   - `--ease-standard`: `cubic-bezier(0.2, 0, 0, 1)`
   - `--ease-out`: `cubic-bezier(0.16, 1, 0.3, 1)`
   - Framer Motion (`src/motion/variants.ts`): `reveal` (stagger `0.06s`, capped at index 8), `modalOverlay`, `modalPanel`, and `mobileDrawer` wrapped in `<LazyMotion features={domAnimation} strict>` and `<MotionConfig reducedMotion="user">` in `src/App.tsx`.

2. **Smooth Scroll & ScrollTrigger (`src/motion/scroll.ts`, `src/motion/useScrollReveals.ts`):**
   - **Lenis** (`lerp: 0.1`, `smoothWheel: true`, `anchors: true`) runs on GSAP's ticker and drives `ScrollTrigger.update()` + `scrollProgress` in `useSceneStore` (which scales `.scroll-progress` at the top of the viewport).
   - **GSAP ScrollTrigger** (guarded by `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`) handles:
     - Staggered `.section__header` reveals (`y: 20`, `opacity: 0`, `duration: 0.55`, `stagger: 0.08`, `once: true`)
     - Scrubbed word-by-word opacity reveal on `.js-scrub-statement` / `.js-scrub-word` (`0.28 → 1`)
     - Active `.timeline__item` highlighting via `is-current`
     - Subtle parallax on `.hero-section__card-col` (`y: -28`, `scrub: 0.6`)
   - **Active Section Tracking:** A `requestAnimationFrame`-throttled scroll listener updates `useSceneStore.activeSection` as sections cross `45%` of viewport height, keeping `Header` and `FloatingDock` synchronized.
