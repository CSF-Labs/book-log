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
  <v-card variant="outlined" data-testid="book-card">
    <v-card-item>
      <v-card-title data-testid="book-title">{{ book.title }}</v-card-title>
      <v-card-subtitle data-testid="book-author">{{ book.author }}</v-card-subtitle>
      <template #append>
        <div class="d-flex flex-column align-end ga-1">
          <span class="text-caption text-medium-emphasis" data-testid="book-date">
            {{ formatDate(book.completed_at) }}
          </span>
          <v-rating
            v-if="book.rating"
            :model-value="book.rating"
            readonly
            density="compact"
            size="small"
            color="amber"
            active-color="amber"
            data-testid="book-rating"
          />
          <span v-else class="text-caption text-medium-emphasis" data-testid="book-rating">—</span>
        </div>
      </template>
    </v-card-item>

    <v-card-text v-if="book.genre || book.page_count" class="d-flex ga-2 align-center pt-0">
      <v-chip
        v-if="book.genre"
        size="small"
        color="primary"
        variant="tonal"
        data-testid="book-genre"
      >
        {{ book.genre }}
      </v-chip>
      <span
        v-if="book.page_count"
        class="text-caption text-medium-emphasis"
        data-testid="book-pages"
      >
        {{ book.page_count }} pp
      </span>
    </v-card-text>

    <v-card-actions class="justify-end">
      <v-btn
        icon="mdi-pencil"
        variant="text"
        size="small"
        density="comfortable"
        aria-label="Edit"
        data-testid="book-edit"
        @click="$emit('edit', book)"
      />
      <v-btn
        icon="mdi-delete"
        variant="text"
        size="small"
        density="comfortable"
        aria-label="Delete"
        data-testid="book-delete"
        @click="$emit('delete', book.id)"
      />
    </v-card-actions>
  </v-card>
</template>
