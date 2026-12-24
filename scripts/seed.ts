/**
 * Seed the portfolio database with static content from `src/data/portfolio.ts`.
 *
 * Run against the direct (unpooled) URL so the session persists:
 *
 *   node --env-file=.env --import tsx scripts/seed.ts
 *
 * Seeds: profile, specializations, education, experience, skills, certifications,
 * contact, and projects — every section visible on the site.
 */
import {
  profile,
  specializations,
  education as educationData,
  experience as experienceData,
  skills,
  certifications,
  contact as contactData,
  projects as projectsData,
} from '../src/data/portfolio'
import { Client } from 'pg'
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  hashPassword,
} from '../api/src/auth'

const connectionString = process.env.DATABASE_URL_UNPOOLED
if (!connectionString) {
  throw new Error('DATABASE_URL_UNPOOLED is not set')
}

const client = new Client({ connectionString })

async function main() {
  await client.connect()
  await client.query('BEGIN')

  // --- Admin User (hardcoded credentials, no public registration) ---
  await client.query(
    `INSERT INTO admin_users (email, password_hash, role, updated_at)
     VALUES ($1, $2, 'admin', now())
     ON CONFLICT (email) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       role = 'admin',
       updated_at = now()`,
    [DEFAULT_ADMIN_EMAIL, hashPassword(DEFAULT_ADMIN_PASSWORD)],
  )

  // --- Profile ---
  await client.query(
    `INSERT INTO profile (id, name, title, tagline, email, phone, location, website,
            github, linkedin, twitter, instagram, summary, avatar, updated_at)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       title = EXCLUDED.title,
       tagline = EXCLUDED.tagline,
       email = EXCLUDED.email,
       phone = EXCLUDED.phone,
       location = EXCLUDED.location,
       website = EXCLUDED.website,
       github = EXCLUDED.github,
       linkedin = EXCLUDED.linkedin,
       twitter = EXCLUDED.twitter,
       instagram = EXCLUDED.instagram,
       summary = EXCLUDED.summary,
       avatar = EXCLUDED.avatar,
       updated_at = now()`,
    [
      profile.name,
      profile.title,
      profile.tagline,
      profile.email,
      profile.phone,
      profile.location,
      profile.website,
      profile.github,
      profile.linkedin,
      profile.twitter,
      profile.instagram,
      profile.summary,
      profile.avatar,
    ],
  )

  // --- Specializations ---
  await client.query('DELETE FROM specializations')
  for (let i = 0; i < specializations.length; i++) {
    const s = specializations[i]
    await client.query(
      `INSERT INTO specializations (title, description, icon, color, "order")
       VALUES ($1, $2, $3, $4, $5)`,
      [s.title, s.description, s.icon, s.color, i],
    )
  }

  // --- Education ---
  await client.query('DELETE FROM education')
  for (let i = 0; i < educationData.length; i++) {
    const e = educationData[i]
    await client.query(
      `INSERT INTO education (degree, institution, location, period, highlights, "order")
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [e.degree, e.institution, e.location, e.period, e.highlights, i],
    )
  }

  // --- Experience ---
  await client.query('DELETE FROM experience')
  for (let i = 0; i < experienceData.length; i++) {
    const e = experienceData[i]
    await client.query(
      `INSERT INTO experience (role, company, location, period, type, highlights, technologies, "order")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        e.role,
        e.company,
        e.location,
        e.period,
        e.type ?? null,
        e.highlights,
        e.technologies,
        i,
      ],
    )
  }

  // --- Skill Categories ---
  const defaultCategories = [
    { slug: 'languages', label: 'Languages' },
    { slug: 'frontend', label: 'Frontend' },
    { slug: 'backend', label: 'Backend' },
    { slug: 'cloudDevops', label: 'Cloud & DevOps' },
    { slug: 'testing', label: 'Testing' },
    { slug: 'tools', label: 'Tools' },
  ]
  for (let i = 0; i < defaultCategories.length; i++) {
    const cat = defaultCategories[i]
    await client.query(
      `INSERT INTO skill_categories (slug, label, "order")
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET label = EXCLUDED.label, "order" = EXCLUDED."order"`,
      [cat.slug, cat.label, i],
    )
  }

  // --- Skills ---
  await client.query('DELETE FROM skills')
  const skillGroups = [
    { category: 'languages', list: skills.languages },
    { category: 'frontend', list: skills.frontend },
    { category: 'backend', list: skills.backend },
    { category: 'cloudDevops', list: skills.cloudDevops },
    { category: 'testing', list: skills.testing },
    { category: 'tools', list: skills.tools },
  ]
  for (const group of skillGroups) {
    let i = 0
    for (const s of group.list) {
      await client.query(
        `INSERT INTO skills (category, name, level, icon, color, "order")
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [group.category, s.name, s.level, s.icon, s.color, i++],
      )
    }
  }

  // --- Certifications ---
  await client.query('DELETE FROM certifications')
  for (let i = 0; i < certifications.length; i++) {
    const c = certifications[i]
    await client.query(
      `INSERT INTO certifications (name, issuer, date, expiry, credential_id, url, "order")
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [c.name, c.issuer, c.date, c.expiry ?? null, c.credentialId, c.url, i],
    )
  }

  // --- Contact ---
  await client.query(
    `INSERT INTO contact (id, name, date_of_birth, date_of_joining, email, phone, location, availability, preferred_contact,
              response_time, github, linkedin, twitter, website, updated_at)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       date_of_birth = EXCLUDED.date_of_birth,
       date_of_joining = EXCLUDED.date_of_joining,
       email = EXCLUDED.email,
       phone = EXCLUDED.phone,
       location = EXCLUDED.location,
       availability = EXCLUDED.availability,
       preferred_contact = EXCLUDED.preferred_contact,
       response_time = EXCLUDED.response_time,
       github = EXCLUDED.github,
       linkedin = EXCLUDED.linkedin,
       twitter = EXCLUDED.twitter,
       website = EXCLUDED.website,
       updated_at = now()`,
    [
      'Vijayakumar D',
      '1996-01-30',
      '2017-08-10',
      contactData.email,
      contactData.phone,
      contactData.location,
      contactData.availability,
      contactData.preferredContact,
      contactData.responseTime,
      contactData.github,
      contactData.linkedin,
      contactData.twitter,
      contactData.website,
    ],
  )

  // --- Projects ---
  await client.query('DELETE FROM projects')
  for (let i = 0; i < projectsData.length; i++) {
    const p = projectsData[i]
    await client.query(
      `INSERT INTO projects (title, description, long_description, tech, repo_url,
                   live_url, featured, image, category, "order")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        p.title,
        p.description,
        p.longDescription,
        p.tech,
        p.repoUrl,
        p.liveUrl ?? null,
        p.featured ?? false,
        p.image,
        p.category,
        i,
      ],
    )
  }

  await client.query('COMMIT')
  await client.end()

  console.log('Portfolio database seeded successfully.')
}

main().catch((err) => {
  console.error(err)
  client.end()
  process.exit(1)
})
