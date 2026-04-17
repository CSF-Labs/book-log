import { test, expect, request, type Page } from '@playwright/test';

const BASE = 'http://127.0.0.1:4210';

// ---------------------------------------------------------------------------
// Reset DB before every test so tests are fully independent
// ---------------------------------------------------------------------------
test.beforeEach(async () => {
  const ctx = await request.newContext();
  await ctx.delete(`${BASE}/api/test-reset`);
  await ctx.dispose();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
// Vuetify v-text-field renders a wrapper div with the data-testid; the actual
// <input> lives inside it. Drill down with `.locator('input')` to interact.
async function addBook(
  page: Page,
  {
    title,
    author,
    date = '',
    rating = '',
    pages = '',
    genre = '',
  }: {
    title: string;
    author: string;
    date?: string;
    rating?: string;
    pages?: string;
    genre?: string;
  },
) {
  await page.getByTestId('add-book-btn').click();
  await page.getByTestId('field-title').locator('input').fill(title);
  await page.getByTestId('field-author').locator('input').fill(author);
  if (date) await page.getByTestId('field-date').locator('input').fill(date);
  if (rating) await page.getByTestId('field-rating').locator('input').fill(rating);
  if (pages) await page.getByTestId('field-pages').locator('input').fill(pages);
  if (genre) await page.getByTestId('field-genre').locator('input').fill(genre);
  await page.getByTestId('form-submit').click();
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------
test('shows empty state message on first load', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('No books yet')).toBeVisible();
});

test('page title is Book Log', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.v-app-bar-title')).toContainText('Book Log');
});

// ---------------------------------------------------------------------------
// Adding books
// ---------------------------------------------------------------------------
test('can add a book with all fields', async ({ page }) => {
  await page.goto('/');
  await addBook(page, {
    title: 'Dune',
    author: 'Frank Herbert',
    date: '2026-03-20',
    rating: '5',
    pages: '412',
    genre: 'Sci-Fi',
  });

  await expect(page.getByText('Dune')).toBeVisible();
  await expect(page.getByText('Frank Herbert')).toBeVisible();
  await expect(page.getByText('Sci-Fi')).toBeVisible();
  await expect(page.getByText('412 pp')).toBeVisible();

  // Switch to grid view to check rating (uses v-rating component)
  await page.getByTestId('view-grid-btn').click();
  await expect(page.getByTestId('book-rating').locator('.mdi-star')).toHaveCount(5);
});

test('can add a book with only required fields', async ({ page }) => {
  await page.goto('/');
  await addBook(page, { title: 'Untitled Draft', author: 'Anonymous' });
  await expect(page.getByText('Untitled Draft')).toBeVisible();
  await expect(page.getByText('Anonymous')).toBeVisible();
});

test('form closes and book appears in list after adding', async ({ page }) => {
  await page.goto('/');
  await addBook(page, { title: 'New Entry', author: 'Test Author' });
  await expect(page.getByTestId('add-form-section')).toBeHidden();
  // Check book appears in list view (default)
  await expect(page.getByText('New Entry')).toBeVisible();
  await expect(page.getByText('Test Author')).toBeVisible();
});

// ---------------------------------------------------------------------------
// Editing books
// ---------------------------------------------------------------------------
test('can edit a book', async ({ page }) => {
  await page.goto('/');
  await addBook(page, { title: 'Original Title', author: 'Writer', rating: '3' });

  await page.getByTestId('book-edit').first().click();
  await expect(page.locator('[data-testid="add-form-section"]')).toBeVisible();
  await expect(page.getByText('Edit book')).toBeVisible();

  const titleInput = page.getByTestId('field-title').locator('input');
  await titleInput.clear();
  await titleInput.fill('Updated Title');

  const ratingInput = page.getByTestId('field-rating').locator('input');
  await ratingInput.clear();
  await ratingInput.fill('5');

  await page.getByTestId('form-submit').click();

  await expect(page.getByText('Updated Title')).toBeVisible();

  // Switch to grid view to check rating
  await page.getByTestId('view-grid-btn').click();
  await expect(page.getByTestId('book-rating').locator('.mdi-star')).toHaveCount(5);
  await expect(page.getByText('Original Title')).toBeHidden();
});

test('cancel edit restores the original book unchanged', async ({ page }) => {
  await page.goto('/');
  await addBook(page, { title: 'Keep Me', author: 'Stable' });

  await page.getByTestId('book-edit').first().click();
  await expect(page.locator('[data-testid="add-form-section"]')).toBeVisible();
  await page.getByTestId('field-title').locator('input').fill('About to Discard');
  await page.getByTestId('form-cancel').click();

  await expect(page.getByText('Keep Me')).toBeVisible();
  await expect(page.getByText('About to Discard')).toBeHidden();
});

// ---------------------------------------------------------------------------
// Deleting books
// ---------------------------------------------------------------------------
test('can delete a book', async ({ page }) => {
  await page.goto('/');
  await addBook(page, { title: 'Delete Me', author: 'Nobody' });
  await expect(page.getByText('Delete Me')).toBeVisible();

  page.on('dialog', (dialog) => dialog.accept());
  await page.getByTestId('book-delete').first().click();

  await expect(page.getByText('Delete Me')).toBeHidden();
  await expect(page.getByText('No books yet')).toBeVisible();
});

// ---------------------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------------------
test('books are sorted newest completion date first', async ({ page }) => {
  await page.goto('/');

  await addBook(page, { title: 'Old Book', author: 'A', date: '2024-01-01' });
  await addBook(page, { title: 'New Book', author: 'B', date: '2026-06-01' });
  await addBook(page, { title: 'No Date', author: 'C' });

  const cards = page.getByTestId('book-title');
  await expect(cards.nth(0)).toHaveText('New Book');
  await expect(cards.nth(1)).toHaveText('Old Book');
  await expect(cards.nth(2)).toHaveText('No Date');
});
