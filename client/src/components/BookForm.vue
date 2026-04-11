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
  <v-form data-testid="book-form" @submit.prevent="handleSubmit">
    <v-row dense>
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.title"
          label="Title"
          required
          :rules="[v => !!v || 'Required']"
          placeholder="Book title"
          data-testid="field-title"
        />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.author"
          label="Author"
          required
          :rules="[v => !!v || 'Required']"
          placeholder="Author name"
          data-testid="field-author"
        />
      </v-col>
    </v-row>
    <v-row dense>
      <v-col cols="6" sm="3">
        <v-text-field
          v-model="form.completed_at"
          type="date"
          label="Date Completed"
          data-testid="field-date"
        />
      </v-col>
      <v-col cols="6" sm="3">
        <v-text-field
          v-model="form.rating"
          type="number"
          min="1"
          max="5"
          label="Rating (1–5)"
          data-testid="field-rating"
        />
      </v-col>
      <v-col cols="6" sm="3">
        <v-text-field
          v-model="form.page_count"
          type="number"
          min="1"
          label="Pages"
          data-testid="field-pages"
        />
      </v-col>
      <v-col cols="6" sm="3">
        <v-text-field
          v-model="form.genre"
          label="Genre"
          placeholder="e.g. Fiction"
          data-testid="field-genre"
        />
      </v-col>
    </v-row>
    <div class="d-flex ga-2 mt-2">
      <v-btn
        type="submit"
        color="primary"
        variant="flat"
        :prepend-icon="editing ? 'mdi-content-save' : 'mdi-plus'"
        data-testid="form-submit"
      >
        {{ editing ? 'Save changes' : 'Add book' }}
      </v-btn>
      <v-btn
        v-if="editing"
        variant="text"
        data-testid="form-cancel"
        @click="emit('cancel')"
      >
        Cancel
      </v-btn>
    </div>
  </v-form>
</template>
