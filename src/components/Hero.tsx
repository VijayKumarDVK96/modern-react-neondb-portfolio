import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useContact, useProfile, useSkills } from '../hooks/usePortfolio'
import { calculateExperienceFromJoining } from '../lib/validators'
import { scrollToTarget } from '../motion/scroll'
import { DeveloperIdCard } from './DeveloperIdCard'
import { OdometerStat } from './OdometerStat'
import { Icon } from './Icon'

const MARQUEE_TECH = [
  'React 19',
  'TypeScript',
  'Laravel',
  'PHP',
  'Node.js',
  'MySQL',
  'PostgreSQL',
  'Docker',
  'AWS Cloud',
  'REST APIs',
  'Material UI',
  'Tailwind CSS',
]

function SplitHeadline({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split(' ').map((word, wIdx, arr) => (
        <span key={wIdx} className="hero-word">
          {word.split('').map((char, cIdx) => (
            <span key={cIdx} className="hero-char js-hero-char">
              {char}
            </span>
          ))}
          {wIdx < arr.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const { data: profile } = useProfile()
  const { data: contact } = useContact()
  const { data: skills } = useSkills()
  const root = useRef<HTMLElement>(null)
  const [marqueePaused, setMarqueePaused] = useState(false)

  const name = contact?.name ?? profile?.name ?? 'Vijay Kumar DVK'
  const title = profile?.title ?? 'Senior Software Developer'
  const tagline =
    profile?.tagline ??
    'Building responsive React, TypeScript, and Laravel applications with measurable performance.'
  const calculatedExp = calculateExperienceFromJoining(contact?.dateOfJoining)
  const expYears =
    contact?.dateOfJoining && calculatedExp !== '—'
      ? Math.max(1, parseInt(calculatedExp, 10) || 5)
      : 5

  const heroMetrics = [
    { num: expYears, suffix: '+ yrs', label: 'Production engineering' },
    { num: skills?.length ?? 0, suffix: '', label: 'Skills & tools' },
  ]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('.js-hero-char', {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.018,
          clearProps: 'transform,opacity',
        })
          .from(
            '.js-hero-line',
            {
              y: 20,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            '-=0.35',
          )
          .from(
            '.js-hero-card',
            {
              y: 28,
              opacity: 0,
              scale: 0.94,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.45',
          )
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="home" className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-status js-hero-line">
              <span className="hero-status__dot" aria-hidden="true" />
              <span>
                Senior Software Developer | Full Stack Engineer | React, TypeScript, Node.js,
                Postgresql | FinOps | Cloud &amp; AI Integration | 9+ yrs
              </span>
            </div>

            <h1
              id="hero-heading"
              className="hero-headline"
              aria-label="Engineering resilient web systems with measurable speed."
            >
              <SplitHeadline text="Engineering" />{' '}
              <SplitHeadline text="resilient" className="hero-headline__accent" />{' '}
              <SplitHeadline text="web systems with measurable speed." />
            </h1>

            <p className="hero-lead js-hero-line">{tagline}</p>

            <div className="hero-actions js-hero-line">
              <a
                href="#projects"
                className="btn btn--primary"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#projects')
                }}
              >
                <span>Explore Selected Work</span>
                <Icon name="FaArrowRight" size={14} />
              </a>
              <a
                href="#contact"
                className="btn btn--secondary"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#contact')
                }}
              >
                <span>Get in Touch</span>
              </a>
            </div>

            <div className="hero-metrics js-hero-line" aria-label="Career impact highlights">
              {heroMetrics.map((item, idx) => (
                <div key={item.label} className="hero-metric">
                  <span className="hero-metric__val">
                    <OdometerStat
                      value={item.num}
                      suffix={item.suffix}
                      delayIndex={idx}
                    />
                  </span>
                  <span className="hero-metric__label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="js-hero-card">
            <DeveloperIdCard
              name={name}
              role={title}
              location={contact?.location ?? profile?.location}
              avatar={profile?.avatar}
              email={contact?.email ?? profile?.email}
              github={contact?.github ?? profile?.github}
              linkedin={contact?.linkedin ?? profile?.linkedin}
              website={contact?.website ?? profile?.website}
              experienceText={calculatedExp !== '—' ? calculatedExp : null}
            />
          </div>
        </div>

        <div className="hero-marquee" aria-label="Core technology stack">
          <div className="hero-marquee__viewport">
            <div className={`hero-marquee__track ${marqueePaused ? 'is-paused' : ''}`}>
              {[...MARQUEE_TECH, ...MARQUEE_TECH].map((tech, idx) => (
                <span key={`${tech}-${idx}`} className="hero-marquee__item">
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="hero-marquee__pause"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={marqueePaused ? 'Play technology ticker' : 'Pause technology ticker'}
          >
            {marqueePaused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </section>
  )
}
