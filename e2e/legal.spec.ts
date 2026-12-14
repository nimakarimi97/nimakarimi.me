import { expect, test } from '@playwright/test'

const CF_BEACON = /static\.cloudflareinsights\.com/
const WEB3FORMS = /api\.web3forms\.com/

test('removed analytics stays disabled even with previously granted consent', async ({ page }) => {
  const cfRequests = []
  await page.route(CF_BEACON, (route) => {
    cfRequests.push(route.request().url())
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
  })
  await page.addInitScript(() => {
    localStorage.setItem('app.consent.analytics', JSON.stringify({ value: 'granted' }))
  })

  await page.goto('/partners')
  await expect(page.locator('.hero-headline')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Analytics consent' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Privacy settings' })).toHaveCount(0)

  await page.locator('.partners-footer').getByRole('link', { name: 'Privacy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Privacy Policy', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Change my choice' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Privacy Policy', exact: true })).toBeVisible()
  expect(cfRequests).toHaveLength(0)
})

test('legal pages are reachable from the footer', async ({ page }) => {
  await page.goto('/partners')
  await page.locator('.partners-footer').getByRole('link', { name: 'Copyright', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Copyright', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'info@nimakarimi.me' })).toHaveAttribute('href', 'mailto:info@nimakarimi.me')
})

test('privacy notice includes EU rights and does not claim an age gate applies to all forms', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy Policy', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Garante per la protezione/ })).toBeVisible()
  await expect(page.getByText(/forms require you to confirm/)).toHaveCount(0)
  for (const row of await page.locator('.legal-table tbody tr').all())
    await expect(row.locator('td')).toHaveCount(3)
})

test('partners form submits without an age confirmation', async ({ page }) => {
  let submitted = false
  await page.route(WEB3FORMS, (route) => {
    submitted = true
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' })
  })

  await page.goto('/partners')
  await page.fill('#fullName', 'Test User')
  await page.selectOption('#category', { index: 1 })
  await page.fill('#city', 'Padova')
  await page.fill('#phone', '+390000000')
  await page.fill('#email', 'test@example.com')
  await page.fill('#message', 'Hello')

  await expect(page.getByTestId('age-confirm')).toHaveCount(0)
  await page.locator('.btn-submit').click()
  await expect(page.locator('.success-banner')).toBeVisible()
  expect(submitted).toBe(true)
})

test('partners form reports failures instead of faking success', async ({ page }) => {
  await page.route(WEB3FORMS, route => route.fulfill({ status: 500, contentType: 'application/json', body: '{"success":false}' }))

  await page.goto('/partners')
  await page.fill('#fullName', 'Test User')
  await page.selectOption('#category', { index: 1 })
  await page.fill('#city', 'Padova')
  await page.fill('#phone', '+390000000')
  await page.fill('#email', 'test@example.com')
  await page.fill('#message', 'Hello')
  await page.locator('.btn-submit').click()

  await expect(page.locator('.form-error-banner')).toBeVisible()
  await expect(page.locator('.success-banner')).toBeHidden()
})
