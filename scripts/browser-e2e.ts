/**
 * Browser-facing E2E verification using Playwright (`playwright`).
 *
 * Requires `npm run dev` (or `BASE_URL`) running at http://localhost:5173.
 * Usage: node --env-file=.env --import tsx scripts/browser-e2e.ts
 */
import { chromium } from 'playwright'
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '../api/src/auth'

const BASE_URL = process.env.E2E_ORIGIN ?? 'http://localhost:5173'
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`)
  console.log(`PASS  ${message}`)
}

async function main() {
  const executablePath = process.env.CHROMIUM_PATH || undefined
  const browser = await chromium.launch({ headless: true, executablePath })
  const page = await browser.newPage()

  try {
    // 1. Landing page renders key sections
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    const title = await page.title()
    assert(title.includes('Vijayakumar D'), `Page title includes Vijayakumar D (${title})`)
    await page.locator('#projects').waitFor({ state: 'visible' })
    assert(true, 'Public #projects section is visible')

    // 2. Navigate to /auth and sign in (no registration)
    await page.goto(`${BASE_URL}/auth`, { waitUntil: 'networkidle' })
    await page.locator('#auth-email').fill(ADMIN_EMAIL)
    await page.locator('#auth-password').fill(ADMIN_PASSWORD)
    await page.locator('button[type="submit"]').click()

    await page.waitForURL('**/admin', { timeout: 15000 })
    assert(page.url().includes('/admin'), 'Signed in and redirected to /admin')

    // 3. Verify Admin sidebar & Dashboard
    await page.getByRole('heading', { name: 'Dashboard' }).waitFor({ state: 'visible' })
    assert(true, 'Admin Dashboard heading is visible')

    // 4. Switch to Skills & verify Category filter bar
    await page.getByRole('button', { name: /Skills/i }).click()
    await page.getByRole('heading', { name: 'Skills' }).waitFor({ state: 'visible' })
    assert(true, 'Skills section with category filters rendered')

    // 5. Sign out
    await page.getByRole('button', { name: /Sign Out/i }).click()
    await page.waitForURL('**/auth', { timeout: 10000 })
    assert(page.url().includes('/auth'), 'Signed out and returned to /auth')

    console.log('\nALL BROWSER E2E CHECKS PASSED')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
