import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

test('build includes indexable HTML for every sitemap URL before Vue mounts', async ({ page }) => {
  test.skip(!existsSync('dist/index.html'), 'Run pnpm build to check the production output')
  const urls = await page.evaluate((xml) => {
    const sitemap = new DOMParser().parseFromString(xml, 'application/xml')
    return Array.from(sitemap.querySelectorAll('loc'), loc => loc.textContent!.trim())
  }, readFileSync('public/sitemap.xml', 'utf8'))

  expect(urls.length).toBeGreaterThan(0)
  const titles = new Set<string>()
  for (const url of urls) {
    const html = readFileSync(join('dist', new URL(url).pathname, 'index.html'), 'utf8')
    const head = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      return {
        title: doc.title,
        description: doc.querySelector('meta[name="description"]')?.getAttribute('content'),
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        ogUrl: doc.querySelector('meta[property="og:url"]')?.getAttribute('content'),
        ogTitle: doc.querySelector('meta[property="og:title"]')?.getAttribute('content'),
        twitterTitle: doc.querySelector('meta[name="twitter:title"]')?.getAttribute('content'),
      }
    }, html)
    expect(head.title).toBeTruthy()
    expect(head.description).toBeTruthy()
    expect(head.canonical).toBe(url)
    expect(head.ogUrl).toBe(url)
    expect(head.ogTitle).toBe(head.title)
    expect(head.twitterTitle).toBe(head.title)
    titles.add(head.title)
  }
  expect(titles.size).toBe(urls.length)
  expect(readFileSync('dist/404.html', 'utf8')).toBe(readFileSync('dist/index.html', 'utf8'))
})

test('built deep link boots with root assets, error reporting and client navigation', async ({ page }) => {
  test.skip(!existsSync('dist/index.html'), 'Run pnpm build to check the production output')
  await page.route('**/experience/', route => route.fulfill({ path: 'dist/experience/index.html' }))
  await page.route('**/assets/*', route => route.fulfill({ path: join('dist', new URL(route.request().url()).pathname) }))
  await page.route('https://scripts.simpleanalyticscdn.com/**', route => route.fulfill({ body: '' }))
  await page.goto('/experience/')
  await expect(page.locator('#experience')).toBeInViewport()
  const interests = page.locator('img[src$="/interests.png"]').first()
  await expect(interests).toHaveAttribute('src', '/images/pictures/interests.png')
  await expect.poll(() => interests.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)

  const events = await page.evaluate(() => {
    const calls: unknown[][] = []
    Object.assign(window, { sa_event: (...args: unknown[]) => calls.push(args) })
    window.dispatchEvent(new ErrorEvent('error', { message: 'deep link check' }))
    return calls
  })
  expect(events).toContainEqual(['client_error', { message: 'deep link check' }])
  await page.locator('.nav-links .nav-link').filter({ hasText: 'Skills' }).click()
  await expect(page).toHaveURL('/skills')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nimakarimi.me/skills')
})

test.describe('App Loading', () => {
  test('should load the home page successfully', async ({ page }) => {
    await page.goto('/about')
    await expect(page).toHaveTitle(/Nima/i)
  })

  test('should render the sidebar navigation on desktop', async ({ page }) => {
    await page.goto('/about')
    const sidebar = page.locator('.nav-sidebar')
    await expect(sidebar).toBeVisible()
  })

  test('should display the profile card with name and role', async ({ page }) => {
    await page.goto('/about')
    const profileName = page.locator('.nav-profile-card-title').first()
    await expect(profileName).toContainText('Nima Karimi')

    const profileRole = page.locator('.nav-profile-card-subtitle').first()
    await expect(profileRole).toContainText('AI Engineer')
  })

  test('should render navigation links for all sections', async ({ page }) => {
    await page.goto('/about')
    const navLinks = page.locator('.nav-links .nav-link')
    await expect(navLinks).toHaveCount(8)
  })

  test('should load Font Awesome glyphs for navigation, socials, and sections', async ({ page }) => {
    await page.goto('/about')

    for (const selector of ['.nav-links .fa-solid', '#about .fa-brands', '#experience .fa-regular']) {
      const icon = page.locator(selector).first()
      await expect(icon).toBeVisible()
      const hasGlyphFont = await icon.evaluate(async (el) => {
        const style = getComputedStyle(el, '::before')
        const glyph = style.content.match(/^"([^"]+)"/)?.[1]
        if (!glyph)
          return false

        const faces = await document.fonts.load(`${style.fontWeight} 1em ${style.fontFamily}`, glyph)
        return faces.some(face => face.status === 'loaded')
      })
      expect(hasGlyphFont, selector).toBe(true)
    }
  })

  test('should show the download CV button', async ({ page }) => {
    await page.goto('/about')
    const downloadBtn = page.locator('.button__text')
    await expect(downloadBtn).toContainText('My CV')
  })
})
