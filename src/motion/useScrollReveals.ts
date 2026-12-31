import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSceneStore, type SectionId } from '../store/sceneStore'
import { refreshScroll, scrollToTarget } from './scroll'

gsap.registerPlugin(ScrollTrigger)

const SECTION_IDS: SectionId[] = [
  'home',
  'about',
  'projects',
  'skills',
  'experience',
  'certifications',
  'contact',
]

export function useScrollReveals(
  scopeRef: RefObject<HTMLElement | null>,
  targetSection?: string,
) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    let rafId = 0

    const updateSection = () => {
      rafId = 0
      const midpoint = window.innerHeight * 0.45
      let active: SectionId = 'home'
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= midpoint) {
          active = id
        }
      }
      if (useSceneStore.getState().activeSection !== active) {
        useSceneStore.getState().setActiveSection(active)
      }
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateSection)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    updateSection()

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  useEffect(() => {
    const scope = scopeRef.current
    if (!scope || typeof window === 'undefined') return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Scroll-scrubbed hero parallax drift (no 3D canvas)
        const heroSection = scope.querySelector<HTMLElement>('#home')
        const heroCopy = scope.querySelector<HTMLElement>('.hero-copy')
        const heroVisual = scope.querySelector<HTMLElement>('.hero-visual')
        if (heroSection && heroCopy) {
          gsap.to(heroCopy, {
            y: -48,
            opacity: 0.72,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          })
        }
        if (heroSection && heroVisual) {
          gsap.to(heroVisual, {
            y: -24,
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          })
        }

        // Staggered section header reveals
        const headers = gsap.utils.toArray<HTMLElement>('.section__header')
        headers.forEach((header) => {
          const children = header.querySelectorAll('.section__eyebrow, .section__title, .section__subtitle')
          if (children.length === 0) return
          gsap.from(children, {
            y: 20,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: header,
              start: 'top 86%',
              once: true,
            },
          })
        })

        // Staggered card reveals per section
        const cardGroups = [
          '.spec-card',
          '.project-card',
          '.skill-card',
          '.cert-card',
        ]
        cardGroups.forEach((selector) => {
          const cards = gsap.utils.toArray<HTMLElement>(selector)
          if (cards.length === 0) return
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 26,
                opacity: 0,
                duration: 0.55,
                stagger: 0.07,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              })
            },
          })
        })

        // Active timeline step highlight while passing center viewport band
        const timelineItems = gsap.utils.toArray<HTMLElement>('.timeline__item')
        timelineItems.forEach((item) => {
          ScrollTrigger.create({
            trigger: item,
            start: 'top 65%',
            end: 'bottom 35%',
            toggleClass: { targets: item, className: 'is-current' },
          })
        })
      }, scope)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [scopeRef])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const cleanTarget = (targetSection ?? '').replace(/^#/, '')
    const hasExplicitHomeHash =
      cleanTarget === 'home' && window.location.hash === '#home'
    if (!cleanTarget || (cleanTarget === 'home' && !hasExplicitHomeHash)) return

    let raf1 = 0
    let raf2 = 0

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        refreshScroll()
        if (hasExplicitHomeHash) {
          scrollToTarget(0)
          return
        }
        if (/^[a-zA-Z0-9_-]+$/.test(cleanTarget) && document.getElementById(cleanTarget)) {
          scrollToTarget(`#${cleanTarget}`)
        }
      })
    })

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1)
      if (raf2) window.cancelAnimationFrame(raf2)
    }
  }, [targetSection])
}
