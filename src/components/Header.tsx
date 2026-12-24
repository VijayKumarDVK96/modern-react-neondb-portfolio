import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { scrollToTarget } from '../motion/scroll'
import { mobileDrawer } from '../motion/variants'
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

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    headingId: string,
  ) {
    setOpen(false)
    if (location.pathname === '/' && !location.hash) {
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

      <div className="container site-header__inner">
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
            <span className="site-logo__text">Vijayakumar D</span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <ul className="site-nav__list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className={`site-nav__link ${
                      location.hash === item.href ? 'is-active' : ''
                    }`}
                    onClick={(e) => handleNavClick(e, item.href, item.headingId)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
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
              <Icon name={theme === 'dark' ? 'FaSun' : 'FaMoon'} size={15} />
            </button>

            <a
              href="#contact"
              className="btn btn--primary btn--sm site-header__cta"
              onClick={(e) => {
                if (location.pathname === '/' && !location.hash) {
                  e.preventDefault()
                  scrollToTarget('#contact')
                }
              }}
            >
              <span>Let&apos;s Talk</span>
              <Icon name="FaArrowRight" size={12} />
            </a>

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
            className="mobile-drawer"
            variants={mobileDrawer}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <nav aria-label="Mobile navigation">
              <ul className="mobile-drawer__list">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className="mobile-drawer__link"
                      onClick={(e) => handleNavClick(e, item.href, item.headingId)}
                    >
                      <span>{item.label}</span>
                      <Icon name="FaChevronRight" size={12} />
                    </Link>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${profile.email}`}
                className="btn btn--primary mobile-drawer__cta"
                onClick={() => setOpen(false)}
              >
                <span>Email {profile.email}</span>
              </a>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
