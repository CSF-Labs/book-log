import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BookForm from '../BookForm.vue'
import type { Book } from '@/stores/books'

const editBook: Book = {
  id: 7,
  title: 'Dune',
  author: 'Frank Herbert',
  completed_at: '2026-03-20',
  rating: 5,
  page_count: 412,
  genre: 'Sci-Fi',
  created_at: '2026-01-01 00:00:00'
}

describe('BookForm — blank (add mode)', () => {
  it('renders all six fields', () => {
    const wrapper = mount(BookForm)
    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(6) // title, author, date, rating, pages, genre
  })

  it('shows "Add book" submit button', () => {
    const wrapper = mount(BookForm)
    expect(wrapper.find('[type=submit]').text()).toBe('Add book')
  })

  it('does not show Cancel button in add mode', () => {
    const wrapper = mount(BookForm)
    const buttons = wrapper.findAll('button')
    expect(buttons.every(b => b.text() !== 'Cancel')).toBe(true)
  })

  it('emits submit with correct payload', async () => {
    const wrapper = mount(BookForm)
    const inputs = wrapper.findAll('input')

    await inputs[0].setValue('Neuromancer')  // title
    await inputs[1].setValue('William Gibson') // author
    await inputs[2].setValue('2026-02-10')   // date
    await inputs[3].setValue('4')             // rating
    await inputs[4].setValue('271')           // pages
    await inputs[5].setValue('Cyberpunk')     // genre

    await wrapper.find('form').trigger('submit')
    const emitted = wrapper.emitted('submit')
    expect(emitted).toBeTruthy()
    const payload = emitted![0][0] as any
    expect(payload.title).toBe('Neuromancer')
    expect(payload.author).toBe('William Gibson')
    expect(payload.completed_at).toBe('2026-02-10')
    expect(payload.rating).toBe(4)
    expect(payload.page_count).toBe(271)
    expect(payload.genre).toBe('Cyberpunk')
  })

  it('resets form fields to blank after submit', async () => {
    const wrapper = mount(BookForm)
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('Some Book')
    await inputs[1].setValue('Some Author')
    await wrapper.find('form').trigger('submit')
    expect((inputs[0].element as HTMLInputElement).value).toBe('')
    expect((inputs[1].element as HTMLInputElement).value).toBe('')
  })

  it('coerces empty optional fields to null', async () => {
    const wrapper = mount(BookForm)
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('Title')
    await inputs[1].setValue('Author')
    // leave date, rating, pages, genre empty
    await wrapper.find('form').trigger('submit')
    const payload = wrapper.emitted('submit')![0][0] as any
    expect(payload.completed_at).toBeNull()
    expect(payload.rating).toBeNull()
    expect(payload.page_count).toBeNull()
    expect(payload.genre).toBeNull()
  })
})

describe('BookForm — edit mode', () => {
  it('pre-fills fields from editing prop', () => {
    const wrapper = mount(BookForm, { props: { editing: editBook } })
    const inputs = wrapper.findAll('input')
    expect((inputs[0].element as HTMLInputElement).value).toBe('Dune')
    expect((inputs[1].element as HTMLInputElement).value).toBe('Frank Herbert')
    expect((inputs[3].element as HTMLInputElement).value).toBe('5')
    expect((inputs[4].element as HTMLInputElement).value).toBe('412')
    expect((inputs[5].element as HTMLInputElement).value).toBe('Sci-Fi')
  })

  it('shows "Save changes" submit button', () => {
    const wrapper = mount(BookForm, { props: { editing: editBook } })
    expect(wrapper.find('[type=submit]').text()).toBe('Save changes')
  })

  it('shows Cancel button in edit mode', () => {
    const wrapper = mount(BookForm, { props: { editing: editBook } })
    const cancelBtn = wrapper.findAll('button').find(b => b.text() === 'Cancel')
    expect(cancelBtn).toBeDefined()
  })

  it('emits cancel when Cancel clicked', async () => {
    const wrapper = mount(BookForm, { props: { editing: editBook } })
    const cancelBtn = wrapper.findAll('button').find(b => b.text() === 'Cancel')!
    await cancelBtn.trigger('click')
    expect(wrapper.emitted('cancel')).toBeTruthy()
  })

  it('emits updated values on submit', async () => {
    const wrapper = mount(BookForm, { props: { editing: editBook } })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('Dune Messiah')
    await wrapper.find('form').trigger('submit')
    const payload = wrapper.emitted('submit')![0][0] as any
    expect(payload.title).toBe('Dune Messiah')
    expect(payload.author).toBe('Frank Herbert') // unchanged
  })
})
