import { Link } from 'react-router-dom'
import { useContact, useProfile } from '../hooks/usePortfolio'
import { scrollToTarget } from '../motion/scroll'
import { Icon } from './Icon'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { data: contact } = useContact()
  const { data: profile } = useProfile()

  const name = contact?.name ?? profile?.name ?? 'Vijay Kumar DVK'
  const title = profile?.title ?? 'Senior software developer'
  const location = contact?.location ?? profile?.location ?? ''
  const github = contact?.github ?? profile?.github
  const linkedin = contact?.linkedin ?? profile?.linkedin

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__wordmark title-2">{name}</p>
          <p className="site-footer__meta caption-2">
            {title}
            {location ? `, ${location}` : ''} · {CURRENT_YEAR}
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer navigation">
          <Link to="/#about" className="body-6">About</Link>
          <Link to="/#projects" className="body-6">Projects</Link>
          <Link to="/#skills" className="body-6">Skills</Link>
          <Link to="/#experience" className="body-6">Experience</Link>
          <Link to="/#certifications" className="body-6">Credentials</Link>
          <Link to="/#contact" className="body-6">Contact</Link>
        </nav>

        <div className="site-footer__legal">
          <Link to="/privacy" className="caption-4">Privacy policy</Link>
          <Link to="/terms" className="caption-4">Terms</Link>
        </div>

        <div className="site-footer__social">
          {github && (
            <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
              <Icon name="FaGithub" size={18} />
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
              <Icon name="FaLinkedinIn" size={18} />
            </a>
          )}
          <button
            type="button"
            className="btn btn--secondary btn--sm button-sm"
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
