import { expect, test } from '@playwright/test'

// Motion is switched off so the tests read the plain page, which is also what
// visitors with the reduced-motion setting get.
test.use({
  reducedMotion: 'reduce',
  // The contact form limits submissions per visitor address; a fresh address per run keeps
  // repeated runs against a long-lived dev server from tripping that limit.
  extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${Math.floor(Math.random() * 250) + 1}` },
})

/** The dev server compiles a page the first time it is opened, which can take longer than the default wait. */
const FIRST_VISIT = { timeout: 30_000 }

test.describe('Public site', () => {
  test('the root address leads to the English home page', async ({ page }) => {
    await page.goto('http://localhost:3000/')

    await expect(page).toHaveURL(/\/en$/)
    await expect(page).toHaveTitle(/Mercury International Co\./)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('partner logos are shown as pictures that lead nowhere', async ({ page }) => {
    await page.goto('http://localhost:3000/en')
    const partners = page.locator('#partners')

    await expect(partners.locator('[data-partner-card] img').first()).toBeVisible()
    await expect(partners.getByText('Buona · Italy')).toBeVisible()
    await expect(partners.getByRole('link')).toHaveCount(0)
  })

  test('the About and Mission pages open from the main navigation', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('http://localhost:3000/en')
    const navigation = page.getByRole('navigation', { name: 'Main' })

    await navigation.getByRole('link', { name: 'About' }).click()
    await expect(page).toHaveURL(/\/en\/about$/, FIRST_VISIT)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await navigation.getByRole('link', { name: 'Mission & Vision' }).click()
    await expect(page).toHaveURL(/\/en\/mission-vision$/, FIRST_VISIT)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('the footer gives the phone as a dialable link, the email as a mail link, and the hours', async ({
    page,
  }) => {
    await page.goto('http://localhost:3000/en')
    const footer = page.getByRole('contentinfo')

    await expect(footer.getByRole('link', { name: '+965 5666 6812' })).toHaveAttribute('href', 'tel:+96556666812')
    await expect(footer.getByRole('link', { name: 'info@mercury-pharma.com' })).toHaveAttribute(
      'href',
      'mailto:info@mercury-pharma.com',
    )
    await expect(footer).toContainText('Sunday to Thursday, 8:30 am to 4:00 pm')
  })

  test('with motion off, every core value is on the page without waiting for a scroll', async ({ page }) => {
    await page.goto('http://localhost:3000/en/mission-vision')

    const values = page.locator('#mv-values')
    await expect(values.getByRole('heading', { level: 2 })).toHaveText('Core values')
    await expect(values.getByRole('heading', { level: 3 })).toHaveText([
      'Uncompromising Compliance',
      'Precision & Reliability',
      'Trusted Partnership',
      'Patient-First Impact',
    ])
    const cards = values.getByRole('article')
    await expect(cards).toHaveCount(4)
    for (const card of await cards.all()) {
      await expect(card).toHaveCSS('opacity', '1')
    }
  })

  test('an incomplete inquiry is refused and keeps what was typed', async ({ page }) => {
    await page.goto('http://localhost:3000/en#contact')

    await page.getByLabel('Full name').fill('Amira Haddad')
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByRole('button', { name: 'Send inquiry' }).click()

    // Scoped to the form: Next.js keeps its own hidden alert region on every page.
    await expect(page.locator('form').getByRole('alert')).toHaveText('Please check the highlighted fields.')
    await expect(page.getByLabel('Full name')).toHaveValue('Amira Haddad')
    await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  test('a complete inquiry is accepted and confirmed', async ({ page }) => {
    await page.goto('http://localhost:3000/en#contact')

    await page.getByLabel('Full name').fill('E2E Test Visitor')
    await page.getByLabel('Email').fill('e2e-visitor@example.com')
    await page.getByLabel('Message').fill('Automated test inquiry. Safe to delete.')
    await page.getByRole('button', { name: 'Send inquiry' }).click()

    await expect(page.getByRole('status')).toContainText('Your inquiry has been received')
    await expect(page.getByRole('button', { name: 'Send another inquiry' })).toBeVisible()
  })

  test('on a phone the menu opens, leads to About and closes itself', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('http://localhost:3000/en')

    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.locator('#site-menu').getByRole('link', { name: 'About' }).click()

    await expect(page).toHaveURL(/\/en\/about$/, FIRST_VISIT)
    await expect(page.locator('#site-menu')).toHaveCount(0)
  })

  test('a phone menu left open closes when the window widens, and stays closed when it narrows again', async ({
    page,
  }) => {
    // Two frames on, the page has reacted to its new size.
    const pageHasSettled = () =>
      page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('http://localhost:3000/en')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.locator('#site-menu')).toBeVisible()

    await page.setViewportSize({ width: 1440, height: 900 })
    await pageHasSettled()
    await expect(page.locator('#site-menu')).toHaveCount(0)

    await page.setViewportSize({ width: 390, height: 844 })
    await pageHasSettled()
    await expect(page.locator('#site-menu')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
  })

  for (const locale of ['xx', 'ar']) {
    // 'ar' is defined but not enabled yet, so it must not be reachable either.
    test(`/${locale} is not found`, async ({ page }) => {
      const response = await page.goto(`http://localhost:3000/${locale}`)

      expect(response?.status()).toBe(404)
    })
  }
})
