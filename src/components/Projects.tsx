import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { m } from 'framer-motion'
import { useProjects, type Project } from '../hooks/usePortfolio'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'
import { TiltCard } from './TiltCard'

function stripHtml(html: string): string {
  const withoutTags = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (typeof document === 'undefined') return withoutTags
  const txt = document.createElement('textarea')
  txt.innerHTML = withoutTags
  return txt.value
}

export function Projects() {
  const { data: projects, isLoading } = useProjects()
  const navigate = useNavigate()
  const activeProjects = useMemo(
    () => (projects ?? []).filter((p) => p.active !== false),
    [projects],
  )
  const [expandedTechIds, setExpandedTechIds] = useState<Record<number, boolean>>({})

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
        <header className="section__header">
          <span className="section__eyebrow">02 / Selected Work</span>
          <h2 id="projects-heading" className="section__title">
            Selected Projects
          </h2>
          <p className="section__subtitle">
            Production systems engineered across recruitment, education, travel, and FinOps.
          </p>
        </header>

        {isLoading && (
          <div className="projects-grid">
            <div className="project-skeleton" aria-hidden="true" />
            <div className="project-skeleton" aria-hidden="true" />
          </div>
        )}

        {!isLoading && activeProjects.length === 0 && (
          <p className="section__subtitle">
            Projects are being added.{' '}
            <a href="https://github.com/VijayKumarDVK96" target="_blank" rel="noreferrer">
              View GitHub profile
            </a>
            .
          </p>
        )}

        {!isLoading && activeProjects.length > 0 && (
          <div className="projects-grid">
            {activeProjects.map((project: Project, index: number) => {
              const showAllTech = Boolean(expandedTechIds[project.id])
              const visibleTech = showAllTech ? project.tech : project.tech.slice(0, 6)
              const extraCount = project.tech.length - 6
              const plainDescription = stripHtml(project.description)
              const truncatedDescription =
                plainDescription.length > 200
                  ? `${plainDescription.slice(0, 200).trimEnd()}...`
                  : plainDescription

              return (
                <m.div
                  key={project.id}
                  className={project.featured ? 'project-slot is-featured' : 'project-slot'}
                  variants={reveal}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                >
                  <TiltCard>
                    <article
                      className="project-card project-card--interactive"
                      onClick={() => openProject(project)}
                    >
                      <div className="project-card__media">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={`${project.title} preview`}
                            loading="lazy"
                            width={640}
                            height={400}
                          />
                        ) : (
                          <div className="project-card__placeholder" aria-hidden="true">
                            {project.title.charAt(0)}
                          </div>
                        )}
                        <span className="project-card__category">{project.category}</span>
                      </div>

                      <div className="project-card__body">
                        <h3 className="project-card__title">
                          <button
                            type="button"
                            className="project-card__trigger"
                            onClick={(e) => {
                              e.stopPropagation()
                              openProject(project)
                            }}
                          >
                            {project.title}
                          </button>
                        </h3>

                        <p className="project-card__desc">{truncatedDescription}</p>

                        <ul className="tech-tags">
                          {visibleTech.map((t: string) => (
                            <li key={t}>{t}</li>
                          ))}
                          {extraCount > 0 && (
                            <li>
                              <button
                                type="button"
                                className="tech-tag-more"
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
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn--primary btn--icon project-card__icon-link"
                              aria-label="Live Demo"
                              data-tooltip="Live Demo"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Icon name="FaArrowUpRightFromSquare" size={15} />
                            </a>
                          )}
                          <a
                            href={project.repoUrl ?? undefined}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--secondary btn--icon project-card__icon-link"
                            aria-label="Source Code"
                            data-tooltip="Source Code"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Icon name="FaGithub" size={17} />
                          </a>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </m.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
