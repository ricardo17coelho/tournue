import { useI18n } from 'vue-i18n'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import i18n from '@/i18n'
import { savedThemeMode } from '@/lib/theme'

import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import 'vuetify/styles'
import '@/styles/app.css'

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { adapter: createVueI18nAdapter({ i18n, useI18n }) },
  theme: {
    defaultTheme: savedThemeMode(),
    themes: {
      light: {
        colors: {
          'primary': '#0A7B55',
          'secondary': '#E9A817',
          'accent': '#2563EB',
          'live': '#E11D48',
          'background': '#F5F7F6',
          'surface': '#FFFFFF',
          'surface-variant': '#EEF2F0',
          'on-surface-variant': '#1F2A25',
        },
      },
      dark: {
        colors: {
          'primary': '#34D399',
          'secondary': '#FBBF24',
          'accent': '#60A5FA',
          'live': '#FB4D6D',
          'background': '#0A0F0D',
          'surface': '#121916',
          'surface-variant': '#1B2420',
          'on-surface-variant': '#E3ECE7',
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'xl', flat: true },
    VBtn: { rounded: 'lg', class: 'text-none font-weight-semibold' },
    VTab: { rounded: 'lg', class: 'text-none font-weight-semibold' },
    VChip: { rounded: 'lg' },
    VList: { slim: true },
    VDialog: { scrim: 'rgba(0,0,0,0.55)' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
    VNumberInput: { variant: 'outlined', density: 'comfortable' },
  },
})
