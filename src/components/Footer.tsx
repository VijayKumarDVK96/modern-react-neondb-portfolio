import { useContact, useProfile } from '../hooks/usePortfolio'
import { scrollToTarget } from '../motion/scroll'
import { Icon } from './Icon'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { data: contact } = useContact()
  const { data: profile } = useProfile()

  const name = contact?.name ?? profile?.name ?? 'Vijay Kumar DVK'
  const title = profile?.title ?? 'Senior Software Developer'
  const location = contact?.location ?? profile?.location ?? ''
  const github = contact?.github ?? profile?.github
  const linkedin = contact?.linkedin ?? profile?.linkedin

  return (
    <footer className="site-footer surface-dark" role="contentinfo">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__wordmark">{name}</p>
          <p className="site-footer__meta">
            {title}
            {location ? ` · ${location}` : ''} · {CURRENT_YEAR}
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#certifications">Certifications</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="site-footer__social">
          {github && (
            <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Icon name="FaGithub" size={18} />
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Icon name="FaLinkedinIn" size={18} />
            </a>
          )}
          <button
            type="button"
            className="footer-back-top"
            aria-label="Back to top"
            onClick={() => scrollToTarget(0)}
          >
            <Icon name="FaArrowUp" size={14} />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
