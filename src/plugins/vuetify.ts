import { useI18n } from 'vue-i18n'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import i18n from '@/i18n'
import { savedThemeMode } from '@/lib/theme'

import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@fontsource/roboto/900.css'
import 'vuetify/styles'

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { adapter: createVueI18nAdapter({ i18n, useI18n }) },
  theme: {
    defaultTheme: savedThemeMode(),
    themes: {
      light: {
        colors: {
          primary: '#0B6E4F',
          secondary: '#F2C14E',
          live: '#E5383B',
          background: '#F6F7F5',
        },
      },
      dark: {
        colors: {
          primary: '#3BB08F',
          secondary: '#F2C14E',
          live: '#FF5A5F',
          background: '#111614',
          surface: '#1A211E',
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'lg' },
    VBtn: { rounded: 'lg' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
  },
})
