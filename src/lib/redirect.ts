/**
 * Where to go after signing in. Kept in localStorage (not sessionStorage) because
 * magic links and confirmation emails usually open in a new tab.
 */
const KEY = 'tournue.redirect'
const MAX_AGE = 24 * 60 * 60 * 1000

/** Only same-site paths: '/t/abc/join?code=X' yes; '//evil.com', '/\\evil.com', 'https://…' no. */
export function safeRedirect (value: unknown, fallback = '/dashboard'): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : fallback
}

export function rememberRedirect (path: string, storage: Pick<Storage, 'setItem'> = localStorage) {
  storage.setItem(KEY, JSON.stringify({ path: safeRedirect(path), at: Date.now() }))
}

export function takeRedirect (storage: Pick<Storage, 'getItem' | 'removeItem'> = localStorage, now = Date.now()): string {
  const raw = storage.getItem(KEY)
  storage.removeItem(KEY)
  try {
    const { path, at } = JSON.parse(raw ?? '') as { path?: unknown, at?: number }
    return at && now - at < MAX_AGE ? safeRedirect(path) : '/dashboard'
  } catch {
    return '/dashboard'
  }
}
