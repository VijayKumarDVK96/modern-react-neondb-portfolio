export type FieldErrors<T extends Record<string, unknown>> = Partial<Record<keyof T, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const YEAR_RE = /^\d{4}$/
const PHONE_RE = /^[+\d\s()-]{7,20}$/

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

export function parseCommaOrLineList(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function calculateExperienceFromJoining(dateOfJoining?: string | null): string {
  if (!dateOfJoining) return '—'
  const start = new Date(dateOfJoining)
  if (Number.isNaN(start.getTime())) return '—'
  const now = new Date()
  if (start > now) return '0 mos'

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  if (now.getDate() < start.getDate()) months -= 1
  if (months < 0) months = 0

  const years = Math.floor(months / 12)
  const remMonths = months % 12
  if (years === 0) return `${remMonths} mo${remMonths === 1 ? '' : 's'}`
  if (remMonths === 0) return `${years} yr${years === 1 ? '' : 's'}`
  return `${years} yr${years === 1 ? '' : 's'} ${remMonths} mo${remMonths === 1 ? '' : 's'}`
}

export type LoginInput = {
  email: string
  password: string
}

export function validateLogin(input: LoginInput): FieldErrors<LoginInput> {
  const errors: FieldErrors<LoginInput> = {}
  if (!input.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!input.password) {
    errors.password = 'Password is required.'
  } else if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }
  return errors
}

export type ProjectFormValues = {
  title: string
  category: string
  description: string
  tech: string
  image: string
  images: string[]
  liveUrl: string
  repoUrl: string
  featured: boolean
  active: boolean
}

export function validateProject(v: ProjectFormValues): FieldErrors<ProjectFormValues> {
  const errors: FieldErrors<ProjectFormValues> = {}
  if (!v.title.trim() || v.title.trim().length < 2) {
    errors.title = 'Project title must be at least 2 characters.'
  }
  if (!v.description.trim() || v.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  }
  if (v.liveUrl.trim() && !isValidUrl(v.liveUrl.trim())) {
    errors.liveUrl = 'Live URL must start with http:// or https://.'
  }
  if (v.repoUrl.trim() && !isValidUrl(v.repoUrl.trim())) {
    errors.repoUrl = 'Repository URL must start with http:// or https://.'
  }
  if (v.image.trim() && !v.image.trim().startsWith('/') && !isValidUrl(v.image.trim())) {
    errors.image = 'Upload an image or provide a valid URL.'
  }
  return errors
}

export type SkillCategoryFormValues = {
  label: string
}

export function validateSkillCategory(
  v: SkillCategoryFormValues,
): FieldErrors<SkillCategoryFormValues> {
  const errors: FieldErrors<SkillCategoryFormValues> = {}
  if (!v.label.trim() || v.label.trim().length < 2) {
    errors.label = 'Category name must be at least 2 characters.'
  }
  return errors
}

export type SkillFormValues = {
  name: string
  category: string
  image: string
  icon: string
}

export function validateSkill(v: SkillFormValues): FieldErrors<SkillFormValues> {
  const errors: FieldErrors<SkillFormValues> = {}
  if (!v.name.trim()) {
    errors.name = 'Skill name is required.'
  }
  if (!v.category.trim()) {
    errors.category = 'Category is required.'
  }
  if (v.image.trim() && !v.image.trim().startsWith('/') && !isValidUrl(v.image.trim())) {
    errors.image = 'Upload an image or provide a valid image URL.'
  }
  return errors
}

export type ContactFormValues = {
  name: string
  dateOfBirth: string
  location: string
  dateOfJoining: string
  github: string
  linkedin: string
  email: string
  phone: string
}

