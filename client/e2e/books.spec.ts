import { test, expect, request } from '@playwright/test'

const BASE = 'http://127.0.0.1:4210'

// ---------------------------------------------------------------------------
// Reset DB before every test so tests are fully independent
// ---------------------------------------------------------------------------
test.beforeEach(async () => {
  const ctx = await request.newContext()
  await ctx.delete(`${BASE}/api/test-reset`)
  await ctx.dispose()
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function addBook(
  page: any,
  {
    title,
    author,
    date = '',
    rating = '',
    pages = '',
    genre = '',
  }: { title: string; author: string; date?: string; rating?: string; pages?: string; genre?: string }
) {
  await page.getByRole('button', { name: '+ Add book' }).click()
  await page.getByPlaceholder('Book title').fill(title)
  await page.getByPlaceholder('Author name').fill(author)
  if (date) await page.locator('input[type=date]').fill(date)
  if (rating) await page.getByRole('spinbutton', { name: 'Rating (1–5)' }).fill(rating)
  if (pages) await page.getByRole('spinbutton', { name: 'Pages' }).fill(pages)
  if (genre) await page.getByPlaceholder('e.g. Fiction').fill(genre)
  await page.getByRole('button', { name: 'Add book' }).click()
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------
test('shows empty state message on first load', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('No books yet. Add your first one!')).toBeVisible()
})

test('page title is Book Log', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Book Log')
})

// ---------------------------------------------------------------------------
// Adding books
// ---------------------------------------------------------------------------
test('can add a book with all fields', async ({ page }) => {
  await page.goto('/')
  await addBook(page, {
    title: 'Dune',
    author: 'Frank Herbert',
    date: '2026-03-20',
    rating: '5',
    pages: '412',
    genre: 'Sci-Fi',
  })

  await expect(page.getByText('Dune')).toBeVisible()
  await expect(page.getByText('Frank Herbert')).toBeVisible()
  await expect(page.getByText('Sci-Fi')).toBeVisible()
  await expect(page.getByText('412 pp')).toBeVisible()
  await expect(page.locator('.book-rating')).toContainText('★★★★★')
})

test('can add a book with only required fields', async ({ page }) => {
  await page.goto('/')
  await addBook(page, { title: 'Untitled Draft', author: 'Anonymous' })
  await expect(page.getByText('Untitled Draft')).toBeVisible()
  await expect(page.getByText('Anonymous')).toBeVisible()
})

test('form closes and book appears in list after adding', async ({ page }) => {
  await page.goto('/')
  await addBook(page, { title: 'New Entry', author: 'Test Author' })
  await expect(page.getByPlaceholder('Book title')).not.toBeVisible()
  await expect(page.locator('.book-card')).toHaveCount(1)
})

// ---------------------------------------------------------------------------
// Editing books
// ---------------------------------------------------------------------------
test('can edit a book', async ({ page }) => {
  await page.goto('/')
  await addBook(page, { title: 'Original Title', author: 'Writer', rating: '3' })

  await page.locator('.btn-icon').first().click()
  await expect(page.getByText('Edit book')).toBeVisible()

  const titleInput = page.getByPlaceholder('Book title')
  await titleInput.clear()
  await titleInput.fill('Updated Title')

  const ratingInput = page.getByRole('spinbutton', { name: 'Rating (1–5)' })
  await ratingInput.clear()
  await ratingInput.fill('5')

  await page.getByRole('button', { name: 'Save changes' }).click()

  await expect(page.getByText('Updated Title')).toBeVisible()
  await expect(page.locator('.book-rating')).toContainText('★★★★★')
  await expect(page.getByText('Original Title')).not.toBeVisible()
})

test('cancel edit restores the original book unchanged', async ({ page }) => {
  await page.goto('/')
  await addBook(page, { title: 'Keep Me', author: 'Stable' })

  await page.locator('.btn-icon').first().click()
  await page.getByPlaceholder('Book title').fill('About to Discard')
  await page.getByRole('button', { name: 'Cancel' }).click()

  await expect(page.getByText('Keep Me')).toBeVisible()
  await expect(page.getByText('About to Discard')).not.toBeVisible()
})

// ---------------------------------------------------------------------------
// Deleting books
// ---------------------------------------------------------------------------
test('can delete a book', async ({ page }) => {
  await page.goto('/')
  await addBook(page, { title: 'Delete Me', author: 'Nobody' })
  await expect(page.locator('.book-card')).toHaveCount(1)

  page.on('dialog', dialog => dialog.accept())
  await page.locator('.btn-icon').nth(1).click()

  await expect(page.locator('.book-card')).toHaveCount(0)
  await expect(page.getByText('No books yet')).toBeVisible()
})

// ---------------------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------------------
test('books are sorted newest completion date first', async ({ page }) => {
  await page.goto('/')

  await addBook(page, { title: 'Old Book', author: 'A', date: '2024-01-01' })
  await addBook(page, { title: 'New Book', author: 'B', date: '2026-06-01' })
  await addBook(page, { title: 'No Date', author: 'C' })

  const cards = page.locator('.book-title')
  await expect(cards.nth(0)).toHaveText('New Book')
  await expect(cards.nth(1)).toHaveText('Old Book')
  await expect(cards.nth(2)).toHaveText('No Date')
})
