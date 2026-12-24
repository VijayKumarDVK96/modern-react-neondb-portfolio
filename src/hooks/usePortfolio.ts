/**
 * React Query hooks for fetching portfolio data from the Neon Function API.
 * Includes graceful fallbacks to static data from portfolio.ts when the
 * backend API is unreachable or during initial load.
 */
import { useQuery } from '@tanstack/react-query'
import {
  api,
  type Project,
  type Specialization,
  type Education,
  type Experience,
  type Skill,
  type Certification,
  type Profile,
  type Contact,
  type SkillCategory,
} from '../lib/api'
import * as staticData from '../data/portfolio'

// --- Fallback Data Adapters ---

const fallbackProjects: Project[] = staticData.projects.map((p, idx) => ({
  id: p.id,
  title: p.title,
  description: p.description,
  longDescription: p.longDescription,
  tech: p.tech,
  repoUrl: p.repoUrl ?? null,
  liveUrl: p.liveUrl ?? null,
  featured: p.featured,
  image: p.image ?? null,
  images: p.images,
  category: p.category ?? null,
  order: idx,
  createdAt: new Date().toISOString(),
}))

const fallbackSpecializations: Specialization[] = staticData.specializations.map((s, idx) => ({
  id: idx + 1,
  title: s.title,
  description: s.description,
  icon: s.icon,
  color: s.color,
  order: idx,
  createdAt: new Date().toISOString(),
}))

const fallbackEducation: Education[] = staticData.education.map((e, idx) => ({
  id: idx + 1,
  degree: e.degree,
  institution: e.institution,
  location: e.location ?? null,
  period: e.period,
  highlights: e.highlights,
  order: idx,
  createdAt: new Date().toISOString(),
}))

const fallbackExperience: Experience[] = staticData.experience.map((e, idx) => ({
  id: idx + 1,
  role: e.role,
  company: e.company,
  location: e.location ?? null,
  period: e.period,
  type: e.type ?? null,
  highlights: e.highlights,
  technologies: e.technologies,
  order: idx,
  createdAt: new Date().toISOString(),
}))

const fallbackSkills: Skill[] = Object.entries(staticData.skills).flatMap(
  ([category, list]) =>
    list.map((item, idx) => ({
      id: idx + 1,
      category,
      name: item.name,
      level: item.level,
      icon: item.icon,
      color: item.color,
      order: idx,
      createdAt: new Date().toISOString(),
    })),
)

const fallbackCertifications: Certification[] = staticData.certifications.map((c, idx) => ({
  id: idx + 1,
  name: c.name,
  issuer: c.issuer,
  date: c.date,
  expiry: c.expiry ?? null,
  credentialId: c.credentialId ?? null,
  url: c.url ?? '',
  order: idx,
  createdAt: new Date().toISOString(),
}))

const fallbackProfile: Profile = {
  id: 1,
  name: staticData.profile.name,
  title: staticData.profile.title,
  tagline: staticData.profile.tagline,
  email: staticData.profile.email,
  phone: staticData.profile.phone ?? null,
  location: staticData.profile.location ?? null,
  website: staticData.profile.website ?? null,
  github: staticData.profile.github ?? null,
  linkedin: staticData.profile.linkedin ?? null,
  twitter: staticData.profile.twitter ?? null,
  instagram: staticData.profile.instagram ?? null,
  summary: staticData.profile.summary,
  avatar: staticData.profile.avatar ?? null,
  updatedAt: new Date().toISOString(),
}

const fallbackContact: Contact = {
  id: 1,
  name: 'Vijayakumar D',
  dateOfBirth: '1996-01-30',
  dateOfJoining: '2017-08-10',
  email: staticData.contact.email,
  phone: staticData.contact.phone ?? null,
  location: staticData.contact.location ?? null,
  availability: staticData.contact.availability ?? null,
  preferredContact: staticData.contact.preferredContact ?? null,
  responseTime: staticData.contact.responseTime ?? null,
  github: staticData.contact.github ?? null,
  linkedin: staticData.contact.linkedin ?? null,
  twitter: staticData.contact.twitter ?? null,
  website: staticData.contact.website ?? null,
  updatedAt: new Date().toISOString(),
}

// --- Public data queries (with seamless fallback) ---

