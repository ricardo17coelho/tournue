export const THEME_MODES = ['system', 'light', 'dark'] as const
export type ThemeMode = typeof THEME_MODES[number]

const STORAGE_KEY = 'tournue.theme'

export function savedThemeMode (): ThemeMode {
  const saved = localStorage.getItem(STORAGE_KEY)
  return THEME_MODES.includes(saved as ThemeMode) ? saved as ThemeMode : 'system'
}

export function saveThemeMode (mode: ThemeMode) {
  localStorage.setItem(STORAGE_KEY, mode)
}
