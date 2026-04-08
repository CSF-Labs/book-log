import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Book {
  id: number
  title: string
  author: string
  completed_at: string | null
  rating: number | null
  page_count: number | null
  genre: string | null
  created_at: string
}

export type BookInput = Omit<Book, 'id' | 'created_at'>

export const useBooksStore = defineStore('books', () => {
  const books = ref<Book[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchBooks() {
    loading.value = true
    error.value = null
    try {
      const res = await fetch('/api/books')
      books.value = await res.json()
    } catch (e) {
      error.value = 'Failed to load books'
    } finally {
      loading.value = false
    }
  }

  async function addBook(input: BookInput) {
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    })
    if (!res.ok) throw new Error('Failed to add book')
    const book: Book = await res.json()
    books.value.unshift(book)
    books.value.sort(sortFn)
    return book
  }

  async function updateBook(id: number, updates: Partial<BookInput>) {
    const res = await fetch(`/api/books/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!res.ok) throw new Error('Failed to update book')
    const updated: Book = await res.json()
    const idx = books.value.findIndex(b => b.id === id)
    if (idx !== -1) books.value[idx] = updated
    books.value.sort(sortFn)
    return updated
  }

  async function deleteBook(id: number) {
    const res = await fetch(`/api/books/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete book')
    books.value = books.value.filter(b => b.id !== id)
  }

  return { books, loading, error, fetchBooks, addBook, updateBook, deleteBook }
})

function sortFn(a: Book, b: Book): number {
  if (!a.completed_at && b.completed_at) return 1
  if (a.completed_at && !b.completed_at) return -1
  if (!a.completed_at && !b.completed_at) return b.created_at.localeCompare(a.created_at)
  return b.completed_at!.localeCompare(a.completed_at!)
}
