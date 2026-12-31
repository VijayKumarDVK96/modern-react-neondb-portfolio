import { useState } from 'react'
import { Icon } from './Icon'

type DeveloperIdCardProps = {
  name: string
  role: string
  location?: string | null
  avatar?: string | null
  email?: string | null
  github?: string | null
  linkedin?: string | null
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
  const [imgError, setImgError] = useState(false)
  const [copied, setCopied] = useState(false)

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
    <div className="dev-card">
      <div className="dev-card__header">
        <span className="caption-4 dev-card__file">engineer.profile.ts</span>
        <span className="caption-4 dev-card__status">Open to work</span>
      </div>

      <div className="dev-card__body">
        <div className="dev-card__identity">
          {avatar && !imgError ? (
            <img
              src={avatar}
              alt={`${name} portrait`}
              className="dev-card__avatar"
              width={64}
              height={64}
              fetchPriority="high"
              decoding="async"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="dev-card__initials title-1" aria-hidden="true">
              {initials}
            </div>
          )}

          <div className="dev-card__meta">
            <h2 className="dev-card__name heading-6">{name}</h2>
            <p className="dev-card__role body-6">{role}</p>
            {location && (
              <p className="dev-card__loc caption-4">
                <Icon name="FaLocationDot" size={14} />
                <span>{location}</span>
              </p>
            )}
          </div>
        </div>

        <div className="dev-card__code caption-4" aria-label="Engineering summary">
          <div>
            <span className="tok-key">focus</span>: <span className="tok-str">&quot;FinOps, Cloud and AI integration&quot;</span>
          </div>
          <div>
            <span className="tok-key">experience</span>: <span className="tok-num">&quot;{experienceText ?? '5+ years'}&quot;</span>
          </div>
        </div>

        <div className="dev-card__stack" aria-label="Primary technologies">
          {CORE_STACK.map((item) => (
            <span key={item} className="dev-card__pill caption-4">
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
                <Icon name="FaGithub" size={18} />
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
                <Icon name="FaLinkedinIn" size={18} />
              </a>
            )}
          </div>

          {email && (
            <button
              type="button"
              className="btn btn--secondary btn--sm button-sm"
              onClick={handleCopyEmail}
            >
              <Icon name={copied ? 'FaCheck' : 'FaRegCopy'} size={14} />
              <span>{copied ? 'Email copied' : 'Copy email'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
