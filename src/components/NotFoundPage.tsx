import { Link } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { Icon } from './Icon'

export function NotFoundPage() {
  return (
    <div className="portfolio-shell">
      <Header />
      <main id="main-content" className="portfolio-main not-found-page">
        <div className="container">
          <div className="empty-state not-found-card">
            <span className="caption-4">Error 404</span>
            <h1 className="heading-2">Page not found</h1>
            <p className="body-3">
              The address you opened does not match any page on this portfolio.
            </p>
            <div className="not-found-card__actions">
              <Link to="/" className="btn btn--primary button-md">
                <Icon name="FaArrowLeft" size={16} />
                <span>Return home</span>
              </Link>
              <Link to="/#projects" className="btn btn--secondary button-md">
                <span>View projects</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
