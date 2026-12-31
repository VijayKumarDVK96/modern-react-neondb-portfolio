import { m } from 'framer-motion'
import { useContact, useProfile, useSkills } from '../hooks/usePortfolio'
import { calculateExperienceFromJoining } from '../lib/validators'
import { scrollToTarget } from '../motion/scroll'
import { DeveloperIdCard } from './DeveloperIdCard'
import { Icon } from './Icon'
import { OdometerStat } from './OdometerStat'
import { TiltCard } from './TiltCard'

const EASE_BASE = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const { data: profile } = useProfile()
  const { data: contact } = useContact()
  const { data: skills } = useSkills()

  const name = contact?.name ?? profile?.name ?? 'Vijay Kumar DVK'
  const title = profile?.title ?? 'Senior software developer'
  const calculatedExp = calculateExperienceFromJoining(contact?.dateOfJoining)
  const expYears =
    contact?.dateOfJoining && calculatedExp !== '—'
      ? Math.max(1, parseInt(calculatedExp, 10) || 5)
      : 5

  return (
    <section id="home" className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <m.div
              className="hero-status caption-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_BASE }}
            >
              <span className="hero-status__dot" aria-hidden="true" />
              <span>Available for senior engineering roles and consulting</span>
            </m.div>

            <m.h1
              id="hero-heading"
              className="hero-headline heading-1"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_BASE }}
            >
              Build resilient web systems
              <br />
              that load fast and scale cleanly
            </m.h1>

            <m.p
              className="hero-lead body-3"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_BASE }}
            >
              I am {name}, a senior software developer in Bengaluru specializing in React,
              TypeScript, Node.js, and PostgreSQL for FinOps, travel, and cloud platforms.
            </m.p>

            <m.div
              className="hero-actions"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE_BASE }}
            >
              <a
                href="#projects"
                className="btn btn--primary button-md"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#projects')
                }}
              >
                <span>Explore selected work</span>
                <Icon name="FaArrowRight" size={16} />
              </a>
            </m.div>

            <m.div
              className="hero-proof"
              aria-label="Career proof"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease: EASE_BASE }}
            >
              <div className="hero-proof__item">
                <span className="hero-proof__value heading-5">
                  <OdometerStat value={expYears} suffix="+" /> years
                </span>
                <span className="hero-proof__label caption-4">Production engineering</span>
              </div>
              <div className="hero-proof__item">
                <span className="hero-proof__value heading-5">{skills?.length ?? 0}</span>
                <span className="hero-proof__label caption-4">Languages and tools</span>
              </div>
            </m.div>
          </div>

          <m.div
            className="hero-visual"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE_BASE }}
          >
            <TiltCard>
              <DeveloperIdCard
                name={name}
                role={title}
                location={contact?.location ?? profile?.location}
                avatar={profile?.avatar}
                email={contact?.email ?? profile?.email}
                github={contact?.github ?? profile?.github}
                linkedin={contact?.linkedin ?? profile?.linkedin}
                experienceText={calculatedExp !== '—' ? calculatedExp : null}
              />
            </TiltCard>
          </m.div>
        </div>
      </div>
    </section>
  )
}
