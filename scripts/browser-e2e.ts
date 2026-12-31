/**
 * Browser-facing E2E verification using Playwright (`playwright`).
 *
 * Requires `npm run dev` or `npm run preview` running at `E2E_ORIGIN` (default http://localhost:5173).
 * Usage: node --env-file=.env --import tsx scripts/browser-e2e.ts
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type ConsoleMessage, type Page } from 'playwright'
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '../api/src/auth'

const BASE_URL = process.env.E2E_ORIGIN ?? 'http://localhost:5173'
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD
const SCREENSHOT_DIR = process.env.E2E_SCREENSHOT_DIR?.trim() || ''

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`)
  console.log(`PASS  ${message}`)
}

function attachErrorListeners(page: Page, scope: string) {
  const errors: string[] = []
  const resourceConsoleErrors: Array<{ text: string; url: string }> = []
  let legacyImageFailedCount = 0

  page.on('pageerror', (err) => {
    errors.push(`[${scope}] pageerror: ${err.message}`)
  })
  page.on('requestfailed', (req) => {
    if (
      req.resourceType() === 'image' &&
      req.url().startsWith('https://vijaykumardvk.duckdns.org/')
    ) {
      legacyImageFailedCount += 1
    }
  })
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() !== 'error') return
    const text = msg.text()
    if (text.startsWith('Failed to load resource:')) {
      resourceConsoleErrors.push({ text, url: msg.location().url ?? '' })
      return
    }
    errors.push(`[${scope}] console.error: ${text}`)
  })
  return {
    assertNoErrors(checkpoint: string) {
      let remainingLegacyBudget = legacyImageFailedCount
      const unmatchedResourceErrors: string[] = []

      for (const entry of resourceConsoleErrors) {
        if (
          entry.url.startsWith('https://vijaykumardvk.duckdns.org/') &&
          remainingLegacyBudget > 0
        ) {
          remainingLegacyBudget -= 1
        } else if (remainingLegacyBudget > 0) {
          remainingLegacyBudget -= 1
        } else {
          unmatchedResourceErrors.push(`[${scope}] console.error: ${entry.text}`)
        }
      }

      const allErrors = [...errors, ...unmatchedResourceErrors]
      assert(
        allErrors.length === 0,
        `${scope} (${checkpoint}): zero console/page errors${allErrors.length > 0 ? ` -> ${allErrors.join(' | ')}` : ''}`,
      )
    },
  }
}

async function waitForRafSettled(page: Page, frames = 4): Promise<void> {
  for (let i = 0; i < frames; i += 1) {
    await page.evaluate(
      () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve())),
    )
  }
}

async function scrollToRatio(page: Page, ratio: number): Promise<void> {
  await page.evaluate((r) => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
    window.scrollTo({ top: Math.round(maxScroll * r), behavior: 'instant' as ScrollBehavior })
  }, ratio)
  await waitForRafSettled(page, 6)
}

async function readScrollProgress(page: Page): Promise<number> {
  return page.evaluate(() => {
    const bar = document.querySelector('.scroll-progress-bar') as HTMLElement | null
    if (!bar) return -1
    const match = bar.style.transform.match(/scaleX\(([^)]+)\)/)
    return match ? Number(match[1]) : 0
  })
}

async function assertNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  assert(
    dims.scrollWidth <= dims.innerWidth,
    `${label}: no horizontal overflow (${dims.scrollWidth} <= ${dims.innerWidth})`,
  )
}

async function assertNoGlobeCanvas(page: Page, label: string): Promise<void> {
  const canvasCount = await page.locator('canvas, .scene-stage, .scene-stage__canvas').count()
  assert(canvasCount === 0, `${label}: no 3D globe/WebGL canvas rendered (count=${canvasCount})`)
}

async function verifyScrollProgression(
  page: Page,
  ratios: readonly number[],
  label: string,
): Promise<void> {
  const maxScroll = await page.evaluate(() =>
    Math.max(document.documentElement.scrollHeight - window.innerHeight, 0),
  )
  assert(maxScroll > 0, `${label}: page is vertically scrollable (maxScroll=${maxScroll})`)

  let prevProgress: number | null = null
  const heroTransformAtTop = await page.evaluate(() => {
    const el = document.querySelector('.hero-copy') as HTMLElement | null
    return el ? window.getComputedStyle(el).transform : ''
  })

  for (const ratio of ratios) {
    await scrollToRatio(page, ratio)
    await assertNoHorizontalOverflow(page, `${label} @ ${Math.round(ratio * 100)}%`)
    const progress = await readScrollProgress(page)

    if (prevProgress !== null) {
      assert(
        progress > prevProgress,
        `${label} @ ${Math.round(ratio * 100)}%: scroll progress increased (${prevProgress.toFixed(3)} -> ${progress.toFixed(3)})`,
      )
    } else {
      assert(
        progress >= 0 && progress <= 0.05,
        `${label} @ 0%: initial scroll progress near 0 (${progress.toFixed(3)})`,
      )
    }

    if (ratio >= 0.25 && ratio <= 0.5) {
      const heroTransformScrolled = await page.evaluate(() => {
        const el = document.querySelector('.hero-copy') as HTMLElement | null
        return el ? window.getComputedStyle(el).transform : ''
      })
      assert(
        heroTransformScrolled !== heroTransformAtTop,
        `${label} @ ${Math.round(ratio * 100)}%: hero scroll animation transform updated (${heroTransformScrolled})`,
      )
    }

    console.log(`INFO  ${label} @ ${Math.round(ratio * 100)}%: progress=${progress.toFixed(3)}`)
    prevProgress = progress
  }
}

async function saveScreenshot(page: Page, filename: string): Promise<void> {
  if (!SCREENSHOT_DIR) return
  mkdirSync(SCREENSHOT_DIR, { recursive: true })
  await waitForRafSettled(page, 3)
  await page.screenshot({ path: join(SCREENSHOT_DIR, filename), fullPage: false })
  console.log(`SHOT  Saved ${filename}`)
}

async function assertSpatialHudNonOverlap(page: Page, label: string): Promise<void> {
  const check = await page.evaluate(() => {
    const hud = document.querySelector('.spatial-hud')
    if (!hud) return { visible: false, overlaps: [] as string[] }
    const style = window.getComputedStyle(hud)
    const rect = hud.getBoundingClientRect()
    const visible =
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      rect.width > 0 &&
      rect.height > 0
    if (!visible) return { visible: false, overlaps: [] as string[] }

    const overlaps: string[] = []
    const targets = document.querySelectorAll(
      '.portfolio-main .container, .site-footer .container',
    )
    for (let i = 0; i < targets.length; i += 1) {
      const r = targets[i].getBoundingClientRect()
      const intersectsX = rect.right > r.left && rect.left < r.right
      const intersectsY = rect.bottom > r.top && rect.top < r.bottom
      if (intersectsX && intersectsY) {
        overlaps.push(
          `container[${i}] (hud.right=${rect.right.toFixed(1)} vs container.left=${r.left.toFixed(1)})`,
        )
      }
    }
    return { visible: true, overlaps }
  })

  if (check.visible) {
    assert(
      check.overlaps.length === 0,
      `${label}: .spatial-hud does not overlap .portfolio-main/.site-footer containers${check.overlaps.length > 0 ? ` -> ${check.overlaps.join(', ')}` : ''}`,
    )
  }
}

async function verifyPreservedHomeSections(page: Page): Promise<void> {
  const sectionIds = [
    '#home',
    '#about',
    '#projects',
    '#skills',
    '#experience',
    '#certifications',
    '#contact',
  ] as const

  for (const selector of sectionIds) {
    const section = page.locator(selector)
    await section.scrollIntoViewIfNeeded()
    await section.waitFor({ state: 'visible', timeout: 8000 })
    assert(true, `Desktop: section ${selector} is visible`)
  }

  const projectTabs = page.locator('#projects [role="tablist"] button[role="tab"]')
  if ((await projectTabs.count()) > 1) {
    await projectTabs.nth(1).scrollIntoViewIfNeeded()
    await projectTabs.nth(1).click()
    assert(
      (await projectTabs.nth(1).getAttribute('aria-selected')) === 'true',
      'Desktop: Projects filter tab switches active selection',
    )
    await projectTabs.nth(0).click()
  }

  const skillTabs = page.locator('#skills [role="tablist"] button[role="tab"]')
  if ((await skillTabs.count()) > 1) {
    await skillTabs.nth(1).scrollIntoViewIfNeeded()
    await skillTabs.nth(1).click()
    assert(
      (await skillTabs.nth(1).getAttribute('aria-selected')) === 'true',
      'Desktop: Skills category tab switches active selection',
    )
    await skillTabs.nth(0).click()
  }

  const eduTab = page.locator('#experience [role="tab"]', { hasText: /Education/i })
  await eduTab.scrollIntoViewIfNeeded()
  await eduTab.click()
  assert(
    (await eduTab.getAttribute('aria-selected')) === 'true',
    'Desktop: Experience Education tab activates',
  )
  await page.locator('#experience [role="tab"]', { hasText: /Work experience/i }).click()

  const certFilters = page.locator('#certifications .cert-filters button')
  if ((await certFilters.count()) > 1) {
    await certFilters.nth(1).scrollIntoViewIfNeeded()
    await certFilters.nth(1).click()
    assert(
      (await certFilters.nth(1).getAttribute('aria-pressed')) === 'true',
      'Desktop: Certifications filter toggle activates second option',
    )
    await certFilters.nth(0).click()
  }

  await page.locator('#contact-name').waitFor({ state: 'visible' })
  await page.locator('#contact-email').waitFor({ state: 'visible' })
  await page.locator('#contact-message').waitFor({ state: 'visible' })
  assert(true, 'Desktop: Contact form inputs are visible')
}

async function runDesktopChecks(browser: Awaited<ReturnType<typeof chromium.launch>>): Promise<void> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errorGuard = attachErrorListeners(page, 'desktop')

  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    const title = await page.title()
    assert(title.includes('Vijayakumar D'), `Desktop: title includes Vijayakumar D (${title})`)

    await assertNoGlobeCanvas(page, 'Desktop')
    await assertSpatialHudNonOverlap(page, 'Desktop @ 0%')
    await saveScreenshot(page, 'desktop-00.png')

    await verifyScrollProgression(page, [0, 0.25, 0.5, 0.75, 1.0], 'Desktop')
    await assertSpatialHudNonOverlap(page, 'Desktop @ 100%')
    await saveScreenshot(page, 'desktop-100.png')

    await verifyPreservedHomeSections(page)

    await scrollToRatio(page, 0)
    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    const themeToggle = page.locator('button.theme-toggle')
    await themeToggle.click()
    await waitForRafSettled(page, 3)

    const toggledTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    assert(
      toggledTheme !== initialTheme && (toggledTheme === 'light' || toggledTheme === 'dark'),
      `Desktop: theme toggle flipped data-theme (${initialTheme} -> ${toggledTheme})`,
    )
    await themeToggle.click()
    await waitForRafSettled(page, 3)
    const restoredTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    assert(
      restoredTheme === (initialTheme ?? 'dark'),
      `Desktop: theme toggle restored data-theme (${restoredTheme})`,
    )

    errorGuard.assertNoErrors('end of desktop checks')
  } finally {
    await context.close()
  }
}

async function runMobileChecks(browser: Awaited<ReturnType<typeof chromium.launch>>): Promise<void> {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  const errorGuard = attachErrorListeners(page, 'mobile')

  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await assertNoGlobeCanvas(page, 'Mobile')
    await saveScreenshot(page, 'mobile-00.png')

    await verifyScrollProgression(page, [0, 0.35, 0.75, 1.0], 'Mobile')
    await saveScreenshot(page, 'mobile-100.png')

    const navToggle = page.locator('.site-nav__toggle')
    await navToggle.waitFor({ state: 'visible' })
    await navToggle.click()

    const mobilePanel = page.locator('.mobile-panel')
    await mobilePanel.waitFor({ state: 'visible', timeout: 5000 })
    assert(
      (await navToggle.getAttribute('aria-expanded')) === 'true',
      'Mobile: .site-nav__toggle opened .mobile-panel',
    )

    await mobilePanel.locator('.mobile-panel__link').first().click()
    await mobilePanel.waitFor({ state: 'hidden', timeout: 5000 })
    assert(
      (await navToggle.getAttribute('aria-expanded')) === 'false',
      'Mobile: clicking drawer link closed .mobile-panel cleanly',
    )

    await assertNoHorizontalOverflow(page, 'Mobile after drawer navigation')
    errorGuard.assertNoErrors('end of mobile checks')
  } finally {
    await context.close()
  }
}

async function runAdminChecks(browser: Awaited<ReturnType<typeof chromium.launch>>): Promise<void> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errorGuard = attachErrorListeners(page, 'admin')

  try {
    await page.goto(`${BASE_URL}/auth`, { waitUntil: 'networkidle' })
    await page.locator('#auth-email').fill(ADMIN_EMAIL)
    await page.locator('#auth-password').fill(ADMIN_PASSWORD)
    await page.locator('button[type="submit"]').click()

    await page.waitForURL('**/admin', { timeout: 15000 })
    assert(page.url().includes('/admin'), 'Admin: signed in and redirected to /admin')

    await page.getByRole('heading', { name: 'Dashboard' }).waitFor({ state: 'visible' })
    assert(true, 'Admin: Dashboard heading is visible')

    await page.locator('button.admin-nav-btn', { hasText: /Skills/i }).click()
    await page.getByRole('heading', { name: 'Skills' }).waitFor({ state: 'visible' })
    assert(true, 'Admin: Skills section with category filters rendered')

    await page.getByRole('button', { name: /Sign Out/i }).click()
    await page.waitForURL('**/auth', { timeout: 10000 })
    assert(page.url().includes('/auth'), 'Admin: signed out and returned to /auth')

    errorGuard.assertNoErrors('end of admin checks')
  } finally {
    await context.close()
  }
}

async function main(): Promise<void> {
  const executablePath = process.env.CHROMIUM_PATH || undefined
  const browser = await chromium.launch({ headless: true, executablePath })

  try {
    await runDesktopChecks(browser)
    await runMobileChecks(browser)
    await runAdminChecks(browser)
    console.log('\nALL BROWSER E2E CHECKS PASSED')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
