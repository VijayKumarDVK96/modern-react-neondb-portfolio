import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { m } from 'framer-motion'
import { useProjects, type Project } from '../hooks/usePortfolio'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'

function stripHtml(html: string): string {
  const withoutTags = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (typeof document === 'undefined') return withoutTags
  const txt = document.createElement('textarea')
  txt.innerHTML = withoutTags
  return txt.value
}

function cleanCopy(text: string): string {
  return text.replace(/[\u2013\u2014]/g, ', ').replace(/-/g, ' ')
}

export function Projects() {
  const { data: projects, isLoading } = useProjects()
  const navigate = useNavigate()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [expandedTechIds, setExpandedTechIds] = useState<Record<number, boolean>>({})
  const [failedImageIds, setFailedImageIds] = useState<Record<number, boolean>>({})

  const activeProjects = useMemo(
    () => (projects ?? []).filter((p) => p.active !== false),
    [projects],
  )

  const categories = useMemo(() => {
    const set = new Set<string>()
    activeProjects.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return ['All', ...Array.from(set)]
  }, [activeProjects])

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return activeProjects
    return activeProjects.filter((p) => p.category === selectedCategory)
  }, [activeProjects, selectedCategory])

  function openProject(project: Project) {
    navigate(`/projects/${project.id}`)
  }

  return (
    <section
      id="projects"
      className="section projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <div className="section__header-row">
          <header className="section__header" style={{ marginBottom: 0 }}>
            <span className="section__eyebrow caption-4">02 / Selected work</span>
            <h2 id="projects-heading" className="section__title heading-3">
              Projects
            </h2>
            <p className="section__subtitle body-3">
              Production systems shipped across recruitment, education, travel, and FinOps.
            </p>
          </header>

          {!isLoading && categories.length > 2 && (
            <div className="filter-pills" role="tablist" aria-label="Filter projects by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`filter-pill button-sm ${selectedCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cleanCopy(cat)}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading && (
          <div className="projects-grid" aria-hidden="true">
            <div className="skeleton-card skeleton-card--lg" />
            <div className="skeleton-card skeleton-card--lg" />
          </div>
        )}

        {!isLoading && activeProjects.length === 0 && (
          <div className="empty-state">
            <h3 className="title-2">Projects are on the way</h3>
            <p className="body-6">
              New case studies are being prepared. You can browse active repositories on GitHub in
              the meantime.
            </p>
            <a
              href="https://github.com/VijayKumarDVK96"
              target="_blank"
              rel="noreferrer"
              className="btn btn--secondary button-sm"
            >
              <span>Visit GitHub profile</span>
              <Icon name="FaArrowUpRightFromSquare" size={14} />
            </a>
          </div>
        )}

        {!isLoading && filteredProjects.length > 0 && (
          <div className="projects-grid">
            {filteredProjects.map((project: Project, index: number) => {
              const showAllTech = Boolean(expandedTechIds[project.id])
              const visibleTech = showAllTech ? project.tech : project.tech.slice(0, 5)
              const extraCount = project.tech.length - 5
              const plainDescription = cleanCopy(stripHtml(project.description))
              const truncatedDescription =
                plainDescription.length > 180
                  ? `${plainDescription.slice(0, 180).trimEnd()}...`
                  : plainDescription

              return (
                <m.article
                  key={project.id}
                  className="project-card"
                  variants={reveal}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  onClick={() => openProject(project)}
                >
                  <div className="project-card__media">
                    {project.image && !failedImageIds[project.id] ? (
                      <img
                        src={project.image}
                        alt={`${cleanCopy(project.title)} preview`}
                        loading="lazy"
                        width={640}
                        height={360}
                        onError={() =>
                          setFailedImageIds((prev) => ({
                            ...prev,
                            [project.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <div className="project-card__placeholder heading-4" aria-hidden="true">
                        {project.title.charAt(0)}
                      </div>
                    )}
                    {project.category && (
                      <span className="project-card__category caption-4">
                        {cleanCopy(project.category)}
                      </span>
                    )}
                  </div>

                  <div className="project-card__body">
                    <h3 className="project-card__title title-1">
                      <button
                        type="button"
                        className="project-card__trigger"
                        onClick={(e) => {
                          e.stopPropagation()
                          openProject(project)
                        }}
                      >
                        {cleanCopy(project.title)}
                      </button>
                    </h3>

                    <p className="project-card__desc body-6">{truncatedDescription}</p>

                    <ul className="tech-tags">
                      {visibleTech.map((t: string) => (
                        <li key={t} className="caption-4">
                          {t}
                        </li>
                      ))}
                      {extraCount > 0 && (
                        <li>
                          <button
                            type="button"
                            className="tech-tag-more caption-4"
                            aria-expanded={showAllTech}
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpandedTechIds((prev) => ({
                                ...prev,
                                [project.id]: !prev[project.id],
                              }))
                            }}
                          >
                            {showAllTech ? 'Show less' : `+${extraCount}`}
                          </button>
                        </li>
                      )}
                    </ul>

                    <div className="project-card__links">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm button-sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          openProject(project)
                        }}
                      >
                        <span>View project</span>
                        <Icon name="FaArrowRight" size={14} />
                      </button>

                      <div className="project-card__quick-links">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--secondary btn--icon"
                            aria-label={`Open live site for ${cleanCopy(project.title)}`}
                            title="Visit live site"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Icon name="FaArrowUpRightFromSquare" size={16} />
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--secondary btn--icon"
                            aria-label={`View source code for ${cleanCopy(project.title)}`}
                            title="View source code"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Icon name="FaGithub" size={16} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </m.article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
