import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BookCard from '../BookCard.vue'
import type { Book } from '@/stores/books'

const baseBook: Book = {
  id: 1,
  title: 'Dune',
  author: 'Frank Herbert',
  completed_at: '2026-03-20',
  rating: 5,
  page_count: 412,
  genre: 'Sci-Fi',
  created_at: '2026-01-01 00:00:00'
}

describe('BookCard', () => {
  it('renders title and author', () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    expect(wrapper.text()).toContain('Dune')
    expect(wrapper.text()).toContain('Frank Herbert')
  })

  it('renders genre tag and page count', () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    expect(wrapper.find('.tag').text()).toBe('Sci-Fi')
    expect(wrapper.find('.pages').text()).toBe('412 pp')
  })

  it('renders 5 filled stars for rating 5', () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    expect(wrapper.find('.book-rating').text()).toBe('★★★★★')
  })

  it('renders 3 filled + 2 empty stars for rating 3', () => {
    const wrapper = mount(BookCard, { props: { book: { ...baseBook, rating: 3 } } })
    expect(wrapper.find('.book-rating').text()).toBe('★★★☆☆')
  })

  it('renders — for null rating', () => {
    const wrapper = mount(BookCard, { props: { book: { ...baseBook, rating: null } } })
    expect(wrapper.find('.book-rating').text()).toBe('—')
  })

  it('renders — for null completion date', () => {
    const wrapper = mount(BookCard, { props: { book: { ...baseBook, completed_at: null } } })
    expect(wrapper.find('.book-date').text()).toBe('—')
  })

  it('formats completion date as readable string', () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    // Should not be raw "2026-03-20" — should be localized
    expect(wrapper.find('.book-date').text()).not.toBe('2026-03-20')
    expect(wrapper.find('.book-date').text()).toContain('2026')
  })

  it('hides genre tag when genre is null', () => {
    const wrapper = mount(BookCard, { props: { book: { ...baseBook, genre: null } } })
    expect(wrapper.find('.tag').exists()).toBe(false)
  })

  it('hides page count when null', () => {
    const wrapper = mount(BookCard, { props: { book: { ...baseBook, page_count: null } } })
    expect(wrapper.find('.pages').exists()).toBe(false)
  })

  it('emits edit event with book when edit button clicked', async () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    const buttons = wrapper.findAll('.btn-icon')
    await buttons[0].trigger('click')
    expect(wrapper.emitted('edit')).toBeTruthy()
    expect(wrapper.emitted('edit')![0]).toEqual([baseBook])
  })

  it('emits delete event with id when delete button clicked', async () => {
    const wrapper = mount(BookCard, { props: { book: baseBook } })
    const buttons = wrapper.findAll('.btn-icon')
    await buttons[1].trigger('click')
    expect(wrapper.emitted('delete')).toBeTruthy()
    expect(wrapper.emitted('delete')![0]).toEqual([1])
  })
})
