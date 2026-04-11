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
          primary: '#2563eb',
          warning: '#f59e0b',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#60a5fa',
          warning: '#f59e0b',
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
