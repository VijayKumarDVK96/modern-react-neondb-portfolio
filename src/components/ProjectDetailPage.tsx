import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjects, type Project } from '../hooks/usePortfolio'
import { Header } from './Header'
import { Footer } from './Footer'
import { Icon } from './Icon'

type ProjectWithGallery = Project & {
  images?: string[]
}

function getProjectImages(project: ProjectWithGallery | null): string[] {
  if (!project) return []
  const merged = [
    ...(project.image ? [project.image] : []),
    ...(Array.isArray(project.images) ? project.images : []),
  ].filter(Boolean)
  return Array.from(new Set(merged))
}

function isHtmlContent(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text)
}

function cleanCopy(text: string): string {
  return text.replace(/[\u2013\u2014]/g, ', ').replace(/-/g, ' ')
}

function stripHtml(html: string): string {
  const withoutTags = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (typeof document === 'undefined') return withoutTags
  const txt = document.createElement('textarea')
  txt.innerHTML = withoutTags
  return txt.value
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: projects, isLoading } = useProjects()
  const [slideIndex, setSlideIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const activeList = useMemo(
    () => (projects ?? []).filter((p) => p.active !== false),
    [projects],
  )

  const currentIndex = useMemo(() => {
    if (!id) return -1
    const numericId = Number(id)
    return activeList.findIndex((p) => p.id === numericId || String(p.id) === id)
  }, [activeList, id])

  const project = (currentIndex >= 0 ? activeList[currentIndex] : null) as ProjectWithGallery | null
  const prevProject =
    currentIndex > 0 ? activeList[currentIndex - 1] : activeList.length > 1 ? activeList[activeList.length - 1] : null
  const nextProject =
    currentIndex >= 0 && currentIndex < activeList.length - 1
      ? activeList[currentIndex + 1]
      : activeList.length > 1
        ? activeList[0]
        : null

  const galleryImages = useMemo(() => getProjectImages(project), [project])
  const safeSlideIndex = galleryImages.length > 0 ? slideIndex % galleryImages.length : 0
  const activeImage = galleryImages[safeSlideIndex] ?? galleryImages[0] ?? null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [id])

  useEffect(() => {
    if (project) {
      document.title = `${cleanCopy(project.title)} | Vijayakumar D`
    }
  }, [project])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false)
      } else if (event.key === 'ArrowLeft' && galleryImages.length > 1) {
        setSlideIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
      } else if (event.key === 'ArrowRight' && galleryImages.length > 1) {
        setSlideIndex((prev) => (prev + 1) % galleryImages.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, galleryImages.length])

  function prevSlide() {
    if (galleryImages.length <= 1) return
    setSlideIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  function nextSlide() {
    if (galleryImages.length <= 1) return
    setSlideIndex((prev) => (prev + 1) % galleryImages.length)
  }

  const summaryText = project ? cleanCopy(stripHtml(project.description)) : ''

  return (
    <div className="portfolio-shell">
      <Header />

      <main id="main-content" className="portfolio-main project-detail-page">
        <div className="container">
          <nav className="project-detail-nav" aria-label="Breadcrumb">
            <Link to="/#projects" className="project-back-link button-sm">
              <Icon name="FaArrowLeft" size={16} />
              <span>Back to projects</span>
            </Link>
          </nav>

          {isLoading && (
            <div className="project-detail-skeleton" aria-hidden="true">
              <div className="skeleton-line skeleton-line--sm" />
              <div className="skeleton-line skeleton-line--lg" />
              <div className="project-detail__layout">
                <div className="skeleton-card skeleton-card--xl" />
                <div className="skeleton-card skeleton-card--md" />
              </div>
            </div>
          )}

          {!isLoading && !project && (
            <div className="empty-state project-detail-empty">
              <h1 className="heading-3">Project not found</h1>
              <p className="body-3">
                The project you requested is not available or may have been moved.
              </p>
              <Link to="/#projects" className="btn btn--primary button-md">
                <Icon name="FaArrowLeft" size={16} />
                <span>Back to projects</span>
              </Link>
            </div>
          )}

          {!isLoading && project && (
            <article className="project-detail">
              <header className="project-detail__header">
                <div className="project-detail__badges">
                  {project.category && (
                    <span className="project-detail__category caption-4">
                      {cleanCopy(project.category)}
                    </span>
                  )}
                  <span className="project-detail__count caption-4">
                    Project {currentIndex + 1} of {activeList.length}
                  </span>
                </div>

                <h1 className="project-detail__title heading-1 hero-headline">
                  {cleanCopy(project.title)}
                </h1>

                {summaryText && (
                  <p className="project-detail__lead body-3">
                    {summaryText.length > 220
                      ? `${summaryText.slice(0, 220).trimEnd()}...`
                      : summaryText}
                  </p>
                )}
              </header>

              <div className="project-detail__layout">
                <div className="project-detail__main">
                  {galleryImages.length > 0 ? (
                    <section
                      className="pd-gallery"
                      aria-label="Project image gallery"
                    >
                      <div className="pd-gallery__stage">
                        <button
                          type="button"
                          className="pd-gallery__zoom-btn"
                          onClick={() => setLightboxOpen(true)}
                          aria-label="Open screenshot in fullscreen view"
                        >
                          <img
                            src={activeImage ?? undefined}
                            alt={`${cleanCopy(project.title)} screenshot ${slideIndex + 1}`}
                            className="pd-gallery__image"
                          />
                          <span className="pd-gallery__zoom-badge caption-4">
                            <Icon name="FaExpand" size={14} />
                            <span>Inspect image</span>
                          </span>
                        </button>

                        {galleryImages.length > 1 && (
                          <>
                            <button
                              type="button"
                              className="pd-gallery__arrow pd-gallery__arrow--prev"
                              onClick={prevSlide}
                              aria-label="Previous screenshot"
                            >
                              <Icon name="FaChevronLeft" size={18} />
                            </button>
                            <button
                              type="button"
                              className="pd-gallery__arrow pd-gallery__arrow--next"
                              onClick={nextSlide}
                              aria-label="Next screenshot"
                            >
                              <Icon name="FaChevronRight" size={18} />
                            </button>
                            <span className="pd-gallery__counter caption-4">
                              {slideIndex + 1} / {galleryImages.length}
                            </span>
                          </>
                        )}
                      </div>

                      {galleryImages.length > 1 && (
                        <div className="pd-gallery__thumbs" role="tablist" aria-label="Gallery thumbnails">
                          {galleryImages.map((imgUrl, idx) => (
                            <button
                              key={`${imgUrl}-${idx}`}
                              type="button"
                              role="tab"
                              aria-selected={idx === slideIndex}
                              className={`pd-gallery__thumb ${idx === slideIndex ? 'is-active' : ''}`}
                              onClick={() => setSlideIndex(idx)}
                            >
                              <img
                                src={imgUrl}
                                alt={`${cleanCopy(project.title)} thumbnail ${idx + 1}`}
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </section>
                  ) : (
                    <div className="pd-gallery__empty">
                      <span className="heading-3">{project.title.charAt(0)}</span>
                      <p className="body-6">No preview screenshot uploaded for this project yet.</p>
                    </div>
                  )}

                  <section className="project-detail__overview" aria-labelledby="overview-heading">
                    <h2 id="overview-heading" className="heading-5 project-detail__section-heading">
                      Overview
                    </h2>
                    {isHtmlContent(project.description) ? (
                      <div
                        className="project-detail__richtext body-3"
                        dangerouslySetInnerHTML={{ __html: project.description }}
                      />
                    ) : (
                      <p className="project-detail__text body-3">{cleanCopy(project.description)}</p>
                    )}

                    {Array.isArray(project.longDescription) && project.longDescription.length > 0 && (
                      <div className="project-detail__highlights">
                        <h3 className="heading-6">Key engineering highlights</h3>
                        <ul className="project-detail__list body-3">
                          {project.longDescription.map((point, i) => (
                            <li key={i}>{cleanCopy(point)}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                </div>

                <aside className="project-detail__side" aria-label="Project details">
                  <div className="project-detail__card">
                    <h2 className="title-2">Project details</h2>

                    <div className="project-detail__meta-list">
                      {project.category && (
                        <div className="project-detail__meta-row">
                          <span className="caption-4 project-detail__meta-label">Category</span>
                          <span className="body-5">{cleanCopy(project.category)}</span>
                        </div>
                      )}
                      <div className="project-detail__meta-row">
                        <span className="caption-4 project-detail__meta-label">Technologies</span>
                        <span className="body-5">{project.tech.length}</span>
                      </div>
                    </div>

                    <div className="project-detail__stack-wrap">
                      <h3 className="caption-4 project-detail__meta-label">Tech stack</h3>
                      <ul className="tech-tags">
                        {project.tech.map((t) => (
                          <li key={t} className="caption-4">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {(project.liveUrl || project.repoUrl) && (
                      <div className="project-detail__actions">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--primary button-md"
                          >
                            <span>Visit live site</span>
                            <Icon name="FaArrowUpRightFromSquare" size={16} />
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--secondary button-md"
                          >
                            <Icon name="FaGithub" size={16} />
                            <span>View source code</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </aside>
              </div>

              {(prevProject || nextProject) && (
                <nav className="project-detail__pager" aria-label="Browse other projects">
                  {prevProject && prevProject.id !== project.id && (
                    <Link
                      to={`/projects/${prevProject.id}`}
                      className="project-pager-card"
                    >
                      <span className="caption-4 project-pager-card__label">
                        <Icon name="FaArrowLeft" size={14} />
                        <span>Previous project</span>
                      </span>
                      <span className="title-2 project-pager-card__title">
                        {cleanCopy(prevProject.title)}
                      </span>
                    </Link>
                  )}

                  {nextProject && nextProject.id !== project.id && (
                    <Link
                      to={`/projects/${nextProject.id}`}
                      className="project-pager-card project-pager-card--next"
                    >
                      <span className="caption-4 project-pager-card__label">
                        <span>Next project</span>
                        <Icon name="FaArrowRight" size={14} />
                      </span>
                      <span className="title-2 project-pager-card__title">
                        {cleanCopy(nextProject.title)}
                      </span>
                    </Link>
                  )}
                </nav>
              )}
            </article>
          )}
        </div>
      </main>

      <Footer />

      {lightboxOpen && activeImage && (
        <div
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen image viewer"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="project-lightbox__topbar" onClick={(e) => e.stopPropagation()}>
            <span className="title-4 project-lightbox__title">
              {project ? cleanCopy(project.title) : ''}
            </span>
            <span className="caption-4 project-lightbox__counter">
              {slideIndex + 1} / {galleryImages.length}
            </span>
            <button
              type="button"
              className="project-lightbox__close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen view"
            >
              <Icon name="FaXmark" size={18} />
            </button>
          </div>

          <div className="project-lightbox__content" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage}
              alt={`${project ? cleanCopy(project.title) : 'Project'} fullscreen ${slideIndex + 1}`}
              className="project-lightbox__image"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  className="pd-gallery__arrow pd-gallery__arrow--prev"
                  onClick={prevSlide}
                  aria-label="Previous screenshot"
                >
                  <Icon name="FaChevronLeft" size={18} />
                </button>
                <button
                  type="button"
                  className="pd-gallery__arrow pd-gallery__arrow--next"
                  onClick={nextSlide}
                  aria-label="Next screenshot"
                >
                  <Icon name="FaChevronRight" size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
