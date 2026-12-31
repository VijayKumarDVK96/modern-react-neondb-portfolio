import { useSceneStore, type SectionId } from '../store/sceneStore'

const CHAPTER_META: Record<SectionId, { index: string; label: string }> = {
  home: { index: '01', label: 'HOME' },
  about: { index: '02', label: 'ABOUT' },
  projects: { index: '03', label: 'WORK' },
  skills: { index: '04', label: 'STACK' },
  experience: { index: '05', label: 'EXP' },
  certifications: { index: '06', label: 'CRED' },
  contact: { index: '07', label: 'PING' },
}

export function SpatialHud() {
  const activeSection = useSceneStore((s) => s.activeSection)
  const scrollProgress = useSceneStore((s) => s.scrollProgress)

  const chapter = CHAPTER_META[activeSection] ?? CHAPTER_META.home
  const clamped = Number.isFinite(scrollProgress)
    ? Math.min(Math.max(scrollProgress, 0), 1)
    : 0
  const percent = Math.round(clamped * 100)

  return (
    <aside
      className="spatial-hud"
      aria-label="Scroll chapter progress"
      data-chapter={activeSection}
    >
      <span className="spatial-hud__chapter">{chapter.index}/07</span>
      <div className="spatial-hud__track" aria-hidden="true">
        <span
          className="spatial-hud__fill"
          style={{ transform: `scaleY(${clamped})` }}
        />
      </div>
      <span className="spatial-hud__progress">
        {String(percent).padStart(2, '0')}%
      </span>
      <span className="spatial-hud__label">{chapter.label}</span>
    </aside>
  )
}
