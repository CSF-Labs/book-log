<script setup lang="ts">
import type { IBook } from '@/models/IBook';

defineProps<{
  books: IBook[];
}>();

defineEmits<{
  edit: [book: IBook];
  delete: [id: number];
}>();

/**
 * Formats an ISO date string to a readable date display.
 *
 * @param {string | null} d - ISO date string or null
 * @returns {string} Formatted date (e.g. "Jan 15, 2025") or "—" if null
 */
function formatDate(d: string | null): string {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Converts a numeric rating to a star representation.
 *
 * @param {number | null} r - Rating from 1-5 or null
 * @returns {string} Star string with filled (★) and empty (☆) stars, or "—" if null
 */
function stars(r: number | null): string {
  if (!r) return '—';
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}
</script>

<template>
  <div class="books-list-container" data-testid="book-list">
    <div v-for="book in books" :key="book.id" class="list-item" data-testid="book-list-item">
      <div class="item-content">
        <div class="item-header">
          <div>
            <h3 class="item-title" data-testid="book-title">{{ book.title }}</h3>
            <p class="item-author" data-testid="book-author">by {{ book.author }}</p>
          </div>
          <div class="item-meta">
            <span class="date-badge" data-testid="book-date">{{
              formatDate(book.completed_at)
            }}</span>
            <div class="rating-display" data-testid="book-rating">{{ stars(book.rating) }}</div>
          </div>
        </div>
        <div v-if="book.genre || book.page_count" class="item-tags">
          <v-chip
            v-if="book.genre"
            size="x-small"
            color="primary"
            variant="tonal"
            data-testid="book-genre"
          >
            {{ book.genre }}
          </v-chip>
          <v-chip v-if="book.page_count" size="x-small" variant="outlined" data-testid="book-pages">
            {{ book.page_count }} pp
          </v-chip>
        </div>
      </div>
      <div class="item-actions">
        <v-btn
          icon
          size="small"
          variant="text"
          color="primary"
          aria-label="Edit"
          data-testid="book-edit"
          @click="$emit('edit', book)"
        >
          <v-icon icon="mdi-pencil" size="small" />
        </v-btn>
        <v-btn
          icon
          size="small"
          variant="text"
          color="error"
          aria-label="Delete"
          data-testid="book-delete"
          @click="$emit('delete', book.id)"
        >
          <v-icon icon="mdi-trash-can-outline" size="small" />
        </v-btn>
      </div>
    </div>
  </div>
</template>

<style scoped>
.books-list-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: fadeIn 0.4s ease-in-out;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px;
  background: white;
  border: 1.5px solid rgba(var(--v-theme-primary-rgb), 0.2);
  border-left: 5px solid var(--v-theme-primary);
  border-radius: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.list-item:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  border-color: rgba(var(--v-theme-primary-rgb), 0.35);
  border-left-color: var(--v-theme-primary);
  transform: translateY(-3px);
  background: rgba(var(--v-theme-primary-rgb), 0.02);
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.item-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--v-theme-on-surface);
  word-break: break-word;
}

.item-author {
  margin: 4px 0 0 0;
  font-size: 13px;
  color: var(--v-theme-on-surface-variant);
}

.item-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.date-badge {
  font-size: 12px;
  color: var(--v-theme-primary);
  font-weight: 500;
}

.rating-display {
  font-size: 13px;
  color: var(--v-theme-on-surface-variant);
  font-weight: 500;
  letter-spacing: 2px;
}

.item-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.item-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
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