export function useProjects(options?: { includeInactive?: boolean }) {
  const includeInactive = options?.includeInactive ?? false
  return useQuery({
    queryKey: ['projects', { includeInactive }],
    queryFn: async () => {
      try {
        const data = await api.listProjects({ includeInactive })
        return Array.isArray(data) && data.length > 0 ? data : fallbackProjects
      } catch {
        return fallbackProjects
      }
    },
    initialData: fallbackProjects,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useSpecializations() {
  return useQuery({
    queryKey: ['specializations'],
    queryFn: async () => {
      try {
        const data = await api.listSpecializations()
        return Array.isArray(data) && data.length > 0 ? data : fallbackSpecializations
      } catch {
        return fallbackSpecializations
      }
    },
    initialData: fallbackSpecializations,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useEducation() {
  return useQuery({
    queryKey: ['education'],
    queryFn: async () => {
      try {
        const data = await api.listEducation()
        return Array.isArray(data) && data.length > 0 ? data : fallbackEducation
      } catch {
        return fallbackEducation
      }
    },
    initialData: fallbackEducation,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

function parseDateScore(raw: string): number {
  const s = raw.trim()
  if (!s) return 0
  if (/^(present|current|now)$/i.test(s)) return Number.POSITIVE_INFINITY
  const yearMatch = s.match(/\b(19|20)\d{2}\b/)
  if (!yearMatch) return 0
  const year = Number(yearMatch[0])
  const monthMatch = s.match(/\b(?:19|20)\d{2}[-/](\d{1,2})\b/)
  const month = monthMatch ? Number(monthMatch[1]) : 0
  return year * 100 + month
}

function getExperienceSortRange(exp: Experience): { start: number; end: number } {
  const parts = (exp.period ?? '').split(/\s*[—–]\s*|\s+-\s+/).map((s) => s.trim())
  const startRaw = exp.fromDate?.trim() || parts[0] || ''
  const endRaw = exp.toDate?.trim() || parts[1] || ''
  const start = parseDateScore(startRaw)
  const end = endRaw ? parseDateScore(endRaw) : start
  return { start, end }
}

function sortExperienceDesc(items: Experience[]): Experience[] {
  return [...items].sort((a, b) => {
    const ra = getExperienceSortRange(a)
    const rb = getExperienceSortRange(b)
    if (rb.end !== ra.end) return rb.end - ra.end
    if (rb.start !== ra.start) return rb.start - ra.start
    return a.id - b.id
  })
}

export function useExperience() {
  return useQuery({
    queryKey: ['experience'],
    queryFn: async () => {
      try {
        const data = await api.listExperience()
        const list = Array.isArray(data) && data.length > 0 ? data : fallbackExperience
        return sortExperienceDesc(list)
      } catch {
        return sortExperienceDesc(fallbackExperience)
      }
    },
    initialData: () => sortExperienceDesc(fallbackExperience),
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

const fallbackSkillCategories: SkillCategory[] = [
  { id: 1, slug: 'languages', label: 'Languages', order: 0, createdAt: '' },
  { id: 2, slug: 'frontend', label: 'Frontend', order: 1, createdAt: '' },
  { id: 3, slug: 'backend', label: 'Backend', order: 2, createdAt: '' },
  { id: 4, slug: 'cloudDevops', label: 'Cloud & DevOps', order: 3, createdAt: '' },
  { id: 5, slug: 'testing', label: 'Testing', order: 4, createdAt: '' },
  { id: 6, slug: 'tools', label: 'Tools', order: 5, createdAt: '' },
]

export function useSkillCategories() {
  return useQuery({
    queryKey: ['skill-categories'],
    queryFn: async () => {
      try {
        const data = await api.listSkillCategories()
        return Array.isArray(data) && data.length > 0 ? data : fallbackSkillCategories
      } catch {
        return fallbackSkillCategories
      }
    },
    initialData: fallbackSkillCategories,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useSkills() {
  return useQuery({
    queryKey: ['skills'],
    queryFn: async () => {
      try {
        const data = await api.listSkills()
        return Array.isArray(data) && data.length > 0 ? data : fallbackSkills
      } catch {
        return fallbackSkills
      }
    },
    initialData: fallbackSkills,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCertifications() {
  return useQuery({
    queryKey: ['certifications'],
    queryFn: async () => {
      try {
        const data = await api.listCertifications()
        return Array.isArray(data) && data.length > 0 ? data : fallbackCertifications
      } catch {
        return fallbackCertifications
      }
    },
    initialData: fallbackCertifications,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      try {
        const data = await api.getProfile()
        return data ?? fallbackProfile
      } catch {
        return fallbackProfile
      }
    },
    initialData: fallbackProfile,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

export function useContact() {
  return useQuery({
    queryKey: ['contact'],
    queryFn: async () => {
      try {
        const data = await api.getContact()
        return data ?? fallbackContact
      } catch {
        return fallbackContact
      }
    },
    initialData: fallbackContact,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  })
}

// Type exports
export type { Project, Specialization, Certification }