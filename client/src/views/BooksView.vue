<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue';
import { useBooksStore } from '@/stores/books';
import type { IBook } from '@/models/IBook';
import type { IBookInput } from '@/models/IBookInput';
import BookForm from '@/components/BookForm.vue';
import BookCard from '@/components/BookCard.vue';
import BookList from '@/components/BookList.vue';

const store = useBooksStore();

/** @type {Ref<IBook | null>} Currently editing book, or null if adding new */
const editingBook: Ref<IBook | null> = ref(null);

/** @type {Ref<boolean>} Whether the add/edit dialog is open */
const showForm = ref(false);

/** @type {Ref<string | null>} Error message from add/edit/delete actions */
const actionError: Ref<string | null> = ref(null);

/** @type {Ref<'grid' | 'list'>} Current view mode */
const viewMode: Ref<'grid' | 'list'> = ref('list');

onMounted(() => store.fetchBooks());

/**
 * Handles adding a new book.
 *
 * @async
 * @param {IBookInput} data - The book data to add
 * @returns {Promise<void>}
 */
async function handleAdd(data: IBookInput): Promise<void> {
  actionError.value = null;
  try {
    await store.addBook(data);
    showForm.value = false;
  } catch {
    actionError.value = 'Failed to add book';
  }
}

/**
 * Handles editing an existing book.
 *
 * @async
 * @param {IBookInput} data - The updated book data
 * @returns {Promise<void>}
 */
async function handleEdit(data: IBookInput): Promise<void> {
  if (!editingBook.value) return;
  actionError.value = null;
  try {
    await store.updateBook(editingBook.value.id, data);
    editingBook.value = null;
    showForm.value = false;
  } catch {
    actionError.value = 'Failed to update book';
  }
}

/**
 * Handles deleting a book.
 *
 * @async
 * @param {number} id - The book id to delete
 * @returns {Promise<void>}
 */
async function handleDelete(id: number): Promise<void> {
  if (!confirm('Delete this book?')) return;
  actionError.value = null;
  try {
    await store.deleteBook(id);
  } catch {
    actionError.value = 'Failed to delete book';
  }
}

/**
 * Starts editing a book.
 *
 * @param {IBook} book - The book to edit
 * @returns {void}
 */
function startEdit(book: IBook): void {
  editingBook.value = book;
  showForm.value = true;
}
</script>

<template>
  <div class="app-background">
    <v-container max-width="1200" class="py-12">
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

      <!-- Form Modal -->
      <v-dialog
        v-model="showForm"
        max-width="500"
        data-testid="add-form-section"
        @update:model-value="
          (val) => {
            if (!val) editingBook = null;
          }
        "
      >
        <v-card elevation="3" class="form-card">
          <v-card-title class="pt-6 pb-3">
            <v-icon icon="mdi-plus-circle" class="mr-2" size="28" />
            {{ editingBook ? 'Edit book' : 'Add a book' }}
          </v-card-title>
          <v-divider />
          <v-card-text class="pt-8">
            <BookForm
              :editing="editingBook || undefined"
              @submit="editingBook ? handleEdit($event) : handleAdd($event)"
              @cancel="
                editingBook = null;
                showForm = false;
              "
            />
          </v-card-text>
        </v-card>
      </v-dialog>

      <div v-if="store.loading" class="d-flex justify-center py-24" data-testid="loading">
        <div class="text-center">
          <v-progress-circular indeterminate color="primary" size="72" width="6" />
          <p class="mt-6 text-subtitle-2 text-medium-emphasis">Loading your books...</p>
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
      <div v-else-if="store.books.length === 0" class="empty-state">
        <v-icon icon="mdi-book-open-blank-variant" size="120" color="disabled" />
        <h2 class="mt-6 text-h5 font-weight-500">No books yet</h2>
        <p class="mt-3 text-body-2 text-medium-emphasis">Start tracking your reading</p>
        <v-btn
          prepend-icon="mdi-plus"
          variant="tonal"
          size="large"
          class="mt-6"
          data-testid="add-book-btn"
          @click="
            showForm = true;
            editingBook = null;
          "
        >
          Add your first book
        </v-btn>
      </div>
      <div v-else class="books-section">
        <div class="books-header">
          <h2 class="text-h5 font-weight-600">Your Library</h2>
          <div class="books-header-actions">
            <v-btn
              prepend-icon="mdi-plus"
              variant="tonal"
              size="small"
              data-testid="add-book-btn"
              @click="
                showForm = true;
                editingBook = null;
              "
            >
              Add book
            </v-btn>
            <v-chip variant="outlined" size="small" label>
              <v-icon icon="mdi-library" size="small" start />
              {{ store.books.length }} {{ store.books.length === 1 ? 'book' : 'books' }}
            </v-chip>
            <v-btn-group divided variant="outlined" size="small">
              <v-btn
                :active="viewMode === 'grid'"
                icon="mdi-view-grid"
                data-testid="view-grid-btn"
                @click="viewMode = 'grid'"
              />
              <v-btn
                :active="viewMode === 'list'"
                icon="mdi-view-list"
                data-testid="view-list-btn"
                @click="viewMode = 'list'"
              />
            </v-btn-group>
          </div>
        </div>
        <div v-if="viewMode === 'grid'" class="books-grid" data-testid="book-list">
          <BookCard
            v-for="book in store.books"
            :key="book.id"
            :book="book"
            @edit="startEdit"
            @delete="handleDelete"
          />
        </div>
        <BookList
          v-if="viewMode === 'list'"
          :books="store.books"
          data-testid="book-list"
          @edit="startEdit"
          @delete="handleDelete"
        />
      </div>
    </v-container>
  </div>
</template>

<style scoped>
.app-background {
  background: linear-gradient(
    135deg,
    var(--v-theme-surface) 0%,
    rgba(var(--v-theme-primary-rgb), 0.02) 100%
  );
  min-height: 100vh;
}

.form-card {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.books-section {
  margin-top: 24px;
}

.books-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 2px solid rgba(var(--v-theme-primary-rgb), 0.1);
}

.books-header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
  animation: fadeIn 0.4s ease-in-out;
}

@media (max-width: 900px) {
  .books-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 600px) {
  .books-grid {
    grid-template-columns: 1fr;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
