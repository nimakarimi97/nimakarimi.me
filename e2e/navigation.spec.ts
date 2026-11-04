import { expect, test } from '@playwright/test'

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
  })

  for (const sectionId of ['skills', 'contact', 'experience']) {
    test(`should deep-link to ${sectionId} section from URL`, async ({ page }) => {
      await page.goto(`/${sectionId}`)

      const section = page.locator(`#${sectionId}`)
      await expect(section).toBeVisible()
      await expect(section).toBeInViewport()
      await expect.poll(async () => {
        const box = await section.boundingBox()
        return box ? Math.abs(box.y) : Number.POSITIVE_INFINITY
      }).toBeLessThan(page.viewportSize()!.height * 0.25)

      await page.reload()
      await expect(section).toBeInViewport()
    })
  }

  test('should highlight the active section in sidebar', async ({ page }) => {
    const activeItem = page.locator('.nav-item-selected')
    await expect(activeItem).toHaveCount(1)
  })

  test('should navigate to experience section via sidebar link', async ({ page }) => {
    const experienceLink = page.locator('.nav-links .nav-link').filter({ hasText: 'Experience' })
    await experienceLink.click()

    const section = page.locator('#experience')
    await expect(section).toBeVisible()
  })

  test('should navigate to education section via sidebar link', async ({ page }) => {
    const link = page.locator('.nav-links .nav-link').filter({ hasText: 'Education' })
    await link.click()

    const section = page.locator('#education')
    await expect(section).toBeVisible()
  })

  test('should navigate to skills section via sidebar link', async ({ page }) => {
    await page.waitForFunction(() => Boolean((window as any).__lenis))
    await page.evaluate(() => {
      const lenis = (window as any).__lenis
      const scrollTo = lenis.scrollTo.bind(lenis)
      ;(window as any).__sectionScrollCalls = []
      lenis.scrollTo = (target: any, options: any) => {
        ;(window as any).__sectionScrollCalls.push({ immediate: Boolean(options?.immediate) })
        return scrollTo(target, options)
      }
    })

    const link = page.locator('.nav-links .nav-link').filter({ hasText: 'Skills' })
    await link.click()

    const section = page.locator('#skills')
    await expect(page).toHaveURL('/skills')
    await expect.poll(() => page.evaluate(() => Boolean((window as any).__lenis.isScrolling))).toBe(true)
    await expect(section).toBeInViewport()
    await expect.poll(() => page.evaluate(() => (window as any).__lenis.isScrolling)).toBe(false)
    const calls = await page.evaluate(() => (window as any).__sectionScrollCalls)
    expect(calls.length).toBeGreaterThan(0)
    expect(calls.every((call: { immediate: boolean }) => !call.immediate)).toBe(true)
  })

  test('should navigate to contact section via sidebar link', async ({ page }) => {
    const link = page.locator('.nav-links .nav-link').filter({ hasText: 'Contact' })
    await link.click()

    const section = page.locator('#contact')
    await expect(section).toBeVisible()
  })

  test('should display the language picker', async ({ page }) => {
    const langPicker = page.locator('.nav-sidebar .language-picker, .nav-sidebar .language-label')
    const count = await langPicker.count()
    expect(count).toBeGreaterThan(0)
  })
})
