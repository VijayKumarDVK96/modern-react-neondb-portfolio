import { m } from 'framer-motion'
import { useSpecializations, type Specialization } from '../hooks/usePortfolio'
import { reveal } from '../motion/variants'
import { Icon } from './Icon'
import { TiltCard } from './TiltCard'

const STATEMENT = 'Core engineering capabilities built through years of shipping production software.'

export function Specializations() {
  const { data: specializations, isLoading } = useSpecializations()

  return (
    <section id="about" className="section specializations" aria-labelledby="specializations-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow">01 / Capabilities</span>
          <h2 id="specializations-heading" className="section__title">
            About &amp; Specializations
          </h2>
          <p className="section__subtitle js-scrub-statement" aria-label={STATEMENT}>
            {STATEMENT.split(' ').map((word, idx, arr) => (
              <span key={idx} className="js-scrub-word" aria-hidden="true">
                {word}
                {idx < arr.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </header>

        {isLoading && <p className="section__subtitle">Loading…</p>}

        {!isLoading && specializations && (
          <div className="spec-grid">
            {specializations.map((spec: Specialization, index: number) => (
              <m.div
                key={spec.id}
                variants={reveal}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
              >
                <TiltCard className="spec-card__tilt">
                  <article
                    className="spec-card"
                    style={{ '--card-accent': spec.color } as React.CSSProperties}
                  >
                    <div className="spec-card__top">
                      <span className="spec-card__icon" aria-hidden="true">
                        <Icon name={spec.icon} size={20} color={spec.color} />
                      </span>
                      <span className="spec-card__num" aria-hidden="true">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="spec-card__title">{spec.title}</h3>
                    <p className="spec-card__desc">{spec.description}</p>
                  </article>
                </TiltCard>
              </m.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
