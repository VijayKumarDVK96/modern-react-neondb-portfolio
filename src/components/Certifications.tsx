import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { useCertifications, type Certification } from '../hooks/usePortfolio'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { setScrollPaused } from '../motion/scroll'
import { modalOverlay, modalPanel, reveal } from '../motion/variants'
import { Icon } from './Icon'

const IMAGE_EXT_RE = /\.(jpeg|jpg|png|webp)(\?|$)/i
const AWARD_RE = /\baward\b/i

const FILTER_OPTIONS = ['Certifications', 'Awards'] as const
type FilterOption = (typeof FILTER_OPTIONS)[number]

function isAward(cert: Certification): boolean {
  return AWARD_RE.test(cert.name) || AWARD_RE.test(cert.credentialId ?? '')
}

function cleanCopy(text: string): string {
  return text.replace(/-/g, ' ')
}

export function Certifications() {
  const { data: certifications, isLoading } = useCertifications()
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Certifications')
  const [previewCert, setPreviewCert] = useState<Certification | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const modalRef = useRef<HTMLDivElement | null>(null)

  useDialogFocus(Boolean(previewCert), modalRef)

  const filtered = useMemo(() => {
    if (!certifications) return []
    return certifications.filter((c) =>
      activeFilter === 'Awards' ? isAward(c) : !isAward(c),
    )
  }, [certifications, activeFilter])

  useEffect(() => {
    setScrollPaused(Boolean(previewCert))
    return () => setScrollPaused(false)
  }, [previewCert])

  useEffect(() => {
    if (!previewCert) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewCert(null)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewCert])

  function closePreview() {
    setPreviewCert(null)
    triggerRef.current?.focus()
  }

  return (
    <section
      id="certifications"
      className="section certifications-section"
      aria-labelledby="certifications-heading"
    >
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow caption-4">05 / Credentials</span>
          <h2 id="certifications-heading" className="section__title heading-3">
            Certifications and awards
          </h2>
          <p className="section__subtitle body-3">
            Verified credentials across cloud infrastructure, generative AI, and full stack
            development.
          </p>
        </header>

        {isLoading && (
          <div className="certs-grid" aria-hidden="true">
            <div className="skeleton-card skeleton-card--md" />
            <div className="skeleton-card skeleton-card--md" />
            <div className="skeleton-card skeleton-card--md" />
          </div>
        )}

        {!isLoading && certifications && (
          <>
            <div className="filter-pills cert-filters" role="group" aria-label="Filter certifications and awards">
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option
                return (
                  <button
                    key={option}
                    type="button"
                    className={`filter-pill button-sm ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(option)}
                  >
                    {option}
                  </button>
                )
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <p className="body-6">No entries match this filter yet.</p>
              </div>
            ) : (
              <div className="certs-grid">
                {filtered.map((cert: Certification, idx: number) => {
                  const previewUrl =
                    cert.image || (IMAGE_EXT_RE.test(cert.url) ? cert.url : null)
                  const hasPhoto = Boolean(previewUrl)

                  return (
                    <m.article
                      key={cert.id}
                      className="cert-card"
                      variants={reveal}
                      custom={idx}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                    >
                      <div className="cert-card__media">
                        {previewUrl ? (
                          <button
                            type="button"
                            className="cert-card__media-btn"
                            aria-label={`Preview ${cleanCopy(cert.name)}`}
                            onClick={(e) => {
                              triggerRef.current = e.currentTarget
                              setPreviewCert(cert)
                            }}
                          >
                            <img
                              src={previewUrl}
                              alt={`${cleanCopy(cert.name)} certificate`}
                              loading="lazy"
                            />
                          </button>
                        ) : (
                          <div className="cert-card__placeholder" aria-hidden="true">
                            <Icon name="FaAward" size={28} />
                            <span className="caption-4">{cert.issuer}</span>
                          </div>
                        )}
                      </div>

                      <div className="cert-card__body">
                        <div className="cert-card__head">
                          <span className="cert-card__issuer caption-4">{cert.issuer}</span>
                          <time className="cert-card__date caption-4">{cert.date}</time>
                        </div>

                        <h3 className="cert-card__title title-3">{cleanCopy(cert.name)}</h3>

                        {cert.credentialId && (
                          <p className="cert-card__id caption-5">ID {cert.credentialId}</p>
                        )}

                        <div className="cert-card__actions">
                          {hasPhoto && (
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm button-sm"
                              onClick={(e) => {
                                triggerRef.current = e.currentTarget
                                setPreviewCert(cert)
                              }}
                            >
                              <Icon name="FaExpand" size={14} />
                              <span>Preview</span>
                            </button>
                          )}
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--ghost btn--sm button-sm"
                          >
                            <span>Verify</span>
                            <Icon name="FaArrowUpRightFromSquare" size={14} />
                          </a>
                        </div>
                      </div>
                    </m.article>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewCert && (
              <m.div
                className="project-modal"
                variants={modalOverlay}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={closePreview}
              >
                <m.div
                  ref={modalRef}
                  className="project-modal__content"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="cert-modal-title"
                  variants={modalPanel}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="project-modal__close"
                    aria-label="Close certificate preview"
                    onClick={closePreview}
                  >
                    <Icon name="FaTimes" size={16} />
                  </button>

                  <span className="project-modal__category caption-4">
                    {previewCert.issuer}, {previewCert.date}
                  </span>
                  <h3 id="cert-modal-title" className="project-modal__title heading-6">
                    {cleanCopy(previewCert.name)}
                  </h3>

                  {(previewCert.image || IMAGE_EXT_RE.test(previewCert.url)) && (
                    <div className="project-carousel__stage">
                      <img
                        src={previewCert.image || previewCert.url}
                        alt={`${cleanCopy(previewCert.name)} certificate`}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  )}

                  <div className="project-card__links">
                    <a
                      href={previewCert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--primary btn--sm button-sm"
                    >
                      <span>Open official credential</span>
                      <Icon name="FaArrowUpRightFromSquare" size={14} />
                    </a>
                  </div>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  )
}
