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
  <v-app>
    <v-app-bar color="primary" density="compact">
      <v-app-bar-title>
        <v-icon icon="mdi-book-open-page-variant" class="mr-2" />
        Book Log
      </v-app-bar-title>
      <v-spacer />
      <v-btn
        v-if="!showForm && !editingBook"
        prepend-icon="mdi-plus"
        variant="tonal"
        data-testid="add-book-btn"
        @click="showForm = true"
      >
        Add book
      </v-btn>
    </v-app-bar>

    <v-main>
      <v-container max-width="860">
        <v-alert
          v-if="actionError"
          type="error"
          variant="tonal"
          closable
          class="mb-4"
          data-testid="action-error"
          @click:close="actionError = null"
        >
          {{ actionError }}
        </v-alert>

        <v-card v-if="showForm" class="mb-4" data-testid="add-form-section">
          <v-card-title>Add a book</v-card-title>
          <v-card-text>
            <BookForm @submit="handleAdd" @cancel="showForm = false" />
          </v-card-text>
          <v-card-actions>
            <v-btn variant="text" @click="showForm = false">Cancel</v-btn>
          </v-card-actions>
        </v-card>

        <v-card v-if="editingBook" class="mb-4" data-testid="edit-form-section">
          <v-card-title>Edit book</v-card-title>
          <v-card-text>
            <BookForm
              :editing="editingBook"
              @submit="handleEdit"
              @cancel="editingBook = null"
            />
          </v-card-text>
        </v-card>

        <div v-if="store.loading" class="d-flex justify-center py-8" data-testid="loading">
          <v-progress-circular indeterminate color="primary" />
        </div>
        <v-alert
          v-else-if="store.error"
          type="error"
          variant="tonal"
          data-testid="store-error"
        >
          {{ store.error }}
        </v-alert>
        <v-alert
          v-else-if="store.books.length === 0"
          type="info"
          variant="tonal"
          icon="mdi-book-open-blank-variant"
          data-testid="empty-state"
        >
          No books yet. Add your first one!
        </v-alert>
        <div v-else class="d-flex flex-column ga-2" data-testid="book-list">
          <BookCard
            v-for="book in store.books"
            :key="book.id"
            :book="book"
            @edit="startEdit"
            @delete="handleDelete"
          />
        </div>
      </v-container>
    </v-main>
  </v-app>
</template>
