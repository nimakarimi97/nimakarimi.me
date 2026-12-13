import { expect, test } from '@playwright/test'

test.describe('Experience Section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
  })

  test('should display the experience section', async ({ page }) => {
    const section = page.locator('#experience')
    await expect(section).toBeVisible()
    await expect(section.locator('.section-title')).toBeVisible()
  })

  test('should display experience timeline items', async ({ page }) => {
    await expect(page.locator('#experience .timeline-item:not(.timeline-item-tail)').first()).toBeAttached()
  })

  test('should display nested sub-items under a timeline item', async ({ page }) => {
    await expect(page.locator('#experience .sub-timeline-title').first()).toBeAttached()
  })

  test('should load the AWS logo in a title and in the skill tags', async ({ page }) => {
    const logo = page.locator('#experience img[src="/images/icons/aws.png"]')
    await expect(logo.first()).toBeAttached()
    await expect.poll(() => logo.first().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('#experience .skill-item img[src="/images/icons/aws.png"]').first()).toBeAttached()
  })

  test('should load the Microsoft logo in a sub-item', async ({ page }) => {
    const logo = page.locator('#experience .sub-timeline-item img[src="/images/icons/microsoft.svg"]')
    await expect(logo.first()).toBeAttached()
    await expect.poll(() => logo.first().evaluate(img => img instanceof HTMLImageElement && img.naturalWidth > 0)).toBe(true)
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
