import { sql } from 'drizzle-orm'
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

/**
 * Admin users — credentials stored directly in Postgres (salted scrypt hash).
 * No public registration is exposed.
 */
export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Profile — single row with personal info, social links, and summary.
 */
export const profile = pgTable('profile', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  title: text('title').notNull(),
  tagline: text('tagline').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  location: text('location'),
  website: text('website'),
  github: text('github'),
  linkedin: text('linkedin'),
  twitter: text('twitter'),
  instagram: text('instagram'),
  summary: text('summary').notNull(),
  avatar: text('avatar'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Specializations — core areas of expertise.
 */
export const specializations = pgTable('specializations', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  color: text('color').notNull(),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Education entries.
 */
export const education = pgTable('education', {
  id: serial('id').primaryKey(),
  degree: text('degree').notNull(),
  institution: text('institution').notNull(),
  location: text('location'),
  fromDate: text('from_date'),
  toDate: text('to_date'),
  period: text('period').notNull(),
  description: text('description'),
  highlights: text('highlights')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Experience entries (work history).
 */
export const experience = pgTable('experience', {
  id: serial('id').primaryKey(),
  role: text('role').notNull(),
  company: text('company').notNull(),
  location: text('location'),
  fromDate: text('from_date'),
  toDate: text('to_date'),
  period: text('period').notNull(),
  type: text('type'),
  description: text('description'),
  highlights: text('highlights')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  technologies: text('technologies')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Skill categories — managed via Admin CRUD.
 */
export const skillCategories = pgTable('skill_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  label: text('label').notNull(),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Skills grouped by category.
 */
export const skills = pgTable('skills', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  name: text('name').notNull(),
  level: integer('level').notNull().default(100),
  icon: text('icon').notNull().default('FaCode'),
  image: text('image'),
  color: text('color').notNull().default('#6366f1'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Certifications.
 */
export const certifications = pgTable('certifications', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  issuer: text('issuer').notNull(),
  date: text('date').notNull(),
  expiry: text('expiry'),
  credentialId: text('credential_id'),
  url: text('url').notNull(),
  image: text('image'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Contact info.
 */
export const contact = pgTable('contact', {
  id: serial('id').primaryKey(),
  name: text('name'),
  dateOfBirth: text('date_of_birth'),
  dateOfJoining: text('date_of_joining'),
  email: text('email').notNull(),
  phone: text('phone'),
  location: text('location'),
  availability: text('availability'),
  preferredContact: text('preferred_contact'),
  responseTime: text('response_time'),
  github: text('github'),
  linkedin: text('linkedin'),
  twitter: text('twitter'),
  website: text('website'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Portfolio projects — the public content of the site.
 */
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  longDescription: text('long_description')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  tech: text('tech')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  repoUrl: text('repo_url'),
  liveUrl: text('live_url'),
  featured: boolean('featured').notNull().default(false),
  active: boolean('active').notNull().default(true),
  image: text('image'),
  images: text('images')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  category: text('category'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/**
 * Asset metadata. The object bytes live in Neon Object Storage; the row keeps
 * the bucket key so the two branch together (see the object-storage skill's
 * "Pairing Storage with the Database on a Branch" pattern).
 */
export const assets = pgTable('assets', {
  id: serial('id').primaryKey(),
  bucket: text('bucket').notNull(),
  key: text('key').notNull().unique(),
  contentType: text('content_type').notNull().default('application/octet-stream'),
  size: integer('size').notNull().default(0),
  uploadedBy: text('uploaded_by'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
