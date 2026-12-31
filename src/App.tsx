import { Suspense, lazy, useEffect, useRef } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Specializations } from './components/Specializations'
import { Experience } from './components/Experience'
import { Skills } from './components/Skills'
import { Projects } from './components/Projects'
import { Certifications } from './components/Certifications'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { FloatingDock } from './components/FloatingDock'
import { ScrollToTopButton } from './components/ScrollToTopButton'
import { SpatialHud } from './components/SpatialHud'
import { LegalPage } from './components/LegalPage'
import { NotFoundPage } from './components/NotFoundPage'
import { useSession } from './lib/auth'

const AuthPanel = lazy(() =>
  import('./components/AuthPanel').then((m) => ({ default: m.AuthPanel })),
)
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })),
)
const AdminProtectedRoute = lazy(() =>
  import('./components/ProtectedRoute').then((m) => ({
    default: m.AdminProtectedRoute,
  })),
)
const UnAuthorizedPage = lazy(() =>
  import('./components/ProtectedRoute').then((m) => ({
    default: m.UnAuthorizedPage,
  })),
)
const ProjectDetailPage = lazy(() =>
  import('./components/ProjectDetailPage').then((m) => ({
    default: m.ProjectDetailPage,
  })),
)
import { Icon } from './components/Icon'
import { useSceneStore } from './store/sceneStore'
import { createScroll } from './motion/scroll'
import { useScrollReveals } from './motion/useScrollReveals'

export default function App() {
  const reducedMotion = useSceneStore((s) => s.reducedMotion)
  const setReducedMotion = useSceneStore((s) => s.setReducedMotion)
  const setScrollProgress = useSceneStore((s) => s.setScrollProgress)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setReducedMotion])

  useEffect(() => {
    return createScroll(setScrollProgress, reducedMotion)
  }, [reducedMotion, setScrollProgress])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="admin-loading-screen">
              <span className="status-dot" />
              <span>Loading</span>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Portfolio />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/admin"
              element={
                <AdminProtectedRoute>
                  <AdminPanel />
                </AdminProtectedRoute>
              }
            />
            <Route path="/unauthorized" element={<UnAuthorizedPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/privacy" element={<LegalPage type="privacy" />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <ScrollToTopButton />
      </MotionConfig>
    </LazyMotion>
  )
}

function AuthPage() {
  const { data: session } = useSession()

  if (session) {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="auth-page">
      <div className="auth-page__container">
        <Link to="/" className="auth-back-link">
          <Icon name="FaArrowLeft" size={14} />
          <span>Back to portfolio</span>
        </Link>
        <AuthPanel />
      </div>
    </div>
  )
}

function ScrollProgressBar() {
  const scrollProgress = useSceneStore((s) => s.scrollProgress)
  const clamped = Number.isFinite(scrollProgress)
    ? Math.min(Math.max(scrollProgress, 0), 1)
    : 0

  return (
    <div
      className="scroll-progress-bar"
      aria-hidden="true"
      style={{ transform: `scaleX(${clamped})` }}
    />
  )
}

function Portfolio() {
  const location = useLocation()
  const targetSection = location.hash?.slice(1) || 'home'
  const mainRef = useRef<HTMLElement>(null)

  useScrollReveals(mainRef, targetSection)

  if (targetSection === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="portfolio-shell portfolio-shell--animated">
      <ScrollProgressBar />
      <Header />
      <FloatingDock />
      <SpatialHud />

      <main ref={mainRef} role="main" id="main-content" className="portfolio-main">
        <Hero />
        <Specializations />
        <Projects />
        <Skills />
        <Experience />
        <Certifications />
        <Contact />
      </main>

      <Footer />
    </div>
  )
}
