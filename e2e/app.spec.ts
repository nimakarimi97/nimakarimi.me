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
