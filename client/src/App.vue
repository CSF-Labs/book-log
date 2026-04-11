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

    <v-main class="bg-surface">
      <v-container max-width="1000" class="py-8">
        <v-alert
          v-if="actionError"
          type="error"
          variant="tonal"
          closable
          icon="mdi-alert-circle"
          class="mb-6"
          data-testid="action-error"
          @click:close="actionError = null"
        >
          {{ actionError }}
        </v-alert>

        <v-row v-if="showForm || editingBook" class="mb-6">
          <v-col cols="12" md="8" offset-md="2">
            <v-card elevation="2" data-testid="add-form-section">
              <v-card-title class="pb-2">
                <v-icon icon="mdi-plus-circle" class="mr-2" />
                {{ editingBook ? 'Edit book' : 'Add a book' }}
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-6">
                <BookForm
                  :editing="editingBook || undefined"
                  @submit="editingBook ? handleEdit($event) : handleAdd($event)"
                  @cancel="editingBook = null; showForm = false"
                />
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <div v-if="store.loading" class="d-flex justify-center py-16" data-testid="loading">
          <div class="text-center">
            <v-progress-circular indeterminate color="primary" size="64" />
            <p class="mt-4 text-subtitle-2">Loading your books...</p>
          </div>
        </div>
        <v-alert
          v-else-if="store.error"
          type="error"
          variant="tonal"
          icon="mdi-alert-circle"
          title="Error loading books"
          data-testid="store-error"
        >
          {{ store.error }}
        </v-alert>
        <div v-else-if="store.books.length === 0" class="text-center py-16">
          <v-icon icon="mdi-book-open-blank-variant" size="80" color="disabled" />
          <h2 class="mt-4 text-h6">No books yet</h2>
          <p class="text-medium-emphasis">Click "Add book" in the header to start tracking your reading</p>
        </div>
        <div v-else>
          <div class="mb-4 d-flex align-center">
            <h2 class="text-h6">Your Books ({{ store.books.length }})</h2>
            <v-spacer />
          </div>
          <div class="d-grid" style="grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem" data-testid="book-list">
            <BookCard
              v-for="book in store.books"
              :key="book.id"
              :book="book"
              @edit="startEdit"
              @delete="handleDelete"
            />
          </div>
        </div>
      </v-container>
    </v-main>
  </v-app>
</template>
