import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

export function setScrollPaused(paused: boolean) {
  if (!lenisInstance) return
  if (paused) {
    lenisInstance.stop()
  } else {
    lenisInstance.start()
  }
}

export function refreshScroll() {
  if (typeof window === 'undefined') return
  ScrollTrigger.refresh()
}

export function scrollToTarget(selectorOrY: string | number) {
  if (typeof window === 'undefined') return

  if (lenisInstance) {
    lenisInstance.scrollTo(selectorOrY, { duration: 0.9 })
    return
  }

  if (typeof selectorOrY === 'number') {
    window.scrollTo({ top: selectorOrY, behavior: 'auto' })
    return
  }

  const el = document.querySelector(selectorOrY)
  if (el) {
    el.scrollIntoView({ behavior: 'auto' })
  }
}

export function createScroll(
  onProgress: (progress: number) => void,
  reducedMotion: boolean,
) {
  if (typeof window === 'undefined') return () => {}

  if (reducedMotion) {
    const onScroll = () => {
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      )
      onProgress(Math.min(Math.max(window.scrollY / max, 0), 1))
      ScrollTrigger.update()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }

  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true })
  lenisInstance = lenis

  lenis.on('scroll', (l: Lenis) => {
    ScrollTrigger.update()
    onProgress(l.progress)
  })

  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    if (lenisInstance === lenis) lenisInstance = null
  }
}
