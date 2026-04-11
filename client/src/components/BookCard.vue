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
  <v-card class="book-card h-100" elevation="1" data-testid="book-card">
    <!-- Content section -->
    <v-card-item class="pb-2">
      <template #prepend>
        <v-icon icon="mdi-book" color="primary" size="28" />
      </template>
      <v-card-title data-testid="book-title" class="text-base font-weight-600">
        {{ book.title }}
      </v-card-title>
      <v-card-subtitle data-testid="book-author" class="text-sm">
        by {{ book.author }}
      </v-card-subtitle>
    </v-card-item>

    <!-- Metadata section -->
    <v-card-text class="py-3 px-4">
      <div class="d-flex flex-wrap ga-2 mb-3">
        <v-chip
          v-if="book.genre"
          size="small"
          color="primary"
          variant="outlined"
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
          <v-icon icon="mdi-file-document-outline" size="small" class="mr-1" />
          {{ book.page_count }} pp
        </v-chip>
      </div>

      <!-- Rating and date -->
      <div class="d-flex justify-space-between align-center">
        <div>
          <div v-if="book.rating" class="d-flex align-center">
            <v-rating
              :model-value="book.rating"
              readonly
              density="compact"
              size="x-small"
              color="amber"
              active-color="amber"
              data-testid="book-rating"
            />
            <span class="text-caption text-medium-emphasis ml-2">{{ book.rating }}/5</span>
          </div>
          <span v-else class="text-caption text-disabled" data-testid="book-rating">Unrated</span>
        </div>
        <span class="text-caption text-disabled" data-testid="book-date">
          {{ formatDate(book.completed_at) }}
        </span>
      </div>
    </v-card-text>

    <!-- Actions -->
    <v-divider />
    <v-card-actions class="justify-end">
      <v-btn
        icon
        size="small"
        variant="text"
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
        variant="text"
        color="error"
        aria-label="Delete"
        data-testid="book-delete"
        @click="$emit('delete', book.id)"
      >
        <v-icon icon="mdi-delete" />
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.book-card {
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease;
}

.book-card:hover {
  elevation: 4;
}
</style>
