import { useEffect, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { scrollToTarget } from '../motion/scroll'
import { useSceneStore } from '../store/sceneStore'
import { Icon } from './Icon'

const SHOW_AFTER_PX = 240
const RING_RADIUS = 20
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function ScrollToTopButton() {
  const storeProgress = useSceneStore((s) => s.scrollProgress)
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      const nativeProgress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0

      setVisible(scrollTop > SHOW_AFTER_PX || storeProgress > 0.04)
      setProgress(Math.max(nativeProgress, storeProgress))
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [storeProgress])

  function handleClick() {
    scrollToTarget(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          className="scroll-to-top"
          onClick={handleClick}
          aria-label="Scroll to top"
          title="Back to top"
          initial={{ opacity: 0, scale: 0.75, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 16 }}
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg
            className="scroll-to-top__ring"
            viewBox="0 0 46 46"
            aria-hidden="true"
          >
            <circle
              className="scroll-to-top__ring-track"
              cx="23"
              cy="23"
              r={RING_RADIUS}
            />
            <circle
              className="scroll-to-top__ring-fill"
              cx="23"
              cy="23"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="scroll-to-top__icon">
            <Icon name="FaArrowUp" size={14} />
          </span>
        </m.button>
      )}
    </AnimatePresence>
  )
}
