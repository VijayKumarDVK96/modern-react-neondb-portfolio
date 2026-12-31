import { m } from 'framer-motion'
import { useSpecializations, type Specialization } from '../hooks/usePortfolio'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'

function cleanCopy(text: string): string {
  return text.replace(/-/g, ' ')
}

export function Specializations() {
  const { data: specializations, isLoading } = useSpecializations()

  return (
    <section id="about" className="section specializations" aria-labelledby="specializations-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow caption-4">01 / Capabilities</span>
          <h2 id="specializations-heading" className="section__title heading-3">
            Core capabilities
          </h2>
          <p className="section__subtitle body-3">
            Frontend interfaces, backend APIs, and cloud deployments built for production teams.
          </p>
        </header>

        {isLoading && (
          <div className="spec-grid" aria-hidden="true">
            <div className="skeleton-card skeleton-card--sm" />
            <div className="skeleton-card skeleton-card--sm" />
            <div className="skeleton-card skeleton-card--sm" />
            <div className="skeleton-card skeleton-card--sm" />
          </div>
        )}

        {!isLoading && specializations && specializations.length > 0 && (
          <div className="spec-grid">
            {specializations.map((spec: Specialization, index: number) => (
              <m.article
                key={spec.id}
                className="spec-card"
                variants={reveal}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <div className="spec-card__top">
                  <span className="spec-card__icon" aria-hidden="true">
                    <Icon name={spec.icon} size={20} />
                  </span>
                  <span className="spec-card__num caption-4" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="spec-card__title title-2">{cleanCopy(spec.title)}</h3>
                <p className="spec-card__desc body-6">{cleanCopy(spec.description)}</p>
              </m.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
