import { expect, test } from '@playwright/test'

test.describe('Hobbies Section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
  })

  test('should display the hobbies section title', async ({ page }) => {
    const section = page.locator('#hobbies')
    await expect(section).toBeVisible()
    await expect(section.locator('.section-title')).toContainText('Hobbies')
  })

  test('should display activity items', async ({ page }) => {
    const section = page.locator('#hobbies')
    await expect(section).toContainText('Family & Friends')
    await expect(section).toContainText('My Projects')
    await expect(section).toContainText('Exercise')
    await expect(section).toContainText('Cooking')
  })

  test('draws the activity pie when the chart scrolls into view', async ({ page }) => {
    const chart = page.locator('#hobbies .chart-wrapper')
    const canvas = chart.locator('canvas')
    await expect(chart).toBeVisible()
    await expect(canvas).toHaveCount(0)
    await chart.scrollIntoViewIfNeeded()
    await expect(canvas).toBeVisible()
    await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
      const { width, height } = element
      const pixels = element.getContext('2d')?.getImageData(0, 0, width, height).data
      return pixels?.some((value, index) => index % 4 === 3 && value > 0) ?? false
    })).toBe(true)
  })

  test('should display interest items', async ({ page }) => {
    const section = page.locator('#hobbies')
    await expect(section).toContainText('Hiking')
    await expect(section).toContainText('CrossFit')
    await expect(section).toContainText('Chess')
    await expect(section).toContainText('Programming')
    await expect(section).toContainText('Coffee')
  })

  test('should display the interests subcategory heading', async ({ page }) => {
    const section = page.locator('#hobbies')
    await expect(section).toContainText('Interests')
  })
})
