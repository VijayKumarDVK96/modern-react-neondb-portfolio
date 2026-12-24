import { useEffect, useId, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { useEducation, useExperience } from '../hooks/usePortfolio'
import { refreshScroll } from '../motion/scroll'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'

type TimelineItem = {
  role?: string
  degree?: string
  company?: string
  institution?: string
  location?: string | null
  period: string
  type?: string | null
  highlights: string[]
  technologies?: string[]
}

function TimelineEntry({
  item,
  index,
  isOpen,
  onToggle,
  collapsible = true,
}: {
  item: TimelineItem
  index: number
  isOpen: boolean
  onToggle: () => void
  collapsible?: boolean
}) {
  const panelId = useId()

  return (
    <m.li
      className={`timeline__item ${isOpen ? 'is-open' : ''}`}
      variants={reveal}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
    >
      <div className="timeline__node">
        <div className="timeline__meta">
          <time className="timeline__date">{item.period}</time>
          {item.location && (
            <span className="timeline__location">
              <Icon name="FaLocationDot" size={12} />
              <span>{item.location}</span>
            </span>
          )}
        </div>

        <h3 className="timeline__title">
          {collapsible ? (
            <button
              type="button"
              className="timeline__trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={onToggle}
            >
              <span>{item.role ?? item.degree}</span>
              <span className={`timeline__chevron ${isOpen ? 'is-open' : ''}`} aria-hidden="true">
                <Icon name="FaChevronDown" size={13} />
              </span>
            </button>
          ) : (
            <span className="timeline__trigger">{item.role ?? item.degree}</span>
          )}
        </h3>

        <p className="timeline__org">
          <span>{item.company ?? item.institution}</span>
          {item.type && <span className="timeline__type">{item.type}</span>}
        </p>

        {collapsible && (
          <AnimatePresence initial={false}>
            {isOpen && (
              <m.div
                id={panelId}
                className="timeline__panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="timeline__panel-inner">
                  <ul className="timeline__highlights">
                    {item.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>

                  {item.technologies && item.technologies.length > 0 && (
                    <ul className="tech-tags">
                      {item.technologies.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </m.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </m.li>
  )
}

export function Experience() {
  const { data: experience, isLoading: expLoading } = useExperience()
  const { data: education, isLoading: eduLoading } = useEducation()
  const [activeTab, setActiveTab] = useState<'work' | 'education'>('work')
  const [openWorkIndex, setOpenWorkIndex] = useState<number | null>(0)

  const isLoading = expLoading || eduLoading

  useEffect(() => {
    refreshScroll()
  }, [openWorkIndex, activeTab])

  return (
    <section id="experience" className="section experience-section" aria-labelledby="experience-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow">04 / Career Path</span>
          <h2 id="experience-heading" className="section__title">
            Experience &amp; Education
          </h2>
          <p className="section__subtitle">
            Progression across FinOps platforms, enterprise travel systems, and full-stack web engineering.
          </p>
        </header>

        <div className="exp-tabs" role="tablist" aria-label="Career timeline view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'work'}
            className={`exp-tab ${activeTab === 'work' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('work')}
          >
            Work Experience
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'education'}
            className={`exp-tab ${activeTab === 'education' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('education')}
          >
            Education
          </button>
        </div>

        {isLoading && <p className="section__subtitle">Loading…</p>}

        {!isLoading && activeTab === 'work' && experience && (
          <ol className="timeline">
            {experience.map((item, idx) => (
              <TimelineEntry
                key={`${item.company}-${item.period}`}
                item={item}
                index={idx}
                isOpen={openWorkIndex === idx}
                onToggle={() => setOpenWorkIndex((prev) => (prev === idx ? null : idx))}
              />
            ))}
          </ol>
        )}

        {!isLoading && activeTab === 'education' && education && (
          <ol className="timeline">
            {education.map((item, idx) => (
              <TimelineEntry
                key={`${item.institution}-${item.period}`}
                item={item}
                index={idx}
                isOpen={false}
                onToggle={() => {}}
                collapsible={false}
              />
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
