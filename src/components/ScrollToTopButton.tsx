import { useEffect, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { scrollToTarget } from '../motion/scroll'
import { useSceneStore } from '../store/sceneStore'
import { Icon } from './Icon'

const SHOW_AFTER_PX = 320

export function ScrollToTopButton() {
  const storeProgress = useSceneStore((s) => s.scrollProgress)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let rafId = 0
    const updateScroll = () => {
      rafId = 0
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      setVisible(scrollTop > SHOW_AFTER_PX || storeProgress > 0.06)
    }
    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [storeProgress])

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          className="scroll-to-top"
          onClick={() => scrollToTarget(0)}
          aria-label="Scroll to top"
          title="Back to top"
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Icon name="FaArrowUp" size={16} />
        </m.button>
      )}
    </AnimatePresence>
  )
}
