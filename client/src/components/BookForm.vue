<script setup lang="ts">
import { ref, watch, type Ref } from 'vue';
import type { IBook } from '@/models/IBook';
import type { IBookInput } from '@/models/IBookInput';

const props = defineProps<{
  editing?: IBook | null;
}>();

const emit = defineEmits<{
  submit: [data: IBookInput];
  cancel: [];
}>();

/**
 * Factory function that creates a blank book input object with all fields empty.
 *
 * @returns {IBookInput} A new blank book input object
 */
const blank = (): IBookInput => ({
  title: '',
  author: '',
  completed_at: null,
  rating: null,
  page_count: null,
  genre: null,
});

const form: Ref<IBookInput> = ref(blank());

watch(
  () => props.editing,
  (book) => {
    if (book) {
      form.value = {
        title: book.title,
        author: book.author,
        completed_at: book.completed_at,
        rating: book.rating,
        page_count: book.page_count,
        genre: book.genre,
      };
    } else {
      form.value = blank();
    }
  },
  { immediate: true },
);

/**
 * Handles form submission by normalizing form data and emitting the submit event.
 * Converts string inputs to appropriate types and resets the form.
 *
 * @returns {void}
 */
function handleSubmit(): void {
  const data: IBookInput = {
    ...form.value,
    completed_at: form.value.completed_at || null,
    rating: form.value.rating ? Number(form.value.rating) : null,
    page_count: form.value.page_count ? Number(form.value.page_count) : null,
    genre: form.value.genre || null,
  };
  emit('submit', data);
  form.value = blank();
}
</script>

<template>
  <v-form data-testid="book-form" @submit.prevent="handleSubmit">
    <v-row dense class="mb-4">
      <v-col cols="12">
        <v-text-field
          v-model="form.title"
          label="Book Title *"
          placeholder="e.g. Dune"
          variant="outlined"
          required
          :rules="[(v) => !!v || 'Title is required']"
          prepend-inner-icon="mdi-book"
          data-testid="field-title"
        />
      </v-col>
    </v-row>

    <v-row dense class="mb-4">
      <v-col cols="12">
        <v-text-field
          v-model="form.author"
          label="Author *"
          placeholder="e.g. Frank Herbert"
          variant="outlined"
          required
          :rules="[(v) => !!v || 'Author is required']"
          prepend-inner-icon="mdi-pen"
          data-testid="field-author"
        />
      </v-col>
    </v-row>

    <v-row dense class="mb-4">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.completed_at"
          type="date"
          label="Date Completed"
          variant="outlined"
          prepend-inner-icon="mdi-calendar"
          data-testid="field-date"
        />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.rating"
          type="number"
          min="1"
          max="5"
          label="Rating (1–5)"
          variant="outlined"
          placeholder="e.g. 5"
          prepend-inner-icon="mdi-star"
          data-testid="field-rating"
        />
      </v-col>
    </v-row>

    <v-row dense class="mb-6">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.page_count"
          type="number"
          min="1"
          label="Pages"
          variant="outlined"
          placeholder="e.g. 412"
          prepend-inner-icon="mdi-file-document"
          data-testid="field-pages"
        />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="form.genre"
          label="Genre"
          placeholder="e.g. Science Fiction"
          variant="outlined"
          prepend-inner-icon="mdi-tag-multiple"
          data-testid="field-genre"
        />
      </v-col>
    </v-row>

    <div class="d-flex gap-2 justify-end">
      <v-btn
        v-if="editing"
        variant="text"
        color="default"
        data-testid="form-cancel"
        @click="emit('cancel')"
      >
        Cancel
      </v-btn>
      <v-btn
        type="submit"
        color="primary"
        variant="flat"
        :prepend-icon="editing ? 'mdi-content-save' : 'mdi-plus'"
        data-testid="form-submit"
      >
        {{ editing ? 'Save changes' : 'Add book' }}
      </v-btn>
    </div>
  </v-form>
</template>
