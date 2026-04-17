import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

/**
 * Application routes.
 *
 * @type {RouteRecordRaw[]}
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'books',
    component: () => import('../views/BooksView.vue'),
  },
];

/**
 * Vue Router instance.
 *
 * Provides client-side routing with history mode (no hash URLs).
 * Currently has a single route to the BooksView component.
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
