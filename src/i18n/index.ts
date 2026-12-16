import { createI18n } from 'vue-i18n'
import { de as vDe, en as vEn, pt as vPt } from 'vuetify/locale'
import de from './locales/de.json'
import en from './locales/en.json'
import pt from './locales/pt.json'

export const LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
] as const

export type LocaleCode = typeof LOCALES[number]['code']

const STORAGE_KEY = 'tournue.locale'

function initialLocale (): LocaleCode {
  const saved = localStorage.getItem(STORAGE_KEY)
  const browser = navigator.language.slice(0, 2)
  const candidate = saved ?? browser
  return LOCALES.some(l => l.code === candidate) ? candidate as LocaleCode : 'en'
}

const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'en',
  datetimeFormats: Object.fromEntries(['en', 'de', 'pt'].map(code => [code, {
    short: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' },
  }])),
  messages: {
    en: { ...en, $vuetify: vEn },
    de: { ...de, $vuetify: vDe },
    pt: { ...pt, $vuetify: vPt },
  },
})

export function setLocale (code: LocaleCode) {
  i18n.global.locale.value = code
  localStorage.setItem(STORAGE_KEY, code)
  document.documentElement.lang = code
}

document.documentElement.lang = i18n.global.locale.value

export default i18n
