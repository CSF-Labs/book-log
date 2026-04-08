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

function stars(r: number | null) {
  if (!r) return '—'
  return '★'.repeat(r) + '☆'.repeat(5 - r)
}
</script>

<template>
  <div class="book-card">
    <div class="book-main">
      <div class="book-title">{{ book.title }}</div>
      <div class="book-author">{{ book.author }}</div>
      <div class="book-meta">
        <span v-if="book.genre" class="tag">{{ book.genre }}</span>
        <span v-if="book.page_count" class="pages">{{ book.page_count }} pp</span>
      </div>
    </div>
    <div class="book-right">
      <div class="book-date">{{ formatDate(book.completed_at) }}</div>
      <div class="book-rating" :title="`${book.rating ?? 0}/5`">{{ stars(book.rating) }}</div>
      <div class="book-actions">
        <button class="btn-icon" title="Edit" @click="$emit('edit', book)">✏️</button>
        <button class="btn-icon" title="Delete" @click="$emit('delete', book.id)">🗑️</button>
      </div>
    </div>
  </div>
</template>
