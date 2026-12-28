import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { RichTextEditor } from './RichTextEditor'
import {
  useCertifications,
  useContact,
  useEducation,
  useExperience,
  useProfile,
  useProjects,
  useSkills,
  useSpecializations,
} from '../hooks/usePortfolio'
import {
  useCertificationMutations,
  useEducationMutations,
  useExperienceMutations,
  useProjectMutations,
  useSpecializationMutations,
} from '../hooks/useAdminPortfolio'
import { clearAdminSession, useSession } from '../lib/auth'
import {
  parseCommaOrLineList,
  validateCertification,
  validateEducation,
  validateExperience,
  validateProject,
  validateSpecialization,
  type CertificationFormValues,
  type EducationFormValues,
  type ExperienceFormValues,
  type ProjectFormValues,
  type SpecializationFormValues,
} from '../lib/validators'
import { Icon } from './Icon'
import { AdminFieldWrapper, AdminImageField, AdminMultiImageField } from './admin/AdminField'
import { ContactDetailsForm } from './admin/ContactDetailsForm'
import { CrudManager } from './admin/CrudManager'
import { DashboardOverview, type AdminSectionId } from './admin/DashboardOverview'
import { SecuritySection } from './admin/SecuritySection'
import { SkillsAdminSection } from './admin/SkillsAdminSection'

const NAV_ITEMS: { id: AdminSectionId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'FaGaugeHigh' },
  { id: 'projects', label: 'My Projects', icon: 'FaFolderOpen' },
  { id: 'skills', label: 'Skills', icon: 'FaCode' },
  { id: 'specializations', label: 'Specializations', icon: 'FaLayerGroup' },
  { id: 'contact', label: 'Contact Details', icon: 'FaAddressCard' },
  { id: 'experience', label: 'Experience', icon: 'FaBriefcase' },
  { id: 'education', label: 'Education', icon: 'FaGraduationCap' },
  { id: 'certifications', label: 'Certifications', icon: 'FaCertificate' },
  { id: 'security', label: 'Security', icon: 'FaLock' },
]

const WORK_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote']

