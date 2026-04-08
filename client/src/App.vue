<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useBooksStore } from '@/stores/books'
import type { Book, BookInput } from '@/stores/books'
import BookForm from '@/components/BookForm.vue'
import BookCard from '@/components/BookCard.vue'

const store = useBooksStore()
const editingBook = ref<Book | null>(null)
const showForm = ref(false)
const actionError = ref<string | null>(null)

onMounted(() => store.fetchBooks())

async function handleAdd(data: BookInput) {
  actionError.value = null
  try {
    await store.addBook(data)
    showForm.value = false
  } catch {
    actionError.value = 'Failed to add book'
  }
}

async function handleEdit(data: BookInput) {
  if (!editingBook.value) return
  actionError.value = null
  try {
    await store.updateBook(editingBook.value.id, data)
    editingBook.value = null
  } catch {
    actionError.value = 'Failed to update book'
  }
}

async function handleDelete(id: number) {
  if (!confirm('Delete this book?')) return
  actionError.value = null
  try {
    await store.deleteBook(id)
  } catch {
    actionError.value = 'Failed to delete book'
  }
}

function startEdit(book: Book) {
  editingBook.value = book
  showForm.value = false
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>📚 Book Log</h1>
      <button v-if="!showForm && !editingBook" class="btn-primary" @click="showForm = true">
        + Add book
      </button>
    </header>

    <main class="app-main">
      <div v-if="actionError" class="error-banner">{{ actionError }}</div>

      <section v-if="showForm" class="form-section">
        <h2>Add a book</h2>
        <BookForm @submit="handleAdd" @cancel="showForm = false" />
        <button class="btn-ghost mt-sm" @click="showForm = false">Cancel</button>
      </section>

      <section v-if="editingBook" class="form-section">
        <h2>Edit book</h2>
        <BookForm :editing="editingBook" @submit="handleEdit" @cancel="editingBook = null" />
      </section>

      <section class="list-section">
        <div v-if="store.loading" class="status">Loading…</div>
        <div v-else-if="store.error" class="error-banner">{{ store.error }}</div>
        <div v-else-if="store.books.length === 0" class="status">
          No books yet. Add your first one!
        </div>
        <div v-else class="book-list">
          <BookCard
            v-for="book in store.books"
            :key="book.id"
            :book="book"
            @edit="startEdit"
            @delete="handleDelete"
          />
        </div>
      </section>
    </main>
  </div>
</template>
