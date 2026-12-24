import type {
  Certification,
  Contact,
  Education,
  Experience,
  Profile,
  Project,
  Skill,
  Specialization,
} from '../../lib/api'
import { calculateExperienceFromJoining } from '../../lib/validators'
import { Icon } from '../Icon'

export type AdminSectionId =
  | 'dashboard'
  | 'projects'
  | 'skills'
  | 'specializations'
  | 'contact'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'security'

type DashboardOverviewProps = {
  profile: Profile | undefined
  projects: Project[]
  skills: Skill[]
  specializations: Specialization[]
  experience: Experience[]
  education: Education[]
  certifications: Certification[]
  contact: Contact | undefined
  onNavigate: (section: AdminSectionId) => void
}

const BIZ_CARD_TAGS = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'FinOps', 'Cloud & AI']

export function DashboardOverview({
  profile,
  projects,
  skills,
  specializations,
  experience,
  education,
  certifications,
  contact,
  onNavigate,
}: DashboardOverviewProps) {
  const totalExperience = calculateExperienceFromJoining(contact?.dateOfJoining)
  const displayName = contact?.name || profile?.name || 'Vijayakumar D'
  const displayRole = profile?.title || 'Senior Software Developer'
  const displayEmail = contact?.email || profile?.email || '—'
  const displayPhone = contact?.phone || profile?.phone || null
  const displayLocation = contact?.location || profile?.location || 'Bengaluru, India'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')

  const stats: {
    id: AdminSectionId
    label: string
    value: string | number
    icon: string
    hint: string
    accent: string
  }[] = [
    {
      id: 'projects',
      label: 'My Projects',
      value: projects.length,
      icon: 'FaFolderOpen',
      hint: `${projects.filter((p) => p.featured).length} featured`,
      accent: '#6366F1',
    },
    {
      id: 'skills',
      label: 'Skills',
      value: skills.length,
      icon: 'FaCode',
      hint: `${new Set(skills.map((s) => s.category)).size} categories`,
      accent: '#0EA5E9',
    },
    {
      id: 'specializations',
      label: 'Specializations',
      value: specializations.length,
      icon: 'FaLayerGroup',
      hint: 'Capability cards',
      accent: '#10B981',
    },
    {
      id: 'experience',
      label: 'Experience',
      value: experience.length,
      icon: 'FaBriefcase',
      hint: totalExperience !== '—' ? `${totalExperience} total` : 'Roles logged',
      accent: '#8B5CF6',
    },
    {
      id: 'education',
      label: 'Education',
      value: education.length,
      icon: 'FaGraduationCap',
      hint: 'Academic records',
      accent: '#F59E0B',
    },
    {
      id: 'certifications',
      label: 'Certifications',
      value: certifications.length,
      icon: 'FaCertificate',
      hint: 'Verified credentials',
      accent: '#EC4899',
    },
  ]

  return (
    <div className="admin-panel-section">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-section-title">Dashboard</h2>
          <p className="admin-section-subtitle">
            Portfolio command center, live business card preview, and quick navigation.
          </p>
        </div>
        <div className="admin-dash-actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onNavigate('contact')}
          >
            <Icon name="FaAddressCard" size={14} />
            <span>Edit Contact</span>
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onNavigate('projects')}
          >
            <Icon name="FaPlus" size={14} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Top Row: Business Card Preview + Career Snapshot */}
      <div className="admin-dash-hero">
        <div className="admin-biz-card" aria-label="Business card preview">
          <div className="admin-biz-card__glow" aria-hidden="true" />

          <div className="admin-biz-card__top">
            <div className="admin-biz-card__brand">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={displayName}
                  className="admin-biz-card__avatar"
                />
              ) : (
                <span className="admin-biz-card__monogram" aria-hidden="true">
                  {initials || 'VD'}
                </span>
              )}
              <div>
                <h3 className="admin-biz-card__name">{displayName}</h3>
                <p className="admin-biz-card__role">{displayRole}</p>
              </div>
            </div>

            <span className="admin-biz-card__badge">
              <span className="admin-biz-card__dot" aria-hidden="true" />
              {totalExperience !== '—' ? totalExperience : '9+ yrs'}
            </span>
          </div>

          <div className="admin-biz-card__tags">
            {BIZ_CARD_TAGS.map((tag) => (
              <span key={tag} className="admin-biz-card__tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="admin-biz-card__footer">
            <div className="admin-biz-card__contacts">
              <span>
                <Icon name="FaEnvelope" size={12} />
                <span>{displayEmail}</span>
              </span>
              {displayPhone && (
                <span>
                  <Icon name="FaPhone" size={12} />
                  <span>{displayPhone}</span>
                </span>
              )}
              <span>
                <Icon name="FaLocationDot" size={12} />
                <span>{displayLocation}</span>
              </span>
            </div>

            <div className="admin-biz-card__links">
              {contact?.github && (
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="admin-biz-card__icon-link"
                >
                  <Icon name="FaGithub" size={14} />
                </a>
              )}
              {contact?.linkedin && (
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="admin-biz-card__icon-link"
                >
                  <Icon name="FaLinkedinIn" size={14} />
                </a>
              )}
              {contact?.website && (
                <a
                  href={contact.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Website"
                  className="admin-biz-card__icon-link"
                >
                  <Icon name="FaGlobe" size={14} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="admin-dash-panel">
          <div className="admin-dash-panel__head">
            <h3>Career Snapshot</h3>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => onNavigate('contact')}
            >
              Update Joining Date
            </button>
          </div>
          <div className="admin-dash-summary">
            <div>
              <span className="admin-muted">Date of Joining</span>
              <strong>{contact?.dateOfJoining || 'Not set'}</strong>
            </div>
            <div>
              <span className="admin-muted">Calculated Experience</span>
              <strong>{totalExperience}</strong>
            </div>
            <div>
              <span className="admin-muted">Primary Email</span>
              <strong>{displayEmail}</strong>
            </div>
            <div>
              <span className="admin-muted">Location</span>
              <strong>{displayLocation}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Balanced 3x2 Stat Grid */}
      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <button
            key={stat.id}
            type="button"
            className="admin-stat-card"
            style={{ '--stat-accent': stat.accent } as React.CSSProperties}
            onClick={() => onNavigate(stat.id)}
          >
            <div className="admin-stat-card__icon" aria-hidden="true">
              <Icon name={stat.icon} size={18} />
            </div>
            <div className="admin-stat-card__meta">
              <span className="admin-stat-card__label">{stat.label}</span>
              <strong className="admin-stat-card__value">{stat.value}</strong>
              <span className="admin-stat-card__hint">{stat.hint}</span>
            </div>
            <span className="admin-stat-card__arrow" aria-hidden="true">
              <Icon name="FaArrowRight" size={12} />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
