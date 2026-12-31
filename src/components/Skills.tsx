import { useMemo, useState } from 'react'
import { m } from 'framer-motion'
import { useSkillCategories, useSkills } from '../hooks/usePortfolio'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'

interface SkillItem {
  name: string
  level: number
  icon: string
  image?: string | null
  color: string
  category: string
}

function cleanCopy(text: string): string {
  return text.replace(/-/g, ' ')
}

export function Skills() {
  const { data: skills, isLoading } = useSkills()
  const { data: categories } = useSkillCategories()
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = { all: 'All' }
    for (const c of categories ?? []) map[c.slug] = cleanCopy(c.label)
    return map
  }, [categories])

  const availableCategories = useMemo(() => {
    if (!skills) return ['all']
    const present = new Set(skills.map((s) => s.category))
    const ordered = (categories ?? []).map((c) => c.slug).filter((slug) => present.has(slug))
    const extras = Array.from(present).filter((slug) => !ordered.includes(slug))
    return ['all', ...ordered, ...extras]
  }, [skills, categories])

  const filteredSkills: SkillItem[] = useMemo(() => {
    if (!skills) return []
    if (activeCategory === 'all') return skills
    return skills.filter((s) => s.category === activeCategory)
  }, [skills, activeCategory])

  return (
    <section id="skills" className="section skills-section" aria-labelledby="skills-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow caption-4">03 / Tech stack</span>
          <h2 id="skills-heading" className="section__title heading-3">
            Skills and technologies
          </h2>
          <p className="section__subtitle body-3">
            Core languages, frameworks, cloud platforms, and developer tooling used in production.
          </p>
        </header>

        {isLoading && (
          <div className="skills-matrix" aria-hidden="true">
            <div className="skeleton-card skeleton-card--xs" />
            <div className="skeleton-card skeleton-card--xs" />
            <div className="skeleton-card skeleton-card--xs" />
            <div className="skeleton-card skeleton-card--xs" />
          </div>
        )}

        {!isLoading && skills && skills.length > 0 && (
          <>
            <div className="filter-pills skills-tabs" role="tablist" aria-label="Skill categories">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`filter-pill button-sm ${activeCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {categoryLabels[cat] ?? cat}
                </button>
              ))}
            </div>

            <div className="skills-matrix" role="tabpanel">
              {filteredSkills.map((skill, idx) => (
                <m.div
                  key={`${skill.category}-${skill.name}`}
                  className="skill-card"
                  variants={reveal}
                  custom={idx % 6}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                >
                  <div className="skill-card__id">
                    <span className="skill-card__icon" aria-hidden="true">
                      {skill.image ? (
                        <img
                          src={skill.image}
                          alt=""
                          width={18}
                          height={18}
                          style={{ objectFit: 'contain', borderRadius: 4 }}
                        />
                      ) : (
                        <Icon name={skill.icon} size={18} color={skill.color} />
                      )}
                    </span>
                    <span className="skill-card__name body-5">{cleanCopy(skill.name)}</span>
                  </div>
                </m.div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
