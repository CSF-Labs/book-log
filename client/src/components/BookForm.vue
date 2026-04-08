<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Book, BookInput } from '@/stores/books'

const props = defineProps<{
  editing?: Book | null
}>()

const emit = defineEmits<{
  submit: [data: BookInput]
  cancel: []
}>()

const blank = (): BookInput => ({
  title: '',
  author: '',
  completed_at: null,
  rating: null,
  page_count: null,
  genre: null
})

const form = ref<BookInput>(blank())

watch(() => props.editing, (book) => {
  if (book) {
    form.value = {
      title: book.title,
      author: book.author,
      completed_at: book.completed_at,
      rating: book.rating,
      page_count: book.page_count,
      genre: book.genre
    }
  } else {
    form.value = blank()
  }
}, { immediate: true })

function handleSubmit() {
  const data: BookInput = {
    ...form.value,
    completed_at: form.value.completed_at || null,
    rating: form.value.rating ? Number(form.value.rating) : null,
    page_count: form.value.page_count ? Number(form.value.page_count) : null,
    genre: form.value.genre || null
  }
  emit('submit', data)
  form.value = blank()
}
</script>

<template>
  <form class="book-form" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label>
        Title *
        <input v-model="form.title" required placeholder="Book title" />
      </label>
      <label>
        Author *
        <input v-model="form.author" required placeholder="Author name" />
      </label>
    </div>
    <div class="form-row">
      <label>
        Date Completed
        <input v-model="form.completed_at" type="date" />
      </label>
      <label>
        Rating (1–5)
        <input v-model="form.rating" type="number" min="1" max="5" placeholder="—" />
      </label>
      <label>
        Pages
        <input v-model="form.page_count" type="number" min="1" placeholder="—" />
      </label>
      <label>
        Genre
        <input v-model="form.genre" placeholder="e.g. Fiction" />
      </label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn-primary">
        {{ editing ? 'Save changes' : 'Add book' }}
      </button>
      <button v-if="editing" type="button" class="btn-ghost" @click="emit('cancel')">
        Cancel
      </button>
    </div>
  </form>
</template>
