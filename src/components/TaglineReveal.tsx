import { useEffect, useRef, useState } from 'react'
import { useSceneStore } from '../store/sceneStore'

const LINES = [
  'Software should stay fast',
  'when your traffic grows',
  'and simple when your team ships.',
]

const ALL_WORDS = LINES.flatMap((line, lineIdx) =>
  line.split(' ').map((word, wordIdx) => ({
    word,
    lineIdx,
    key: `${lineIdx}-${wordIdx}`,
  })),
)

export function TaglineReveal() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)
  const [activeCount, setActiveCount] = useState(0)

  useEffect(() => {
    if (reducedMotion) return

    let rafId = 0

    const update = () => {
      rafId = 0
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const viewportH = window.innerHeight
      const start = viewportH * 0.85
      const end = viewportH * 0.35
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)))
      const count = Math.round(progress * ALL_WORDS.length)
      setActiveCount(count)
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [reducedMotion])

  let wordCursor = 0

  return (
    <section
      ref={sectionRef}
      className="section tagline-reveal-section"
      aria-label="Engineering philosophy"
    >
      <div className="container">
        <p className="tagline-reveal heading-2">
          {LINES.map((line, lineIdx) => {
            const words = line.split(' ')
            return (
              <span key={lineIdx} className="tagline-reveal__line">
                {words.map((word, wIdx) => {
                  const idx = wordCursor++
                  const isActive = reducedMotion || idx < activeCount
                  return (
                    <span
                      key={`${lineIdx}-${wIdx}`}
                      className={`tagline-reveal__word ${isActive ? 'is-active' : ''}`}
                    >
                      {word}
                      {wIdx < words.length - 1 ? ' ' : ''}
                    </span>
                  )
                })}
                {lineIdx < LINES.length - 1 && <br />}
              </span>
            )
          })}
        </p>
      </div>
    </section>
  )
}
