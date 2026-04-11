<script setup lang="ts">
import type { Book } from '@/stores/books'

defineProps<{ book: Book }>()
defineEmits<{
  edit: [book: Book]
  delete: [id: number]
}>()

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric'
  })
}
</script>

<template>
  <div class="book-card-wrapper">
    <v-card class="book-card" elevation="4" data-testid="book-card">
      <!-- Header with color accent bar -->
      <div class="card-accent-bar" />

      <div class="card-content">
        <!-- Top section: Title + Date -->
        <div class="card-header">
          <div class="flex-grow">
            <h3 class="book-title" data-testid="book-title">{{ book.title }}</h3>
            <p class="book-author" data-testid="book-author">{{ book.author }}</p>
          </div>
          <div class="card-date-badge">
            <v-icon icon="mdi-calendar-outline" size="small" />
            <span class="date-text" data-testid="book-date">{{ formatDate(book.completed_at) }}</span>
          </div>
        </div>

        <!-- Middle section: Rating -->
        <div v-if="book.rating" class="card-rating-section">
          <div class="rating-stars">
            <v-rating
              :model-value="book.rating"
              readonly
              density="compact"
              size="small"
              color="amber"
              active-color="amber"
              data-testid="book-rating"
            />
          </div>
          <span class="rating-text">{{ book.rating }}/5</span>
        </div>
        <div v-else>
          <span class="text-disabled text-sm" data-testid="book-rating">Unrated</span>
        </div>

        <!-- Bottom section: Metadata chips -->
        <div class="card-metadata">
          <v-chip
            v-if="book.genre"
            size="small"
            color="primary"
            variant="tonal"
            data-testid="book-genre"
          >
            {{ book.genre }}
          </v-chip>
          <v-chip
            v-if="book.page_count"
            size="small"
            variant="outlined"
            data-testid="book-pages"
          >
            <v-icon icon="mdi-file-document-outline" size="x-small" class="mr-1" />
            {{ book.page_count }} pp
          </v-chip>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="card-actions">
        <v-btn
          icon
          size="small"
          variant="flat"
          color="primary"
          aria-label="Edit"
          data-testid="book-edit"
          @click="$emit('edit', book)"
        >
          <v-icon icon="mdi-pencil" />
        </v-btn>
        <v-btn
          icon
          size="small"
          variant="flat"
          color="error"
          aria-label="Delete"
          data-testid="book-delete"
          @click="$emit('delete', book.id)"
        >
          <v-icon icon="mdi-trash-can-outline" />
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<style scoped>
.book-card-wrapper {
  display: flex;
  height: 100%;
}

.book-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
}

.book-card:hover {
  elevation: 8;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-accent-bar {
  height: 4px;
  background: linear-gradient(90deg, #1e40af 0%, #7c3aed 100%);
  flex-shrink: 0;
}

.card-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.book-title {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--v-theme-on-surface);
}

.book-author {
  margin: 0;
  font-size: 14px;
  color: var(--v-theme-on-surface-variant);
}

.card-date-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(var(--v-theme-primary-rgb), 0.1);
  border-radius: 8px;
  flex-shrink: 0;
  white-space: nowrap;
}

.date-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--v-theme-primary);
}

.card-rating-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0;
}

.rating-stars {
  display: flex;
}

.rating-text {
  font-size: 13px;
  font-weight: 500;
  color: var(--v-theme-on-surface-variant);
}

.card-metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.card-actions {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid rgba(var(--v-theme-on-surface-rgb), 0.12);
  justify-content: flex-end;
  background: rgba(var(--v-theme-on-surface-rgb), 0.02);
}

/* Dark mode adjustments */
:global(.v-theme--dark) .book-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

:global(.v-theme--dark) .book-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
}
</style>
