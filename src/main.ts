import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import './styles.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createVuetify } from 'vuetify'

import App from './App.vue'

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#176b87',
          secondary: '#4f5d75',
          accent: '#d97941',
          surface: '#ffffff',
          background: '#f4f6f8',
        },
      },
    },
  },
})

createApp(App).use(createPinia()).use(vuetify).mount('#app')