export function AdminPanel() {
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const profileQuery = useProfile()
  const projectsQuery = useProjects({ includeInactive: true })
  const skillsQuery = useSkills()
  const specializationsQuery = useSpecializations()
  const contactQuery = useContact()
  const experienceQuery = useExperience()
  const educationQuery = useEducation()
  const certificationsQuery = useCertifications()

  const projectMutations = useProjectMutations()
  const specializationMutations = useSpecializationMutations()
  const experienceMutations = useExperienceMutations()
  const educationMutations = useEducationMutations()
  const certificationMutations = useCertificationMutations()

  function handleSignOut() {
    clearAdminSession()
    queryClient.removeQueries({ queryKey: ['auth'] })
  }

  const counts: Partial<Record<AdminSectionId, number>> = {
    projects: projectsQuery.data?.length ?? 0,
    skills: skillsQuery.data?.length ?? 0,
    specializations: specializationsQuery.data?.length ?? 0,
    experience: experienceQuery.data?.length ?? 0,
    education: educationQuery.data?.length ?? 0,
    certifications: certificationsQuery.data?.length ?? 0,
  }

  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeSection)

  return (
    <div className="admin-layout">
      <header className="admin-mobile-bar">
        <div className="admin-mobile-bar__brand">
          <span className="site-logo__mark admin-sidebar__logo" aria-hidden="true">
            VD
          </span>
          <span className="admin-mobile-bar__title">{activeNavItem?.label ?? 'Admin'}</span>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--sm admin-mobile-bar__toggle"
          aria-expanded={mobileMenuOpen}
          aria-controls="admin-sidebar-nav"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <Icon name={mobileMenuOpen ? 'FaXmark' : 'FaBars'} size={18} />
        </button>
      </header>

      <aside
        id="admin-sidebar-nav"
        className={`admin-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar__brand">
          <span className="site-logo__mark admin-sidebar__logo" aria-hidden="true">
            VD
          </span>
          <div className="admin-sidebar__identity">
            <strong>Vijayakumar D</strong>
            <span>{session?.user.email}</span>
          </div>
        </div>

        <div className="admin-sidebar__group">
          <span className="admin-sidebar__heading">Workspace</span>
          <nav className="admin-sidebar__nav">
            {NAV_ITEMS.map((item) => {
              const count = counts[item.id]
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  className={`admin-nav-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveSection(item.id)
                    setMobileMenuOpen(false)
                  }}
                >
                  <span className="admin-nav-btn__icon" aria-hidden="true">
                    <Icon name={item.icon} size={14} />
                  </span>
                  <span className="admin-nav-btn__label">{item.label}</span>
                  {count !== undefined && (
                    <span className="admin-nav-btn__count">{count}</span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="admin-sidebar__footer">
          <Link to="/" className="btn btn--secondary btn--sm admin-sidebar__link">
            <Icon name="FaArrowUpRightFromSquare" size={13} />
            <span>View Portfolio</span>
          </Link>
          <button
            type="button"
            className="btn btn--ghost btn--sm admin-sidebar__link"
            onClick={handleSignOut}
          >
            <Icon name="FaRightFromBracket" size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {activeSection === 'dashboard' && (
          <DashboardOverview
            profile={profileQuery.data}
            projects={projectsQuery.data ?? []}
            skills={skillsQuery.data ?? []}
            specializations={specializationsQuery.data ?? []}
            experience={experienceQuery.data ?? []}
            education={educationQuery.data ?? []}
            certifications={certificationsQuery.data ?? []}
            contact={contactQuery.data}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'projects' && (
          <CrudManager
            title="My Projects"
            subtitle="Create, edit, and upload project."
            addLabel="Add Project"
            items={projectsQuery.data ?? []}
            isLoading={projectsQuery.isLoading}
            reorderable
            initialForm={
              {
                title: '',
                category: '',
                description: '',
                tech: '',
                image: '',
                images: [],
                liveUrl: '',
                repoUrl: '',
                featured: false,
                active: true,
              } satisfies ProjectFormValues
            }
            toForm={(p) => ({
              title: p.title,
              category: p.category ?? '',
              description: p.description,
              tech: (p.tech ?? []).join(', '),
              image: p.image ?? '',
              images: Array.isArray((p as { images?: string[] }).images)
                ? (p as { images?: string[] }).images!
                : [],
              liveUrl: p.liveUrl ?? '',
              repoUrl: p.repoUrl ?? '',
              featured: p.featured,
              active: p.active ?? true,
            })}
            toPayload={(f) => ({
              title: f.title.trim(),
              category: f.category.trim() || undefined,
              description: f.description.trim(),
              tech: parseCommaOrLineList(f.tech),
              image: f.image.trim() || undefined,
              images: f.images,
              liveUrl: f.liveUrl.trim() || undefined,
              repoUrl: f.repoUrl.trim() || undefined,
              featured: f.featured,
              active: f.active,
            })}
            validate={validateProject}
            mutations={projectMutations}
            renderCard={(p) => (
              <div className="admin-card-preview">
                {p.image && <img src={p.image} alt={p.title} className="admin-card-thumb" />}
                <div>
                  <div className="admin-card-head">
                    <strong>{p.title}</strong>
                    {p.category && <span className="admin-dash-badge">{p.category}</span>}
                    {p.active === false && (
                      <span className="admin-dash-badge admin-dash-badge--inactive">Inactive</span>
                    )}
                  </div>
                  <p className="admin-card-desc">
                    {p.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}
                  </p>
                </div>
              </div>
            )}
            renderForm={({ form, setField, errors }) => (
              <div className="admin-project-form admin-form-span-2">
                <section className="admin-form-section">
                  <div className="admin-form-section__head">
                    <h4>Basic Information</h4>
                    <p>Title, category badge, and rich project overview shown on the detail page.</p>
                  </div>

                  <div className="admin-form-section__grid">
                    <AdminFieldWrapper id="proj-title" label="Project Title" required error={errors.title}>
                      <input
                        id="proj-title"
                        className="admin-input"
                        value={form.title}
                        onChange={(e) => setField('title', e.target.value)}
                        placeholder="Kukulkan — Recruitment & Staffing Platform"
                      />
                    </AdminFieldWrapper>

                    <AdminFieldWrapper id="proj-category" label="Category" error={errors.category}>
                      <input
                        id="proj-category"
                        className="admin-input"
                        value={form.category}
                        onChange={(e) => setField('category', e.target.value)}
                        placeholder="Job Portal, SaaS, FinOps…"
                      />
                    </AdminFieldWrapper>

                    <div className="admin-form-span-2">
                      <AdminFieldWrapper
                        id="proj-desc"
                        label="Description"
                        required
                        error={errors.description}
                      >
                        <RichTextEditor
                          id="proj-desc"
                          value={form.description}
                          onChange={(html) => setField('description', html)}
                        />
                      </AdminFieldWrapper>
                    </div>
                  </div>
                </section>

                <section className="admin-form-section">
                  <div className="admin-form-section__head">
                    <div className="admin-form-section__title-row">
                      <h4>Media &amp; Gallery</h4>
                      <span className="admin-count-pill">
                        {(form.image ? 1 : 0) + form.images.length} image
                        {(form.image ? 1 : 0) + form.images.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p>Cover image appears on the project card; gallery images power the e-commerce slider &amp; lightbox.</p>
                  </div>

                  <div className="admin-form-section__stack">
                    <AdminImageField
                      id="proj-image"
                      label="Cover Image"
                      value={form.image}
                      onChange={(url) => setField('image', url)}
                      error={errors.image}
                    />

                    <div className="admin-form-divider" />

                    <AdminMultiImageField
                      id="proj-images"
                      label="Gallery Images (Multiple)"
                      value={form.images}
                      onChange={(urls) => setField('images', urls)}
                    />
                  </div>
                </section>

                <section className="admin-form-section">
                  <div className="admin-form-section__head">
                    <h4>Tech Stack &amp; Links</h4>
                    <p>Technologies used and external links displayed on both card and detail page.</p>
                  </div>

                  <div className="admin-form-section__grid">
                    <div className="admin-form-span-2">
                      <AdminFieldWrapper
                        id="proj-tech"
                        label="Technologies (comma-separated)"
                        error={errors.tech}
                      >
                        <input
                          id="proj-tech"
                          className="admin-input"
                          value={form.tech}
                          onChange={(e) => setField('tech', e.target.value)}
                          placeholder="React, TypeScript, Laravel, MySQL"
                        />
                      </AdminFieldWrapper>
                    </div>

                    <AdminFieldWrapper id="proj-live" label="Live Demo URL" error={errors.liveUrl}>
                      <input
                        id="proj-live"
                        type="url"
                        className="admin-input"
                        value={form.liveUrl}
                        onChange={(e) => setField('liveUrl', e.target.value)}
                        placeholder="https://example.com"
                      />
                    </AdminFieldWrapper>

                    <AdminFieldWrapper id="proj-repo" label="Source Code URL" error={errors.repoUrl}>
                      <input
                        id="proj-repo"
                        type="url"
                        className="admin-input"
                        value={form.repoUrl}
                        onChange={(e) => setField('repoUrl', e.target.value)}
                        placeholder="https://github.com/..."
                      />
                    </AdminFieldWrapper>
                  </div>
                </section>

                <section className="admin-form-section">
                  <div className="admin-form-section__head">
                    <h4>Visibility &amp; Status</h4>
                    <p>Control whether this project is highlighted and visible on your portfolio.</p>
                  </div>

                  <div className="admin-toggle-grid">
                    <label className={`admin-toggle-card ${form.featured ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setField('featured', e.target.checked)}
                      />
                      <div>
                        <strong>Featured project</strong>
                        <span>Highlight this project prominently in Selected Work.</span>
                      </div>
                    </label>

                    <label className={`admin-toggle-card ${form.active ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setField('active', e.target.checked)}
                      />
                      <div>
                        <strong>Active (Visible)</strong>
                        <span>Uncheck to hide this project without deleting it.</span>
                      </div>
                    </label>
                  </div>
                </section>
              </div>
            )}
          />
        )}

        {activeSection === 'skills' && <SkillsAdminSection />}

        {activeSection === 'contact' && (
          <ContactDetailsForm
            key={contactQuery.data?.updatedAt ?? 'init'}
            contact={contactQuery.data}
            isLoading={contactQuery.isLoading}
          />
        )}

        {activeSection === 'experience' && (
          <CrudManager
            title="Experience"
            subtitle="Manage work history: dates, position, company, skills, work type, and description."
            addLabel="Add Experience"
            items={experienceQuery.data ?? []}
            isLoading={experienceQuery.isLoading}
            initialForm={
              {
                fromDate: '',
                toDate: '',
                location: '',
                role: '',
                company: '',
                technologies: '',
                type: 'Full-time',
                description: '',
              } satisfies ExperienceFormValues
            }
            toForm={(e) => {
              const parts = (e.period ?? '').split(/—|-/).map((s) => s.trim())
              return {
                fromDate: e.fromDate ?? parts[0] ?? '',
                toDate: e.toDate ?? (parts[1] === 'Present' ? '' : parts[1] ?? ''),
                location: e.location ?? '',
                role: e.role,
                company: e.company,
                technologies: (e.technologies ?? []).join(', '),
                type: e.type ?? 'Full-time',
                description: e.description ?? (e.highlights ?? []).join('\n'),
              }
            }}
            toPayload={(f) => ({
              fromDate: f.fromDate.trim(),
              toDate: f.toDate.trim() || null,
              location: f.location.trim(),
              role: f.role.trim(),
              company: f.company.trim(),
              technologies: parseCommaOrLineList(f.technologies),
              type: f.type.trim(),
              description: f.description.trim(),
            })}
            validate={validateExperience}
            mutations={experienceMutations}
            renderCard={(e) => (
              <div>
                <div className="admin-card-head">
                  <strong>{e.role}</strong>
                  {e.type && <span className="admin-dash-badge">{e.type}</span>}
                </div>
                <p className="admin-card-sub">
                  {e.company} · {e.location ?? 'Remote'} · {e.period}
                </p>
                <p className="admin-card-desc">
                  {e.description ?? (e.highlights ?? []).join(' ')}
                </p>
              </div>
            )}
            renderForm={({ form, setField, errors }) => (
              <>
                <AdminFieldWrapper id="exp-role" label="Position" required error={errors.role}>
                  <input
                    id="exp-role"
                    className="admin-input"
                    value={form.role}
                    onChange={(e) => setField('role', e.target.value)}
                    placeholder="Senior Software Developer"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="exp-company" label="Company Name" required error={errors.company}>
                  <input
                    id="exp-company"
                    className="admin-input"
                    value={form.company}
                    onChange={(e) => setField('company', e.target.value)}
                    placeholder="Acme Corp"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="exp-from" label="From" required error={errors.fromDate}>
                  <input
                    id="exp-from"
                    className="admin-input"
                    value={form.fromDate}
                    onChange={(e) => setField('fromDate', e.target.value)}
                    placeholder="Jan 2022"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper
                  id="exp-to"
                  label="To"
                  hint="Leave blank for Present"
                  error={errors.toDate}
                >
                  <input
                    id="exp-to"
                    className="admin-input"
                    value={form.toDate}
                    onChange={(e) => setField('toDate', e.target.value)}
                    placeholder="Present"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="exp-location" label="Location" required error={errors.location}>
                  <input
                    id="exp-location"
                    className="admin-input"
                    value={form.location}
                    onChange={(e) => setField('location', e.target.value)}
                    placeholder="Bengaluru, India"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="exp-type" label="Work Type" required error={errors.type}>
                  <select
                    id="exp-type"
                    className="admin-input"
                    value={form.type}
                    onChange={(e) => setField('type', e.target.value)}
                  >
                    {WORK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </AdminFieldWrapper>

                <div className="admin-form-span-2">
                  <AdminFieldWrapper
                    id="exp-skills"
                    label="Skills (comma-separated)"
                    error={errors.technologies}
                  >
                    <input
                      id="exp-skills"
                      className="admin-input"
                      value={form.technologies}
                      onChange={(e) => setField('technologies', e.target.value)}
                      placeholder="React, TypeScript, Node.js, AWS"
                    />
                  </AdminFieldWrapper>
                </div>

                <div className="admin-form-span-2">
                  <AdminFieldWrapper
                    id="exp-desc"
                    label="Description"
                    required
                    error={errors.description}
                  >
                    <textarea
                      id="exp-desc"
                      className="admin-textarea"
                      rows={4}
                      value={form.description}
                      onChange={(e) => setField('description', e.target.value)}
                    />
                  </AdminFieldWrapper>
                </div>
              </>
            )}
          />
        )}

        {activeSection === 'specializations' && (
          <CrudManager
            title="Specializations"
            subtitle="Manage capability cards displayed in the About & Specializations section."
            addLabel="Add Specialization"
            items={specializationsQuery.data ?? []}
            isLoading={specializationsQuery.isLoading}
            reorderable
            initialForm={
              {
                title: '',
                description: '',
                icon: 'FaReact',
                color: '#38BDF8',
              } satisfies SpecializationFormValues
            }
            toForm={(s) => ({
              title: s.title,
              description: s.description,
              icon: s.icon,
              color: s.color,
            })}
            toPayload={(f) => ({
              title: f.title.trim(),
              description: f.description.trim(),
              icon: f.icon.trim(),
              color: f.color.trim(),
            })}
            validate={validateSpecialization}
            mutations={specializationMutations}
            renderCard={(s) => (
              <div>
                <div className="admin-card-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name={s.icon} size={18} color={s.color} />
                    <strong>{s.title}</strong>
                  </div>
                  <span className="admin-dash-badge">{s.icon}</span>
                </div>
                <p className="admin-card-desc">{s.description}</p>
              </div>
            )}
            renderForm={({ form, setField, errors }) => (
              <>
                <AdminFieldWrapper id="spec-title" label="Title" required error={errors.title}>
                  <input
                    id="spec-title"
                    className="admin-input"
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                    placeholder="Frontend Development"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper
                  id="spec-desc"
                  label="Description"
                  required
                  error={errors.description}
                >
                  <textarea
                    id="spec-desc"
                    className="admin-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                    placeholder="Building responsive, data-driven user interfaces with React and TypeScript..."
                  />
                </AdminFieldWrapper>

                <div className="admin-form-grid">
                  <AdminFieldWrapper
                    id="spec-icon"
                    label="Icon Name"
                    required
                    hint="e.g. FaReact, FaServer, FaCloud, FaLayerGroup"
                    error={errors.icon}
                  >
                    <input
                      id="spec-icon"
                      className="admin-input"
                      value={form.icon}
                      onChange={(e) => setField('icon', e.target.value)}
                      placeholder="FaReact"
                    />
                  </AdminFieldWrapper>

                  <AdminFieldWrapper
                    id="spec-color"
                    label="Accent Color (Hex)"
                    required
                    error={errors.color}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        type="color"
                        aria-label="Pick accent color"
                        value={/^#[0-9a-fA-F]{6}$/.test(form.color) ? form.color : '#38BDF8'}
                        onChange={(e) => setField('color', e.target.value)}
                        style={{ width: 40, height: 38, padding: 2, borderRadius: 6 }}
                      />
                      <input
                        id="spec-color"
                        className="admin-input"
                        value={form.color}
                        onChange={(e) => setField('color', e.target.value)}
                        placeholder="#38BDF8"
                      />
                    </div>
                  </AdminFieldWrapper>
                </div>
              </>
            )}
          />
        )}

        {activeSection === 'education' && (
          <CrudManager
            title="Education"
            subtitle="Manage academic degrees, institutes, and dates."
            addLabel="Add Education"
            items={educationQuery.data ?? []}
            isLoading={educationQuery.isLoading}
            initialForm={
              {
                fromDate: '',
                toDate: '',
                location: '',
                institution: '',
                degree: '',
              } satisfies EducationFormValues
            }
            toForm={(e) => {
              const parts = (e.period ?? '').split(/—|-/).map((s) => s.trim())
              return {
                fromDate: e.fromDate ?? parts[0] ?? '',
                toDate: e.toDate ?? parts[1] ?? '',
                location: e.location ?? '',
                institution: e.institution,
                degree: e.degree,
              }
            }}
            toPayload={(f) => ({
              fromDate: f.fromDate.trim(),
              toDate: f.toDate.trim() || null,
              location: f.location.trim(),
              institution: f.institution.trim(),
              degree: f.degree.trim(),
            })}
            validate={validateEducation}
            mutations={educationMutations}
            renderCard={(e) => (
              <div>
                <div className="admin-card-head">
                  <strong>{e.degree}</strong>
                  <span className="admin-dash-badge">{e.period}</span>
                </div>
                <p className="admin-card-sub">
                  {e.institution} · {e.location ?? ''}
                </p>
              </div>
            )}
            renderForm={({ form, setField, errors }) => (
              <>
                <AdminFieldWrapper id="edu-degree" label="Degree" required error={errors.degree}>
                  <input
                    id="edu-degree"
                    className="admin-input"
                    value={form.degree}
                    onChange={(e) => setField('degree', e.target.value)}
                    placeholder="B.E. Computer Science & Engineering"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper
                  id="edu-inst"
                  label="Institute Name"
                  required
                  error={errors.institution}
                >
                  <input
                    id="edu-inst"
                    className="admin-input"
                    value={form.institution}
                    onChange={(e) => setField('institution', e.target.value)}
                    placeholder="Anna University"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="edu-from" label="From" required error={errors.fromDate}>
                  <input
                    id="edu-from"
                    className="admin-input"
                    value={form.fromDate}
                    onChange={(e) => setField('fromDate', e.target.value)}
                    placeholder="2014"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="edu-to" label="To" error={errors.toDate}>
                  <input
                    id="edu-to"
                    className="admin-input"
                    value={form.toDate}
                    onChange={(e) => setField('toDate', e.target.value)}
                    placeholder="2018"
                  />
                </AdminFieldWrapper>

                <div className="admin-form-span-2">
                  <AdminFieldWrapper id="edu-loc" label="Location" required error={errors.location}>
                    <input
                      id="edu-loc"
                      className="admin-input"
                      value={form.location}
                      onChange={(e) => setField('location', e.target.value)}
                      placeholder="Chennai, India"
                    />
                  </AdminFieldWrapper>
                </div>
              </>
            )}
          />
        )}

        {activeSection === 'certifications' && (
          <CrudManager
            title="Certifications"
            subtitle="Manage certifications with provider, credential ID, verification link, image, and year."
            addLabel="Add Certification"
            items={certificationsQuery.data ?? []}
            isLoading={certificationsQuery.isLoading}
            reorderable
            initialForm={
              {
                name: '',
                issuer: '',
                credentialId: '',
                url: '',
                image: '',
                date: '',
              } satisfies CertificationFormValues
            }
            toForm={(c) => ({
              name: c.name,
              issuer: c.issuer,
              credentialId: c.credentialId ?? '',
              url: c.url,
              image: c.image ?? '',
              date: c.date,
            })}
            toPayload={(f) => ({
              name: f.name.trim(),
              issuer: f.issuer.trim(),
              credentialId: f.credentialId.trim() || null,
              url: f.url.trim(),
              image: f.image.trim() || null,
              date: f.date.trim(),
            })}
            validate={validateCertification}
            mutations={certificationMutations}
            renderCard={(c) => (
              <div className="admin-card-preview">
                {c.image && <img src={c.image} alt={c.name} className="admin-card-thumb" />}
                <div>
                  <div className="admin-card-head">
                    <strong>{c.name}</strong>
                    <span className="admin-dash-badge">{c.date}</span>
                  </div>
                  <p className="admin-card-sub">
                    {c.issuer}
                    {c.credentialId ? ` · ID: ${c.credentialId}` : ''}
                  </p>
                </div>
              </div>
            )}
            renderForm={({ form, setField, errors }) => (
              <>
                <AdminFieldWrapper id="cert-name" label="Name" required error={errors.name}>
                  <input
                    id="cert-name"
                    className="admin-input"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    placeholder="AWS Certified Solutions Architect"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="cert-issuer" label="Provider" required error={errors.issuer}>
                  <input
                    id="cert-issuer"
                    className="admin-input"
                    value={form.issuer}
                    onChange={(e) => setField('issuer', e.target.value)}
                    placeholder="Amazon Web Services"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="cert-id" label="Credential ID" error={errors.credentialId}>
                  <input
                    id="cert-id"
                    className="admin-input"
                    value={form.credentialId}
                    onChange={(e) => setField('credentialId', e.target.value)}
                    placeholder="AWS-123456"
                  />
                </AdminFieldWrapper>

                <AdminFieldWrapper id="cert-year" label="Year" required error={errors.date}>
                  <input
                    id="cert-year"
                    className="admin-input"
                    value={form.date}
                    onChange={(e) => setField('date', e.target.value)}
                    placeholder="2024"
                  />
                </AdminFieldWrapper>

                <div className="admin-form-span-2">
                  <AdminFieldWrapper id="cert-url" label="Verification Link" error={errors.url}>
                    <input
                      id="cert-url"
                      type="url"
                      className="admin-input"
                      value={form.url}
                      onChange={(e) => setField('url', e.target.value)}
                      placeholder="https://www.credly.com/..."
                    />
                  </AdminFieldWrapper>
                </div>

                <div className="admin-form-span-2">
                  <AdminImageField
                    id="cert-image"
                    label="Certificate Image"
                    value={form.image}
                    onChange={(url) => setField('image', url)}
                    error={errors.image}
                  />
                </div>
              </>
            )}
          />
        )}

        {activeSection === 'security' && <SecuritySection />}
      </main>
    </div>
  )
}
