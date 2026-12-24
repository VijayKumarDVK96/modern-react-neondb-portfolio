import { useRef, useState } from 'react'
import { useSceneStore } from '../store/sceneStore'
import { Icon } from './Icon'

type DeveloperIdCardProps = {
  name: string
  role: string
  location?: string | null
  avatar?: string | null
  email?: string | null
  github?: string | null
  linkedin?: string | null
  website?: string | null
  experienceText?: string | null
}

const CORE_STACK = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker']

export function DeveloperIdCard({
  name,
  role,
  location,
  avatar,
  email,
  github,
  linkedin,
  experienceText,
}: DeveloperIdCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)
  const [imgError, setImgError] = useState(false)
  const [copied, setCopied] = useState(false)

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion || e.pointerType !== 'mouse') return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = cardRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1)

    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const rotateY = (px - 0.5) * 10
      const rotateX = (0.5 - py) * 10
      el.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
      el.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`)
    })
  }

  function handlePointerLeave() {
    const el = cardRef.current
    if (!el) return
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)'
    el.style.setProperty('--sheen-x', '50%')
    el.style.setProperty('--sheen-y', '20%')
  }

  async function handleCopyEmail() {
    if (!email || typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="dev-card-wrap">
      <div
        ref={cardRef}
        className="dev-card"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="dev-card__chrome">
          <div className="dev-card__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="dev-card__file">engineer.profile.ts</span>
        </div>

        <div className="dev-card__body">
          <div className="dev-card__identity">
            {avatar && !imgError ? (
              <img
                src={avatar}
                alt={name}
                className="dev-card__avatar"
                width={72}
                height={72}
                fetchPriority="high"
                decoding="async"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="dev-card__initials" aria-hidden="true">
                {initials}
              </div>
            )}

            <div>
              <h2 className="dev-card__name">{name}</h2>
              <p className="dev-card__role">{role}</p>
              {location && (
                <p className="dev-card__loc">
                  <Icon name="FaLocationDot" size={12} />
                  <span>{location}</span>
                </p>
              )}
            </div>
          </div>

          <div className="dev-card__code" aria-label="Engineering summary">
            <div>
              <span className="tok-key">focus</span>: <span className="tok-str">&quot;FinOps, Cloud &amp; AI Integration&quot;</span>,
            </div>
            <div>
              <span className="tok-key">experience</span>:{' '}
              <span className="tok-num">{experienceText ?? '5+ years'}</span>
            </div>
          </div>

          <div className="dev-card__stack" aria-label="Primary technologies">
            {CORE_STACK.map((item) => (
              <span key={item} className="dev-card__pill">
                {item}
              </span>
            ))}
          </div>

          <div className="dev-card__footer">
            <div className="dev-card__socials">
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noreferrer"
                  className="dev-card__social"
                  aria-label="GitHub profile"
                >
                  <Icon name="FaGithub" size={16} />
                </a>
              )}
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="dev-card__social"
                  aria-label="LinkedIn profile"
                >
                  <Icon name="FaLinkedinIn" size={16} />
                </a>
              )}
            </div>

            {email && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleCopyEmail}
              >
                <Icon name={copied ? 'FaCheck' : 'FaRegCopy'} size={13} />
                <span>{copied ? 'Copied!' : 'Copy Email'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
