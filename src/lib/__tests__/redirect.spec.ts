import { describe, expect, it } from 'vitest'
import { rememberRedirect, safeRedirect, takeRedirect } from '../redirect'

function memory () {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}

describe('safeRedirect', () => {
  it('keeps same-site paths and rejects other sites', () => {
    expect(safeRedirect('/t/abc/join?code=K7Q')).toBe('/t/abc/join?code=K7Q')
    expect(safeRedirect('//evil.com')).toBe('/dashboard')
    expect(safeRedirect(String.raw`/\evil.com`)).toBe('/dashboard')
    expect(safeRedirect('https://evil.com')).toBe('/dashboard')
    expect(safeRedirect(['/x'])).toBe('/dashboard')
  })
})

describe('remember/takeRedirect', () => {
  it('returns the stored path once', () => {
    const s = memory()
    rememberRedirect('/t/abc/join', s)
    expect(takeRedirect(s)).toBe('/t/abc/join')
    expect(takeRedirect(s)).toBe('/dashboard')
  })
  it('ignores old entries', () => {
    const s = memory()
    rememberRedirect('/t/abc/join', s)
    expect(takeRedirect(s, Date.now() + 2 * 24 * 60 * 60 * 1000)).toBe('/dashboard')
  })
})
