import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { useProjects, type Project } from '../hooks/usePortfolio'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { setScrollPaused } from '../motion/scroll'
import { modalOverlay, modalPanel, reveal } from '../motion/variants'
import { Icon } from './Icon'
import { TiltCard } from './TiltCard'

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

export function Projects() {
  const { data: projects, isLoading } = useProjects()
  const activeProjects = useMemo(
    () => (projects ?? []).filter((p) => p.active !== false),
    [projects],
  )
  const [selected, setSelected] = useState<ProjectWithGallery | null>(null)
  const [slideIndex, setSlideIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [expandedTechIds, setExpandedTechIds] = useState<Record<number, boolean>>({})
  const triggerRef = useRef<HTMLElement | null>(null)
  const modalRef = useRef<HTMLDivElement | null>(null)
  const lightboxRef = useRef<HTMLDivElement | null>(null)

  useDialogFocus(Boolean(selected && !lightboxOpen), modalRef)
  useDialogFocus(Boolean(selected && lightboxOpen), lightboxRef)

  const galleryImages = useMemo(() => getProjectImages(selected), [selected])
  const activeImage = galleryImages[slideIndex] ?? galleryImages[0] ?? null

  function openProject(project: ProjectWithGallery, triggerEl?: HTMLElement | null) {
    if (triggerEl) triggerRef.current = triggerEl
    setSlideIndex(0)
    setLightboxOpen(false)
    setSelected(project)
  }

  function closeModal() {
    setLightboxOpen(false)
    setSelected(null)
    triggerRef.current?.focus()
  }

  function prevSlide() {
    if (galleryImages.length <= 1) return
    setSlideIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  function nextSlide() {
    if (galleryImages.length <= 1) return
    setSlideIndex((prev) => (prev + 1) % galleryImages.length)
  }

  useEffect(() => {
    setScrollPaused(Boolean(selected))
    return () => setScrollPaused(false)
  }, [selected])

  useEffect(() => {
    if (!selected) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false)
          return
        }
        setSelected(null)
        triggerRef.current?.focus()
      } else if (event.key === 'ArrowLeft' && galleryImages.length > 1) {
        setSlideIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
      } else if (event.key === 'ArrowRight' && galleryImages.length > 1) {
        setSlideIndex((prev) => (prev + 1) % galleryImages.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected, lightboxOpen, galleryImages.length])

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
                      onClick={(e) => {
                        const trigger = e.currentTarget.querySelector<HTMLButtonElement>(
                          '.project-card__trigger',
                        )
                        openProject(project, trigger)
                      }}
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
                              openProject(project, e.currentTarget)
                            }}
                          >
                            {project.title}
                          </button>
                        </h3>

                        <p className="project-card__desc">{project.description}</p>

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

      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {selected && (
                <m.div
                  className="project-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="project-modal-title"
                  data-lenis-prevent
                  variants={modalOverlay}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onClick={closeModal}
                >
                  <m.div
                    ref={modalRef}
                    tabIndex={-1}
                    className="project-modal__content"
                    data-lenis-prevent
                    variants={modalPanel}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  >
              <button
                type="button"
                className="project-modal__close"
                aria-label="Close project details"
                onClick={closeModal}
              >
                <Icon name="FaTimes" size={18} />
              </button>

              <p className="project-modal__category">{selected.category}</p>
              <h3 id="project-modal-title" className="project-modal__title">
                {selected.title}
              </h3>

              {galleryImages.length > 0 && activeImage && (
                <div className="project-carousel" aria-roledescription="carousel" aria-label="Project screenshots">
                  <div className="project-carousel__stage">
                    <button
                      type="button"
                      className="project-carousel__image-btn"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`View ${selected.title} screenshot ${slideIndex + 1} in full screen`}
                    >
                      <AnimatePresence mode="wait">
                        <m.img
                          key={activeImage}
                          src={activeImage}
                          alt={`${selected.title} screenshot ${slideIndex + 1} of ${galleryImages.length}`}
                          width={960}
                          height={540}
                          initial={{ opacity: 0.4, scale: 0.99 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.4 }}
                          transition={{ duration: 0.2 }}
                        />
                      </AnimatePresence>
                      {galleryImages.length > 1 && (
                        <span className="project-carousel__counter" aria-hidden="true">
                          {slideIndex + 1} / {galleryImages.length}
                        </span>
                      )}
                      <span className="project-carousel__zoom" aria-hidden="true">
                        <Icon name="FaExpand" size={13} />
                        <span>View Full Screen</span>
                      </span>
                    </button>

                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="project-carousel__nav project-carousel__nav--prev"
                          aria-label="Previous screenshot"
                          onClick={prevSlide}
                        >
                          <Icon name="FaChevronLeft" size={14} />
                        </button>
                        <button
                          type="button"
                          className="project-carousel__nav project-carousel__nav--next"
                          aria-label="Next screenshot"
                          onClick={nextSlide}
                        >
                          <Icon name="FaChevronRight" size={14} />
                        </button>
                      </>
                    )}
                  </div>

                  {galleryImages.length > 1 && (
                    <div className="project-carousel__thumbs" role="tablist" aria-label="Screenshot slides">
                      {galleryImages.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={idx === slideIndex}
                          aria-label={`View screenshot ${idx + 1}`}
                          className={`project-carousel__thumb ${idx === slideIndex ? 'is-active' : ''}`}
                          onClick={() => setSlideIndex(idx)}
                        >
                          <img src={imgUrl} alt="" loading="lazy" width={120} height={68} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="project-modal__desc">{selected.description}</p>

              <h4 className="project-modal__subtitle">Highlights</h4>
              <ul className="project-modal__list">
                {selected.longDescription.map((h: string) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>

              <h4 className="project-modal__subtitle">Tech stack</h4>
              <ul className="tech-tags">
                {selected.tech.map((t: string) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>

              <div className="project-modal__links">
                <a
                  href={selected.repoUrl ?? undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                >
                  Source: {selected.title.split('—')[0].trim()}
                </a>
                {selected.liveUrl && (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary"
                  >
                    Live demo: {selected.title.split('—')[0].trim()}
                  </a>
                )}
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && lightboxOpen && activeImage && (
          <m.div
            className="project-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.title} full screen gallery`}
            data-lenis-prevent
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              ref={lightboxRef}
              tabIndex={-1}
              className="project-lightbox__inner"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="project-lightbox__bar">
                <span className="project-lightbox__counter">
                  {selected.title.split('—')[0].trim()} · {slideIndex + 1} / {galleryImages.length}
                </span>
                <button
                  type="button"
                  className="project-lightbox__close"
                  aria-label="Exit full screen"
                  onClick={() => setLightboxOpen(false)}
                >
                  <Icon name="FaTimes" size={18} />
                </button>
              </div>

              <div className="project-lightbox__stage">
                {galleryImages.length > 1 && (
                  <button
                    type="button"
                    className="project-lightbox__nav project-lightbox__nav--prev"
                    aria-label="Previous image"
                    onClick={prevSlide}
                  >
                    <Icon name="FaChevronLeft" size={18} />
                  </button>
                )}

                <AnimatePresence mode="wait">
                  <m.img
                    key={activeImage}
                    src={activeImage}
                    alt={`${selected.title} full screen screenshot ${slideIndex + 1}`}
                    className="project-lightbox__img"
                    initial={{ opacity: 0.35, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.2 }}
                  />
                </AnimatePresence>

                {galleryImages.length > 1 && (
                  <button
                    type="button"
                    className="project-lightbox__nav project-lightbox__nav--next"
                    aria-label="Next image"
                    onClick={nextSlide}
                  >
                    <Icon name="FaChevronRight" size={18} />
                  </button>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="project-lightbox__thumbs" role="tablist" aria-label="Full screen slides">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`fs-${imgUrl}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      aria-label={`View full screen screenshot ${idx + 1}`}
                      className={`project-lightbox__thumb ${idx === slideIndex ? 'is-active' : ''}`}
                      onClick={() => setSlideIndex(idx)}
                    >
                      <img src={imgUrl} alt="" loading="lazy" width={120} height={68} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
          </>,
          document.body,
        )}
    </section>
  )
}
