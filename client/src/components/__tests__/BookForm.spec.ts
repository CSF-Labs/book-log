import { describe, it, expect } from 'vitest';
import { mountWithVuetify } from '@/test/mountWithVuetify';
import BookForm from '../BookForm.vue';
import type { IBook } from '@/models/IBook';

const editBook: IBook = {
  id: 7,
  title: 'Dune',
  author: 'Frank Herbert',
  completed_at: '2026-03-20',
  rating: 5,
  page_count: 412,
  genre: 'Sci-Fi',
  created_at: '2026-01-01 00:00:00',
};

/**
 * Test helper to access the actual HTML input element within a Vuetify v-text-field.
 *
 * Vuetify wraps inputs in a div, so we need to drill down to find the real input.
 *
 * @param {ReturnType<typeof mountWithVuetify>} wrapper - Mounted component wrapper
 * @param {string} field - Field test id (e.g., "title" to find [data-testid="field-title"] input)
 * @returns {any} The actual HTML input element
 */
function input(wrapper: ReturnType<typeof mountWithVuetify>, field: string) {
  return wrapper.find(`[data-testid="field-${field}"] input`);
}

describe('BookForm — blank (add mode)', () => {
  it('renders all six fields', () => {
    const wrapper = mountWithVuetify(BookForm);
    expect(wrapper.findAll('[data-testid^="field-"]')).toHaveLength(6);
  });

  it('shows "Add book" submit button', () => {
    const wrapper = mountWithVuetify(BookForm);
    expect(wrapper.find('[data-testid="form-submit"]').text()).toContain('Add book');
  });

  it('does not show Cancel button in add mode', () => {
    const wrapper = mountWithVuetify(BookForm);
    expect(wrapper.find('[data-testid="form-cancel"]').exists()).toBe(false);
  });

  it('emits submit with correct payload', async () => {
    const wrapper = mountWithVuetify(BookForm);

    await input(wrapper, 'title').setValue('Neuromancer');
    await input(wrapper, 'author').setValue('William Gibson');
    await input(wrapper, 'date').setValue('2026-02-10');
    await input(wrapper, 'rating').setValue('4');
    await input(wrapper, 'pages').setValue('271');
    await input(wrapper, 'genre').setValue('Cyberpunk');

    await wrapper.find('[data-testid="book-form"]').trigger('submit');
    const emitted = wrapper.emitted('submit');
    expect(emitted).toBeTruthy();
    const payload = emitted![0]![0] as Record<string, unknown>;
    expect(payload.title).toBe('Neuromancer');
    expect(payload.author).toBe('William Gibson');
    expect(payload.completed_at).toBe('2026-02-10');
    expect(payload.rating).toBe(4);
    expect(payload.page_count).toBe(271);
    expect(payload.genre).toBe('Cyberpunk');
  });

  it('resets form fields to blank after submit', async () => {
    const wrapper = mountWithVuetify(BookForm);
    await input(wrapper, 'title').setValue('Some Book');
    await input(wrapper, 'author').setValue('Some Author');
    await wrapper.find('[data-testid="book-form"]').trigger('submit');
    expect((input(wrapper, 'title').element as HTMLInputElement).value).toBe('');
    expect((input(wrapper, 'author').element as HTMLInputElement).value).toBe('');
  });

  it('coerces empty optional fields to null', async () => {
    const wrapper = mountWithVuetify(BookForm);
    await input(wrapper, 'title').setValue('Title');
    await input(wrapper, 'author').setValue('Author');
    // leave date, rating, pages, genre empty
    await wrapper.find('[data-testid="book-form"]').trigger('submit');
    const payload = wrapper.emitted('submit')![0]![0] as Record<string, unknown>;
    expect(payload.completed_at).toBeNull();
    expect(payload.rating).toBeNull();
    expect(payload.page_count).toBeNull();
    expect(payload.genre).toBeNull();
  });
});

describe('BookForm — edit mode', () => {
  it('pre-fills fields from editing prop', () => {
    const wrapper = mountWithVuetify(BookForm, { props: { editing: editBook } });
    expect((input(wrapper, 'title').element as HTMLInputElement).value).toBe('Dune');
    expect((input(wrapper, 'author').element as HTMLInputElement).value).toBe('Frank Herbert');
    expect((input(wrapper, 'rating').element as HTMLInputElement).value).toBe('5');
    expect((input(wrapper, 'pages').element as HTMLInputElement).value).toBe('412');
    expect((input(wrapper, 'genre').element as HTMLInputElement).value).toBe('Sci-Fi');
  });

  it('shows "Save changes" submit button', () => {
    const wrapper = mountWithVuetify(BookForm, { props: { editing: editBook } });
    expect(wrapper.find('[data-testid="form-submit"]').text()).toContain('Save changes');
  });

  it('shows Cancel button in edit mode', () => {
    const wrapper = mountWithVuetify(BookForm, { props: { editing: editBook } });
    expect(wrapper.find('[data-testid="form-cancel"]').exists()).toBe(true);
  });

  it('emits cancel when Cancel clicked', async () => {
    const wrapper = mountWithVuetify(BookForm, { props: { editing: editBook } });
    await wrapper.find('[data-testid="form-cancel"]').trigger('click');
    expect(wrapper.emitted('cancel')).toBeTruthy();
  });

  it('emits updated values on submit', async () => {
    const wrapper = mountWithVuetify(BookForm, { props: { editing: editBook } });
    await input(wrapper, 'title').setValue('Dune Messiah');
    await wrapper.find('[data-testid="book-form"]').trigger('submit');
    const payload = wrapper.emitted('submit')![0]![0] as Record<string, unknown>;
    expect(payload.title).toBe('Dune Messiah');
    expect(payload.author).toBe('Frank Herbert'); // unchanged
  });
});
