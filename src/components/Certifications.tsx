import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { useCertifications, type Certification } from '../hooks/usePortfolio'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { refreshScroll, setScrollPaused } from '../motion/scroll'
import { modalOverlay, modalPanel, reveal } from '../motion/variants'
import { Icon } from './Icon'
import { TiltCard } from './TiltCard'

const IMAGE_EXT_RE = /\.(jpeg|jpg|png|webp)(\?|$)/i

const ISSUER_ACCENTS: Record<string, string> = {
  upGrad: 'var(--color-accent-primary)',
  CloudFX: 'var(--color-accent-amber)',
  Eduonix: 'var(--color-accent-cyan)',
  IBM: 'var(--color-accent-emerald)',
}

const AWARD_RE = /\baward\b/i

const FILTER_OPTIONS = ['Certifications', 'Awards'] as const
type FilterOption = (typeof FILTER_OPTIONS)[number]

function isAward(cert: Certification): boolean {
  return AWARD_RE.test(cert.name) || AWARD_RE.test(cert.credentialId ?? '')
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
    refreshScroll()
  }, [activeFilter])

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
          <span className="section__eyebrow">05 / Credentials</span>
          <h2 id="certifications-heading" className="section__title">
            Certifications &amp; Awards
          </h2>
          <p className="section__subtitle">
            Verified credentials across cloud infrastructure, generative AI, and full-stack development.
          </p>
        </header>

        {isLoading && <p className="section__subtitle">Loading…</p>}

        {!isLoading && certifications && (
          <>
            <div className="cert-filters" role="group" aria-label="Filter certifications and awards">
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option
                return (
                  <button
                    key={option}
                    type="button"
                    className={`cert-filter ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(option)}
                  >
                    {option}
                  </button>
                )
              })}
            </div>

            {filtered.length === 0 ? (
              <p className="section__subtitle">No certifications match this filter.</p>
            ) : (
              <div className="certs-grid">
                {filtered.map((cert: Certification, idx: number) => {
                  const previewUrl =
                    cert.image || (IMAGE_EXT_RE.test(cert.url) ? cert.url : null)
                  const hasPhoto = Boolean(previewUrl)
                  const accent = ISSUER_ACCENTS[cert.issuer] ?? 'var(--color-accent-primary)'

                  return (
                    <m.div
                      key={cert.id}
                      className="cert-slot"
                      variants={reveal}
                      custom={idx}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                    >
                      <TiltCard>
                        <article
                          className="cert-card"
                          style={{ '--cert-accent': accent } as React.CSSProperties}
                        >
                          <div className="cert-card__media">
                            {previewUrl ? (
                              <button
                                type="button"
                                className="cert-card__media-btn"
                                aria-label={`Preview ${cert.name}`}
                                onClick={(e) => {
                                  triggerRef.current = e.currentTarget
                                  setPreviewCert(cert)
                                }}
                              >
                                <img
                                  src={previewUrl}
                                  alt={`${cert.name} certificate`}
                                  loading="lazy"
                                />
                              </button>
                            ) : (
                              <div className="cert-card__placeholder" aria-hidden="true">
                                <Icon name="FaAward" size={28} />
                                <span>{cert.issuer}</span>
                              </div>
                            )}
                          </div>

                          <div className="cert-card__body">
                            <div className="cert-card__head">
                              <span className="cert-card__issuer">{cert.issuer}</span>
                              <time className="cert-card__date">{cert.date}</time>
                            </div>

                            <h3 className="cert-card__title">{cert.name}</h3>

                            {cert.credentialId && (
                              <p className="cert-card__id">ID: {cert.credentialId}</p>
                            )}

                            <div className="cert-card__actions">
                              {hasPhoto && (
                                <button
                                  type="button"
                                  className="btn btn--secondary btn--sm"
                                  onClick={(e) => {
                                    triggerRef.current = e.currentTarget
                                    setPreviewCert(cert)
                                  }}
                                >
                                  <Icon name="FaExpand" size={12} />
                                  <span>Preview</span>
                                </button>
                              )}
                              <a
                                href={cert.url}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn--ghost btn--sm"
                              >
                                <span>Verify</span>
                                <Icon name="FaArrowUpRightFromSquare" size={12} />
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

                  <span className="project-modal__category">
                    {previewCert.issuer} · {previewCert.date}
                  </span>
                  <h3 id="cert-modal-title" className="project-modal__title">
                    {previewCert.name}
                  </h3>

                  {(previewCert.image || IMAGE_EXT_RE.test(previewCert.url)) && (
                    <div className="project-carousel__stage">
                      <img
                        src={previewCert.image || previewCert.url}
                        alt={`${previewCert.name} certificate`}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  )}

                  <div className="project-card__links">
                    <a
                      href={previewCert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--primary btn--sm"
                    >
                      <span>Open Official Credential</span>
                      <Icon name="FaArrowUpRightFromSquare" size={12} />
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
