import { expect, test } from '@playwright/test'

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
    await expect(profileRole).toContainText('Software Engineer')
  })

  test('should render navigation links for all sections', async ({ page }) => {
    await page.goto('/about')
    const navLinks = page.locator('.nav-links .nav-link')
    await expect(navLinks).toHaveCount(8)
  })

  test('should load the Font Awesome webfonts', async ({ page }) => {
    const failedFonts: string[] = []
    page.on('response', (response) => {
      if (/fa-(?:solid|regular|brands)-\d+.*\.woff2/.test(response.url()) && !response.ok()) {
        failedFonts.push(`${response.status()} ${response.url()}`)
      }
    })

    await page.goto('/about')
    const loaded = await page.evaluate(async () => {
      const faces = await Promise.all([
        document.fonts.load('900 1em "Font Awesome 7 Free"'),
        document.fonts.load('400 1em "Font Awesome 7 Free"'),
        document.fonts.load('400 1em "Font Awesome 7 Brands"'),
      ])
      return faces.map(set => set.length)
    })

    expect(loaded).toEqual([1, 1, 1])
    expect(failedFonts).toEqual([])
  })

  test('should show the download CV button', async ({ page }) => {
    await page.goto('/about')
    const downloadBtn = page.locator('.button__text')
    await expect(downloadBtn).toContainText('My CV')
  })
})