export function validateContact(v: ContactFormValues): FieldErrors<ContactFormValues> {
  const errors: FieldErrors<ContactFormValues> = {}
  if (!v.name.trim()) errors.name = 'Full name is required.'
  if (!v.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(v.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!v.location.trim()) errors.location = 'Location is required.'
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (v.dateOfBirth.trim()) {
    const dob = new Date(v.dateOfBirth)
    if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
      errors.dateOfBirth = 'Date of birth must be a valid past date.'
    }
  }
  if (v.dateOfJoining.trim()) {
    const doj = new Date(v.dateOfJoining)
    if (Number.isNaN(doj.getTime()) || doj > new Date()) {
      errors.dateOfJoining = 'Date of joining cannot be in the future.'
    }
  }
  if (v.github.trim() && !isValidUrl(v.github.trim())) {
    errors.github = 'GitHub link must be a valid http(s) URL.'
  }
  if (v.linkedin.trim() && !isValidUrl(v.linkedin.trim())) {
    errors.linkedin = 'LinkedIn profile URL must be a valid http(s) URL.'
  }
  return errors
}

export type ExperienceFormValues = {
  fromDate: string
  toDate: string
  location: string
  role: string
  company: string
  technologies: string
  type: string
  description: string
}

export function validateExperience(v: ExperienceFormValues): FieldErrors<ExperienceFormValues> {
  const errors: FieldErrors<ExperienceFormValues> = {}
  if (!v.fromDate.trim()) errors.fromDate = 'Start date is required.'
  if (!v.role.trim()) errors.role = 'Position is required.'
  if (!v.company.trim()) errors.company = 'Company name is required.'
  if (!v.location.trim()) errors.location = 'Location is required.'
  if (!v.type.trim()) errors.type = 'Work type is required.'
  if (!v.description.trim()) errors.description = 'Description is required.'
  return errors
}

export type EducationFormValues = {
  fromDate: string
  toDate: string
  location: string
  institution: string
  degree: string
}

export function validateEducation(v: EducationFormValues): FieldErrors<EducationFormValues> {
  const errors: FieldErrors<EducationFormValues> = {}
  if (!v.fromDate.trim()) errors.fromDate = 'Start year/date is required.'
  if (!v.institution.trim()) errors.institution = 'Institute name is required.'
  if (!v.degree.trim()) errors.degree = 'Degree is required.'
  if (!v.location.trim()) errors.location = 'Location is required.'
  return errors
}

export type CertificationFormValues = {
  name: string
  issuer: string
  credentialId: string
  url: string
  image: string
  date: string
}

export function validateCertification(v: CertificationFormValues): FieldErrors<CertificationFormValues> {
  const errors: FieldErrors<CertificationFormValues> = {}
  if (!v.name.trim()) errors.name = 'Certification name is required.'
  if (!v.issuer.trim()) errors.issuer = 'Provider is required.'
  if (!v.date.trim()) {
    errors.date = 'Year is required.'
  } else if (!YEAR_RE.test(v.date.trim()) && v.date.trim().length < 4) {
    errors.date = 'Enter a valid year (e.g. 2024).'
  }
  if (v.url.trim() && !isValidUrl(v.url.trim())) {
    errors.url = 'Verification link must be a valid http(s) URL.'
  }
  if (v.image.trim() && !v.image.trim().startsWith('/') && !isValidUrl(v.image.trim())) {
    errors.image = 'Upload an image or provide a valid URL.'
  }
  return errors
}

export type SpecializationFormValues = {
  title: string
  description: string
  icon: string
  color: string
}

export function validateSpecialization(v: SpecializationFormValues): FieldErrors<SpecializationFormValues> {
  const errors: FieldErrors<SpecializationFormValues> = {}
  if (v.title.trim().length < 2) errors.title = 'Title is required (min 2 characters).'
  if (v.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  }
  if (!v.icon.trim()) errors.icon = 'Icon name is required (e.g. FaReact).'
  if (!/^#[0-9a-fA-F]{3,8}$/.test(v.color.trim())) {
    errors.color = 'Color must be a valid hex code (e.g. #38BDF8).'
  }
  return errors
}
