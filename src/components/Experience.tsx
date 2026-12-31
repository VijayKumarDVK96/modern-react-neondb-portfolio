import { useId, useState } from 'react'
import { m } from 'framer-motion'
import { useEducation, useExperience } from '../hooks/usePortfolio'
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

function cleanCopy(text: string): string {
  return text.replace(/[\u2013\u2014]/g, ' to ').replace(/-/g, ' ')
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
      viewport={{ once: true, amount: 0.2 }}
    >
      <div className="timeline__node">
        <div className="timeline__meta">
          <time className="timeline__date caption-4">{cleanCopy(item.period)}</time>
          {item.location && (
            <span className="timeline__location caption-4">
              <Icon name="FaLocationDot" size={14} />
              <span>{item.location}</span>
            </span>
          )}
        </div>

        <h3 className="timeline__title heading-6">
          {collapsible ? (
            <button
              type="button"
              className="timeline__trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={onToggle}
            >
              <span>{cleanCopy(item.role ?? item.degree ?? '')}</span>
              <span className={`timeline__chevron ${isOpen ? 'is-open' : ''}`} aria-hidden="true">
                <Icon name="FaChevronDown" size={16} />
              </span>
            </button>
          ) : (
            <span className="timeline__trigger">{cleanCopy(item.role ?? item.degree ?? '')}</span>
          )}
        </h3>

        <p className="timeline__org body-6">
          <span>{cleanCopy(item.company ?? item.institution ?? '')}</span>
          {item.type && <span className="timeline__type caption-4">{cleanCopy(item.type)}</span>}
        </p>

        {collapsible && (
          <div
            id={panelId}
            className={`timeline__panel ${isOpen ? 'is-open' : ''}`}
            aria-hidden={!isOpen}
          >
            <div className="timeline__panel-inner">
              <ul className="timeline__highlights body-6">
                {item.highlights.map((h, i) => (
                  <li key={i}>{cleanCopy(h)}</li>
                ))}
              </ul>

              {item.technologies && item.technologies.length > 0 && (
                <ul className="tech-tags">
                  {item.technologies.map((t) => (
                    <li key={t} className="caption-4">
                      {cleanCopy(t)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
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

  return (
    <section id="experience" className="section experience-section" aria-labelledby="experience-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow caption-4">04 / Career path</span>
          <h2 id="experience-heading" className="section__title heading-3">
            Experience and education
          </h2>
          <p className="section__subtitle body-3">
            Progression across FinOps platforms, enterprise travel systems, and full stack web
            engineering.
          </p>
        </header>

        <div className="filter-pills exp-tabs" role="tablist" aria-label="Career timeline view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'work'}
            className={`filter-pill button-sm ${activeTab === 'work' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('work')}
          >
            Work experience
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'education'}
            className={`filter-pill button-sm ${activeTab === 'education' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('education')}
          >
            Education
          </button>
        </div>

        {isLoading && (
          <div className="timeline" aria-hidden="true">
            <div className="skeleton-card skeleton-card--sm" />
            <div className="skeleton-card skeleton-card--sm" />
          </div>
        )}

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
