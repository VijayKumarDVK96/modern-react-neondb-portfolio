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

export function Skills() {
  const { data: skills, isLoading } = useSkills()
  const { data: categories } = useSkillCategories()
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = { all: 'All' }
    for (const c of categories ?? []) map[c.slug] = c.label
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
          <span className="section__eyebrow">03 / Tech Stack</span>
          <h2 id="skills-heading" className="section__title">
            Skills &amp; Technologies
          </h2>
          <p className="section__subtitle">
            Core languages, frameworks, cloud platforms, and developer tooling.
          </p>
        </header>

        {isLoading && <p className="section__subtitle">Loading…</p>}

        {!isLoading && skills && skills.length > 0 && (
          <>
            <div className="skills-tabs" role="tablist" aria-label="Skill categories">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className="skills-tab"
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
                  style={{ '--skill-color': skill.color } as React.CSSProperties}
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
                    <span className="skill-card__name">{skill.name}</span>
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
