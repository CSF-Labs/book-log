import { describe, it, expect } from 'vitest';
import { mountWithVuetify } from '@/test/mountWithVuetify';
import BookCard from '../BookCard.vue';
import type { IBook } from '@/models/IBook';

const baseBook: IBook = {
  id: 1,
  title: 'Dune',
  author: 'Frank Herbert',
  completed_at: '2026-03-20',
  rating: 5,
  page_count: 412,
  genre: 'Sci-Fi',
  created_at: '2026-01-01 00:00:00',
};

describe('BookCard', () => {
  it('renders title and author', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    expect(wrapper.text()).toContain('Dune');
    expect(wrapper.text()).toContain('Frank Herbert');
  });

  it('renders genre tag and page count', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    expect(wrapper.find('[data-testid="book-genre"]').text()).toBe('Sci-Fi');
    expect(wrapper.find('[data-testid="book-pages"]').text()).toBe('412 pp');
  });

  it('renders v-rating with model-value 5 for rating 5', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    const rating = wrapper.getComponent({ name: 'VRating' });
    expect(rating.props('modelValue')).toBe(5);
  });

  it('renders v-rating with model-value 3 for rating 3', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: { ...baseBook, rating: 3 } } });
    const rating = wrapper.getComponent({ name: 'VRating' });
    expect(rating.props('modelValue')).toBe(3);
  });

  it('renders Unrated and no v-rating for null rating', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: { ...baseBook, rating: null } } });
    expect(wrapper.findComponent({ name: 'VRating' }).exists()).toBe(false);
    const ratingElement = wrapper
      .findAll('[data-testid="book-rating"]')
      .find((el) => el.text().includes('Unrated'));
    expect(ratingElement).toBeDefined();
  });

  it('renders — for null completion date', () => {
    const wrapper = mountWithVuetify(BookCard, {
      props: { book: { ...baseBook, completed_at: null } },
    });
    expect(wrapper.find('[data-testid="book-date"]').text()).toBe('—');
  });

  it('formats completion date as readable string', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    // Should not be raw "2026-03-20" — should be localized
    expect(wrapper.find('[data-testid="book-date"]').text()).not.toBe('2026-03-20');
    expect(wrapper.find('[data-testid="book-date"]').text()).toContain('2026');
  });

  it('hides genre tag when genre is null', () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: { ...baseBook, genre: null } } });
    expect(wrapper.find('[data-testid="book-genre"]').exists()).toBe(false);
  });

  it('hides page count when null', () => {
    const wrapper = mountWithVuetify(BookCard, {
      props: { book: { ...baseBook, page_count: null } },
    });
    expect(wrapper.find('[data-testid="book-pages"]').exists()).toBe(false);
  });

  it('emits edit event with book when edit button clicked', async () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    await wrapper.find('[data-testid="book-edit"]').trigger('click');
    expect(wrapper.emitted('edit')).toBeTruthy();
    expect(wrapper.emitted('edit')![0]).toEqual([baseBook]);
  });

  it('emits delete event with id when delete button clicked', async () => {
    const wrapper = mountWithVuetify(BookCard, { props: { book: baseBook } });
    await wrapper.find('[data-testid="book-delete"]').trigger('click');
    expect(wrapper.emitted('delete')).toBeTruthy();
    expect(wrapper.emitted('delete')![0]).toEqual([1]);
  });
});
