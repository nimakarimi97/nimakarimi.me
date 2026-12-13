import { expect, test } from '@playwright/test'

test.describe('Experience Section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
  })

  test('should display the experience section title', async ({ page }) => {
    const section = page.locator('#experience')
    await expect(section).toBeVisible()
    await expect(section.locator('.section-title')).toContainText('Experience')
  })

  test('should display all experience timeline items', async ({ page }) => {
    const timelineItems = page.locator('#experience .timeline-item:not(.timeline-item-tail)')
    await expect(timelineItems).toHaveCount(5)
  })

  test('should show the most recent experience first (Capgemini)', async ({ page }) => {
    const firstItem = page.locator('#experience .timeline-item').first()
    await expect(firstItem.locator('.timeline-item-title')).toContainText('Senior AI Engineer Consultant')
  })

  test('should show nested experience in reverse chronological order', async ({ page }) => {
    const capgemini = page.locator('#experience .timeline-item:not(.timeline-item-tail)')
      .filter({ hasText: 'Senior AI Engineer Consultant' })
    const subTitles = capgemini.locator('.sub-timeline-title')
    await expect(subTitles.first()).toContainText('Ignite Lab 2026')
    await expect(subTitles.last()).toContainText('Full-Stack Developer')
  })

  test('should load the AWS logo in experience titles and the skill tag', async ({ page }) => {
    const logo = 'img[src="/images/icons/aws.png"]'
    const ternaTitle = page.locator('#experience .sub-timeline-title').filter({ hasText: 'Terna Project' })
    const awsLogo = ternaTitle.locator(logo)

    await expect(awsLogo).toBeVisible()
    await expect.poll(() => awsLogo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('#experience .skill-item').filter({ hasText: 'AWS' }).locator(logo)).toBeVisible()
  })

  test('should show the Microsoft name and icon in the Ignite Lab card', async ({ page }) => {
    const igniteLab = page.locator('#experience .sub-timeline-item').filter({ hasText: 'Ignite Lab 2026' })
    const logo = igniteLab.locator('img[src="/images/icons/microsoft.svg"]')

    await expect(igniteLab).toContainText('Microsoft Center of Excellence')
    await expect(logo).toBeVisible()
    await expect.poll(() => logo.evaluate(img => img instanceof HTMLImageElement && img.naturalWidth > 0)).toBe(true)
  })

  test('should display company logos', async ({ page }) => {
    const logos = page.locator('#experience .timeline-item-img')
    await expect(logos.first()).toBeVisible({ timeout: 10000 })
    const count = await logos.count()
    expect(count).toBeGreaterThan(0)
  })

  test('should display skill tags on experience items', async ({ page }) => {
    const firstItem = page.locator('#experience .timeline-item:not(.timeline-item-tail)').first()
    const skillTags = firstItem.locator('.skill-item')

    await expect(skillTags.first()).toBeVisible()
    expect(await skillTags.count()).toBeGreaterThan(0)
  })

  test('should display date ranges for each experience', async ({ page }) => {
    const dates = page.locator('#experience .timeline-item:not(.timeline-item-tail)')
    const count = await dates.count()
    for (let i = 0; i < count; i++) {
      const dateTag = dates.nth(i).locator('.fa-calendar').first()
      await expect(dateTag).toBeVisible()
    }
  })
})
