import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSceneStore, type SectionId } from '../store/sceneStore'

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

export function useScrollReveals(scopeRef: RefObject<HTMLElement | null>, key: string) {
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
  }, [key])

  useEffect(() => {
    const scope = scopeRef.current
    if (!scope || typeof window === 'undefined') return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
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

        // Scrubbed word-by-word opacity reveal on Specializations statement
        const scrubWords = gsap.utils.toArray<HTMLElement>('.js-scrub-word')
        if (scrubWords.length > 0) {
          gsap.fromTo(
            scrubWords,
            { opacity: 0.28 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: 'none',
              scrollTrigger: {
                trigger: '.js-scrub-statement',
                start: 'top 85%',
                end: 'bottom 45%',
                scrub: 0.7,
              },
            },
          )
        }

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

        // Subtle Hero ID card parallax
        const heroCard = scope.querySelector<HTMLElement>('.hero-section__card-col')
        if (heroCard) {
          gsap.to(heroCard, {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          })
        }
      }, scope)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [scopeRef, key])
}
