import { create } from 'zustand'

export type SectionId =
  | 'home'
  | 'about'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'certifications'
  | 'contact'

export type ThemeMode = 'dark' | 'light'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem('portfolio-theme')
  if (stored === 'light' || stored === 'dark') return stored
  return 'dark'
}

interface SceneState {
  activeSection: SectionId
  scrollProgress: number
  scrollVelocity: number
  reducedMotion: boolean
  theme: ThemeMode
  setActiveSection: (section: SectionId) => void
  setScrollProgress: (progress: number) => void
  setScrollVelocity: (velocity: number) => void
  setReducedMotion: (reducedMotion: boolean) => void
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
}

export const useSceneStore = create<SceneState>((set, get) => ({
  activeSection: 'home',
  scrollProgress: 0,
  scrollVelocity: 0,
  reducedMotion:
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  theme: getInitialTheme(),
  setActiveSection: (activeSection) => set({ activeSection }),
  setScrollProgress: (scrollProgress) =>
    set({
      scrollProgress: Number.isFinite(scrollProgress)
        ? Math.min(Math.max(scrollProgress, 0), 1)
        : 0,
    }),
  setScrollVelocity: (scrollVelocity) =>
    set({
      scrollVelocity: Number.isFinite(scrollVelocity) ? scrollVelocity : 0,
    }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) {
        meta.setAttribute('content', theme === 'dark' ? '#09090B' : '#FAFAFA')
      }
      try {
        window.localStorage.setItem('portfolio-theme', theme)
      } catch {
        // ignore storage errors
      }
    }
    set({ theme })
  },
  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(next)
  },
}))
