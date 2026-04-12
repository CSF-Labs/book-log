<script setup lang="ts">
/**
 * Root application component.
 *
 * Provides the app shell: toolbar and router outlet. Page-specific content
 * is rendered via RouterView from views.
 */
</script>

<template>
  <v-app>
    <v-app-bar color="primary" density="compact">
      <v-app-bar-title>
        <v-icon icon="mdi-book-open-page-variant" class="mr-2" />
        Book Log
      </v-app-bar-title>
      <v-spacer />
      <!-- Add button moved to BooksView, but keeping spacer for layout symmetry -->
    </v-app-bar>

    <v-main>
      <RouterView />
    </v-main>
  </v-app>
</template>
