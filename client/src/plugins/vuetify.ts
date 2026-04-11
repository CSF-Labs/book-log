import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'

const darkQuery =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null

const vuetify = createVuetify({
  icons: {
    defaultSet: 'mdi',
  },
  theme: {
    defaultTheme: darkQuery?.matches ? 'dark' : 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#1e40af',
          secondary: '#7c3aed',
          success: '#16a34a',
          warning: '#ca8a04',
          error: '#dc2626',
          info: '#0284c7',
          surface: '#f8fafc',
          background: '#ffffff',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#3b82f6',
          secondary: '#a78bfa',
          success: '#22c55e',
          warning: '#eab308',
          error: '#ef4444',
          info: '#06b6d4',
          surface: '#1e293b',
          background: '#0f172a',
        },
      },
    },
  },
})

if (darkQuery) {
  darkQuery.addEventListener('change', (e) => {
    vuetify.theme.global.name.value = e.matches ? 'dark' : 'light'
  })
}

export default vuetify
