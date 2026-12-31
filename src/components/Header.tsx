import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { scrollToTarget } from '../motion/scroll'
import { mobileDrawer, mobileDrawerLink } from '../motion/variants'
import { useSceneStore } from '../store/sceneStore'
import { Icon } from './Icon'

const navItems = [
  { label: 'About', href: '#about', headingId: 'specializations-heading' },
  { label: 'Projects', href: '#projects', headingId: 'projects-heading' },
  { label: 'Skills', href: '#skills', headingId: 'skills-heading' },
  { label: 'Experience', href: '#experience', headingId: 'experience-heading' },
  { label: 'Credentials', href: '#certifications', headingId: 'certifications-heading' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const theme = useSceneStore((s) => s.theme)
  const toggleTheme = useSceneStore((s) => s.toggleTheme)
  const activeSection = useSceneStore((s) => s.activeSection)

  const isProjectPage = location.pathname.startsWith('/projects')

  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      setScrolled(window.scrollY > 32)
    }
    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    headingId: string,
  ) {
    setOpen(false)
    if (location.pathname === '/') {
      e.preventDefault()
      scrollToTarget(href)
      const heading = document.getElementById(headingId)
      if (heading) {
        heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: true })
      }
    }
  }

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`} role="banner">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div className="site-header__bar-wrap">
        <div className="site-header__pill">
          <Link
            to="/"
            className="site-logo"
            onClick={() => {
              setOpen(false)
              scrollToTarget(0)
            }}
            aria-label="Vijayakumar D home"
          >
            <span className="site-logo__mark" aria-hidden="true">VD</span>
            <span className="site-logo__text title-4">Vijayakumar D</span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <ul className="site-nav__list">
              {navItems.map((item) => {
                const sectionId = item.href.slice(1)
                const isActive =
                  (isProjectPage && sectionId === 'projects') ||
                  (!isProjectPage && (location.hash === item.href || activeSection === sectionId))
                return (
                  <li key={item.href}>
                    <Link
                      to={`/${item.href}`}
                      className={`site-nav__link title-4 ${isActive ? 'is-active' : ''}`}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(e) => handleNavClick(e, item.href, item.headingId)}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <Icon name={theme === 'dark' ? 'FaSun' : 'FaMoon'} size={16} />
            </button>

            <Link
              to="/#contact"
              className="btn btn--primary btn--sm button-sm site-header__cta"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault()
                  scrollToTarget('#contact')
                }
              }}
            >
              <span>Start a conversation</span>
            </Link>

            <button
              ref={toggleRef}
              type="button"
              className="site-nav__toggle"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`hamburger ${open ? 'is-open' : ''}`} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            className="mobile-panel"
            variants={mobileDrawer}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <nav className="mobile-panel__nav" aria-label="Mobile navigation links">
              <ul className="mobile-panel__list">
                {navItems.map((item, idx) => (
                  <m.li
                    key={item.href}
                    variants={mobileDrawerLink}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link
                      to={`/${item.href}`}
                      className="mobile-panel__link heading-4"
                      onClick={(e) => handleNavClick(e, item.href, item.headingId)}
                    >
                      <span>{item.label}</span>
                      <Icon name="FaArrowRight" size={20} />
                    </Link>
                  </m.li>
                ))}
              </ul>

              <m.div
                className="mobile-panel__footer"
                variants={mobileDrawerLink}
                custom={navItems.length}
                initial="hidden"
                animate="visible"
              >
                <a
                  href={`mailto:${profile.email}`}
                  className="btn btn--primary button-md mobile-panel__cta"
                  onClick={() => setOpen(false)}
                >
                  <span>Email {profile.email}</span>
                </a>
                <Link
                  to="/#contact"
                  className="btn btn--secondary button-md mobile-panel__cta"
                  onClick={(e) => handleNavClick(e, '#contact', 'contact-heading')}
                >
                  <span>Send a message</span>
                </Link>
              </m.div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
