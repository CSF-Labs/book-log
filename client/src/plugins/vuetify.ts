import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';

const vuetify = createVuetify({
  icons: {
    defaultSet: 'mdi',
  },
  theme: {
    defaultTheme: 'light',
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
    },
  },
});

export default vuetify;
