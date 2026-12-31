import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSceneStore } from '../store/sceneStore'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(Math.max(value, 0), 1)
}

function clampVelocity(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(Math.max(value, -100), 100)
}

function computeWindowProgress(): number {
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    0,
  )
  if (maxScroll === 0) return 0
  return clamp01(window.scrollY / maxScroll)
}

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
  lenisInstance?.resize()
  ScrollTrigger.refresh()
}

export function scrollToTarget(selectorOrY: string | number) {
  if (typeof window === 'undefined') return

  if (typeof selectorOrY === 'string' && !document.querySelector(selectorOrY)) {
    return
  }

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

  let lastProgress = -1
  const emitProgress = (rawProgress: number) => {
    const next = clamp01(rawProgress)
    if (next !== lastProgress) {
      lastProgress = next
      onProgress(next)
    }
  }

  const onNativeScroll = () => {
    emitProgress(computeWindowProgress())
    ScrollTrigger.update()
  }

  let resizeRafId = 0
  const handleResize = () => {
    resizeRafId = 0
    lenisInstance?.resize()
    ScrollTrigger.refresh()
    emitProgress(computeWindowProgress())
  }
  const scheduleResize = () => {
    if (resizeRafId) return
    resizeRafId = window.requestAnimationFrame(handleResize)
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(scheduleResize)
      : null
  if (resizeObserver) {
    if (document.body) resizeObserver.observe(document.body)
    resizeObserver.observe(document.documentElement)
  }

  window.addEventListener('scroll', onNativeScroll, { passive: true })
  window.addEventListener('resize', scheduleResize, { passive: true })

  if (reducedMotion) {
    useSceneStore.getState().setScrollVelocity(0)
    onNativeScroll()
    return () => {
      window.removeEventListener('scroll', onNativeScroll)
      window.removeEventListener('resize', scheduleResize)
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId)
      resizeObserver?.disconnect()
      useSceneStore.getState().setScrollVelocity(0)
    }
  }

  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true })
  lenisInstance = lenis

  lenis.on('scroll', (l: Lenis) => {
    ScrollTrigger.update()
    const progress = Number.isFinite(l.progress)
      ? clamp01(l.progress)
      : computeWindowProgress()
    emitProgress(progress)
  })

  const tick = (time: number) => {
    lenis.raf(time * 1000)
    const rawVelocity = Number.isFinite(lenis.velocity) ? lenis.velocity : 0
    const targetVelocity =
      Math.abs(rawVelocity) > 0.01 ? clampVelocity(rawVelocity) : 0
    const currentVelocity = useSceneStore.getState().scrollVelocity
    const nextVelocity = currentVelocity + (targetVelocity - currentVelocity) * 0.25
    const finalVelocity =
      targetVelocity === 0 && Math.abs(nextVelocity) < 0.01
        ? 0
        : clampVelocity(nextVelocity)
    if (finalVelocity !== currentVelocity) {
      useSceneStore.getState().setScrollVelocity(finalVelocity)
    }
  }

  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  emitProgress(computeWindowProgress())

  return () => {
    gsap.ticker.remove(tick)
    window.removeEventListener('scroll', onNativeScroll)
    window.removeEventListener('resize', scheduleResize)
    if (resizeRafId) window.cancelAnimationFrame(resizeRafId)
    resizeObserver?.disconnect()
    lenis.destroy()
    if (lenisInstance === lenis) lenisInstance = null
    useSceneStore.getState().setScrollVelocity(0)
  }
}
