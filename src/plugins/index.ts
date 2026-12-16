import type { App } from 'vue'
import { createPinia } from 'pinia'
import i18n from '@/i18n'
import router from '@/router'
import vuetify from './vuetify'

export function registerPlugins (app: App) {
  app
    .use(createPinia())
    .use(i18n)
    .use(vuetify)
    .use(router)
}
