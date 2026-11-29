import { expect, test } from '@playwright/test'

test('course guide exposes workarounds and copies manual controls', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/video-hotkeys-help')
  await expect(page.getByRole('heading', { name: 'Video controls in course windows' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Guide sections' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /normal browser tab/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /cannot work/ })).toBeVisible()
  await page.getByRole('button', { name: 'Copy code: Set playback speed to 1.5x' }).click()
  await expect(page.getByRole('status')).toContainText('Copied:')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('video.playbackRate = 1.5')
  await page.getByRole('button', { name: 'Copy code: Seek forward 10 seconds' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('video.currentTime + 10')
  await page.setViewportSize({ width: 375, height: 812 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('copy failure offers manual copying', async ({ page }) => {
  await page.goto('/video-hotkeys-help')
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: () => Promise.reject(new Error('Clipboard unavailable')),
    })
  })
  await page.getByRole('button', { name: 'Copy code: Set playback speed to 1.5x' }).click()
  await expect(page.getByRole('status')).toContainText('Copy failed')
})
