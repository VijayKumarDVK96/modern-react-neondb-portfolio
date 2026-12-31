import { Link } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { Icon } from './Icon'

type LegalPageProps = {
  type: 'privacy' | 'terms'
}

export function LegalPage({ type }: LegalPageProps) {
  const isPrivacy = type === 'privacy'

  return (
    <div className="portfolio-shell">
      <Header />
      <main id="main-content" className="portfolio-main legal-page">
        <div className="container">
          <nav className="project-detail-nav" aria-label="Breadcrumb">
            <Link to="/" className="project-back-link button-sm">
              <Icon name="FaArrowLeft" size={16} />
              <span>Back to home</span>
            </Link>
          </nav>

          <article className="legal-card">
            <h1 className="heading-2">{isPrivacy ? 'Privacy policy' : 'Terms of use'}</h1>
            <p className="caption-4">Last updated December 2026</p>

            {isPrivacy ? (
              <div className="legal-card__body body-3">
                <p>
                  This portfolio collects contact form details only when you submit a message
                  voluntarily. Your name, email address, and message are used solely to reply to
                  your inquiry.
                </p>
                <p>
                  Information is not sold or shared with third party advertisers. Theme preference
                  is stored locally in your browser so the site remembers light or dark mode.
                </p>
                <p>
                  To request deletion of a message you sent, email vijay.dvk96@gmail.com directly.
                </p>
              </div>
            ) : (
              <div className="legal-card__body body-3">
                <p>
                  All project descriptions, screenshots, and written content on this site belong to
                  Vijayakumar D unless attributed to their respective employers or clients.
                </p>
                <p>
                  External links to live deployments, GitHub repositories, and certification
                  issuers are provided for reference. I am not responsible for the availability or
                  content of external sites.
                </p>
              </div>
            )}
          </article>
        </div>
      </main>
      <Footer />
    </div>
  )
}
