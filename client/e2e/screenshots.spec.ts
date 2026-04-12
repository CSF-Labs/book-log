import { test } from '@playwright/test'

test('screenshot list view with improvements', async ({ page }) => {
  await page.goto('/')

  // Add test books
  await page.getByTestId('add-book-btn').click()
  await page.getByTestId('field-title').locator('input').fill('The Hobbit')
  await page.getByTestId('field-author').locator('input').fill('J.R.R. Tolkien')
  await page.getByTestId('field-date').locator('input').fill('2026-04-10')
  await page.getByTestId('field-rating').locator('input').fill('5')
  await page.getByTestId('field-pages').locator('input').fill('310')
  await page.getByTestId('field-genre').locator('input').fill('Fantasy')
  await page.getByTestId('form-submit').click()

  await page.waitForTimeout(300)

  await page.getByTestId('add-book-btn').click()
  await page.getByTestId('field-title').locator('input').fill('Dune')
  await page.getByTestId('field-author').locator('input').fill('Frank Herbert')
  await page.getByTestId('field-date').locator('input').fill('2026-03-15')
  await page.getByTestId('field-rating').locator('input').fill('4')
  await page.getByTestId('field-pages').locator('input').fill('412')
  await page.getByTestId('field-genre').locator('input').fill('Sci-Fi')
  await page.getByTestId('form-submit').click()

  await page.waitForTimeout(300)

  // Take screenshot
  await page.screenshot({ path: '/tmp/list-view-improved.png', fullPage: true })
})

test('screenshot grid view', async ({ page }) => {
  await page.goto('/')

  // Add test books
  await page.getByTestId('add-book-btn').click()
  await page.getByTestId('field-title').locator('input').fill('The Hobbit')
  await page.getByTestId('field-author').locator('input').fill('J.R.R. Tolkien')
  await page.getByTestId('field-date').locator('input').fill('2026-04-10')
  await page.getByTestId('field-rating').locator('input').fill('5')
  await page.getByTestId('field-pages').locator('input').fill('310')
  await page.getByTestId('field-genre').locator('input').fill('Fantasy')
  await page.getByTestId('form-submit').click()

  await page.waitForTimeout(300)

  await page.getByTestId('add-book-btn').click()
  await page.getByTestId('field-title').locator('input').fill('Dune')
  await page.getByTestId('field-author').locator('input').fill('Frank Herbert')
  await page.getByTestId('field-date').locator('input').fill('2026-03-15')
  await page.getByTestId('field-rating').locator('input').fill('4')
  await page.getByTestId('field-pages').locator('input').fill('412')
  await page.getByTestId('field-genre').locator('input').fill('Sci-Fi')
  await page.getByTestId('form-submit').click()

  await page.waitForTimeout(300)

  // Switch to grid view
  await page.getByTestId('view-grid-btn').click()
  await page.waitForTimeout(300)

  // Take screenshot
  await page.screenshot({ path: '/tmp/grid-view.png', fullPage: true })
})
