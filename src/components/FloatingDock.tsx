import { useEffect, useState } from 'react'
import { scrollToTarget } from '../motion/scroll'
import { Icon } from './Icon'

const DOCK_ITEMS = [
  { id: 'home', label: 'Home', icon: 'FaHouse' },
  { id: 'about', label: 'Capabilities', icon: 'FaLayerGroup' },
  { id: 'projects', label: 'Projects', icon: 'FaFolderOpen' },
  { id: 'skills', label: 'Skills', icon: 'FaCode' },
  { id: 'experience', label: 'Experience', icon: 'FaBriefcase' },
  { id: 'certifications', label: 'Credentials', icon: 'FaCertificate' },
  { id: 'contact', label: 'Contact', icon: 'FaEnvelope' },
]

export function FloatingDock() {
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    let rafId = 0

    const updateActive = () => {
      rafId = 0
      const midpoint = window.innerHeight * 0.42
      let current = 'home'

      for (const item of DOCK_ITEMS) {
        const el = document.getElementById(item.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= midpoint) {
          current = item.id
        }
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateActive)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    updateActive()

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <nav className="floating-dock" aria-label="Section quick navigation">
      {DOCK_ITEMS.map((item) => {
        const isActive = activeId === item.id
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`floating-dock__item ${isActive ? 'is-active' : ''}`}
            aria-label={item.label}
            aria-current={isActive ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault()
              scrollToTarget(item.id === 'home' ? 0 : `#${item.id}`)
            }}
          >
            <Icon name={item.icon} size={15} />
            <span className="floating-dock__tooltip" role="presentation">
              {item.label}
            </span>
          </a>
        )
      })}
    </nav>
  )
}
