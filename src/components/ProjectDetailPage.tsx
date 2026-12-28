import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjects, type Project } from '../hooks/usePortfolio'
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

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: projects, isLoading } = useProjects()
  const [slideIndex, setSlideIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const project = useMemo(() => {
    if (!projects || !id) return null
    const numericId = Number(id)
    return (
      projects.find((p) => p.id === numericId || String(p.id) === id) ?? null
    ) as ProjectWithGallery | null
  }, [projects, id])

  const galleryImages = useMemo(() => getProjectImages(project), [project])
  const activeImage = galleryImages[slideIndex] ?? galleryImages[0] ?? null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    setSlideIndex(0)
    setLightboxOpen(false)
  }, [id])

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

  if (isLoading) {
    return (
      <div className="project-detail-page">
        <div className="container">
          <div className="admin-loading-screen">
            <span className="status-dot" />
            <span>Loading project…</span>
          </div>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="project-detail-page">
        <div className="container project-detail-empty">
          <h1>Project not found</h1>
          <p>The project you are looking for does not exist or has been removed.</p>
          <Link to="/#projects" className="btn btn--primary">
            <Icon name="FaArrowLeft" size={14} />
            <span>Back to Projects</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="project-detail-page">
      <div className="container">
        <nav className="project-detail-nav" aria-label="Breadcrumb">
          <Link to="/#projects" className="auth-back-link">
            <Icon name="FaArrowLeft" size={14} />
            <span>Back to Projects</span>
          </Link>
        </nav>

        <article className="project-detail">
          <header className="project-detail__header">
            <span className="project-detail__category">{project.category}</span>
            <h1 className="project-detail__title">{project.title}</h1>

            <div className="project-detail__actions">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                >
                  <Icon name="FaArrowUpRightFromSquare" size={14} />
                  <span>Live Demo</span>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--secondary"
                >
                  <Icon name="FaGithub" size={15} />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </header>

          {galleryImages.length > 0 && (
            <section className="project-slider" aria-label="Project gallery">
              <div className="project-slider__stage">
                <button
                  type="button"
                  className="project-slider__zoom-trigger"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open image in lightbox"
                >
                  <img
                    src={activeImage ?? undefined}
                    alt={`${project.title} screenshot ${slideIndex + 1}`}
                    className="project-slider__image"
                  />
                  <span className="project-slider__zoom-badge">
                    <Icon name="FaExpand" size={13} />
                    <span>View Fullscreen</span>
                  </span>
                </button>

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="project-slider__arrow project-slider__arrow--prev"
                      onClick={prevSlide}
                      aria-label="Previous image"
                    >
                      <Icon name="FaChevronLeft" size={16} />
                    </button>
                    <button
                      type="button"
                      className="project-slider__arrow project-slider__arrow--next"
                      onClick={nextSlide}
                      aria-label="Next image"
                    >
                      <Icon name="FaChevronRight" size={16} />
                    </button>
                    <span className="project-slider__counter">
                      {slideIndex + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="project-slider__thumbs" role="tablist" aria-label="Image thumbnails">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      className={`project-slider__thumb ${idx === slideIndex ? 'is-active' : ''}`}
                      onClick={() => setSlideIndex(idx)}
                    >
                      <img src={imgUrl} alt={`${project.title} thumbnail ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          <div className="project-detail__grid">
            <div className="project-detail__content">
              <h2 className="project-detail__section-heading">Overview</h2>
              {isHtmlContent(project.description) ? (
                <div
                  className="project-detail__richtext"
                  dangerouslySetInnerHTML={{ __html: project.description }}
                />
              ) : (
                <p className="project-detail__text">{project.description}</p>
              )}
            </div>

            <aside className="project-detail__sidebar">
              <div className="project-detail__meta-card">
                <h2 className="project-detail__section-heading">Tech Stack</h2>
                <ul className="tech-tags">
                  {project.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </article>
      </div>

      {lightboxOpen && activeImage && (
        <div
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="project-lightbox__close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
          >
            <Icon name="FaXmark" size={20} />
          </button>

          <div className="project-lightbox__content" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage}
              alt={`${project.title} fullscreen ${slideIndex + 1}`}
              className="project-lightbox__image"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  className="project-slider__arrow project-slider__arrow--prev"
                  onClick={prevSlide}
                  aria-label="Previous image"
                >
                  <Icon name="FaChevronLeft" size={18} />
                </button>
                <button
                  type="button"
                  className="project-slider__arrow project-slider__arrow--next"
                  onClick={nextSlide}
                  aria-label="Next image"
                >
                  <Icon name="FaChevronRight" size={18} />
                </button>
                <span className="project-slider__counter">
                  {slideIndex + 1} / {galleryImages.length}
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
