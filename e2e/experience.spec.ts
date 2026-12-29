import type { Locator } from '@playwright/test'
import { expect, test } from '@playwright/test'

async function scrollIntoEmployer(employer: Locator, header: Locator, depth: number) {
  const inset = await header.evaluate(el => Number.parseFloat(getComputedStyle(el).top))
  await employer.evaluate((el, offset) => {
    window.scrollBy({ top: el.getBoundingClientRect().top + offset, behavior: 'instant' })
  }, depth - inset)
  await expect.poll(() => header.evaluate(el => Math.abs(el.getBoundingClientRect().top - Number.parseFloat(getComputedStyle(el).top)))).toBeLessThan(2)
  return inset
}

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

  test('should load the calendar icon for sub-item dates', async ({ page }) => {
    const period = page.locator('#experience .sub-timeline-period').first()
    await expect(period).toBeVisible()
    const hasGlyphFont = await period.evaluate(async (el) => {
      const style = getComputedStyle(el, '::before')
      const glyph = style.content.match(/^"([^"]+)"/)?.[1]
      if (!glyph)
        return false

      const faces = await document.fonts.load(`${style.fontWeight} 1em ${style.fontFamily}`, glyph)
      return faces.some(face => face.status === 'loaded')
    })
    expect(hasGlyphFont).toBe(true)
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

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test(`keeps the employer and logo in view and hands them off at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/experience')

    const section = page.locator('#experience')
    const employers = section.locator('.timeline-item:not(.timeline-item-tail)')
    const capgemini = employers.filter({ hasText: 'Capgemini' }).first()
    const keySolution = employers.filter({ hasText: 'Key Solution' }).first()
    const capgeminiHeader = capgemini.locator('.experience-employer-header')
    const nextHeader = keySolution.locator('.experience-employer-header')
    const capgeminiLogo = capgemini.locator('.experience-employer-logo img[src$="/capgemini_logo.png"]')
    const nextLogo = keySolution.locator('.experience-employer-logo img[src$="/key_solution_srl_logo.jpeg"]')

    await expect(capgeminiHeader).toContainText('Capgemini')
    await expect(capgeminiHeader).not.toContainText('hands-on technical leadership')
    const inset = await scrollIntoEmployer(capgemini, capgeminiHeader, 500)
    expect(inset).toBeGreaterThanOrEqual(0)
    expect(inset).toBeLessThan(100)
    await expect(capgeminiLogo).toBeInViewport({ ratio: 1 })
    await expect.poll(() => capgeminiLogo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect.poll(() => capgemini.locator('.experience-employer-logo').evaluate(el => Math.abs(el.getBoundingClientRect().top - Number.parseFloat(getComputedStyle(el).top)))).toBeLessThan(2)
    expect(await capgeminiLogo.evaluate((el) => {
      const header = el.closest('.timeline-item')!.querySelector('.experience-employer-header')!
      return el.getBoundingClientRect().right <= header.getBoundingClientRect().left
    })).toBe(true)

    if (viewport.width < 500) {
      const fixedNav = page.locator('#nav-pills-fixed-container:not(.nav-pills-fixed-container-shrink)')
      await expect(fixedNav).toBeInViewport()
      await expect.poll(() => fixedNav.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(inset + 1)
    }

    await expect(nextHeader).toContainText('Key Solution')
    await keySolution.evaluate((el, top) => {
      window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: 'instant' })
    }, inset + 30)
    await expect.poll(async () => {
      const previousBottom = await capgeminiHeader.evaluate(el => el.getBoundingClientRect().bottom)
      const nextTop = await nextHeader.evaluate(el => el.getBoundingClientRect().top)
      return Math.abs(nextTop - previousBottom)
    }).toBeLessThan(2)

    await scrollIntoEmployer(keySolution, nextHeader, 80)
    await expect(nextLogo).toBeInViewport({ ratio: 1 })
    await expect(capgeminiLogo).not.toBeInViewport()

    await scrollIntoEmployer(capgemini, capgeminiHeader, 500)
    await expect(capgeminiLogo).toBeInViewport({ ratio: 1 })
  })
}

test('glass header remains readable over a dark backdrop and responds to hover', async ({ page }) => {
  await page.goto('/experience')
  const header = page.locator('#experience .experience-employer-header').first()
  await expect(header).toBeVisible()
  const contrast = await header.evaluate((el) => {
    const color = getComputedStyle(el.querySelector('.timeline-item-title')!).color.match(/[\d.]+/g)!.map(Number)
    const background = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)!.map(Number)
    const luminance = (rgb: number[]) => rgb.map(value => value / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
      .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0)
    const darkestBackdrop = background.slice(0, 3).map(value => value * background[3])
    return (luminance(darkestBackdrop) + 0.05) / (luminance(color) + 0.05)
  })
  expect(contrast).toBeGreaterThanOrEqual(4.5)

  await header.hover()
  await expect.poll(() => header.evaluate(el => getComputedStyle(el).transform)).not.toBe('none')
  await expect(page.locator('#experience .sub-timeline-content').first()).toHaveCSS('backdrop-filter', 'none')
})
