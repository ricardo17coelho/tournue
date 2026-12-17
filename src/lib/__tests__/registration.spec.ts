import { describe, expect, it } from 'vitest'
import { entrySizeBounds, entryState, inviteState, isFull, isRegistrationError, joinUrl } from '../registration'

describe('entrySizeBounds', () => {
  it('fixes solo and pair sizes and uses the team settings for teams', () => {
    expect(entrySizeBounds({ entry_kind: 'player', team_min_size: 5, team_max_size: 8 })).toEqual({ min: 1, max: 1 })
    expect(entrySizeBounds({ entry_kind: 'pair', team_min_size: 5, team_max_size: 8 })).toEqual({ min: 2, max: 2 })
    expect(entrySizeBounds({ entry_kind: 'team', team_min_size: 5, team_max_size: null })).toEqual({ min: 5, max: null })
  })
})

describe('entryState', () => {
  const team = { min: 3, max: 5 }
  it('keeps pending and rejected', () => {
    expect(entryState({ registration_status: 'pending' }, 3, team)).toBe('pending')
    expect(entryState({ registration_status: 'rejected' }, 3, team)).toBe('rejected')
  })
  it('marks confirmed teams without enough players as incomplete', () => {
    expect(entryState({ registration_status: 'confirmed' }, 2, team)).toBe('incomplete')
    expect(entryState({ registration_status: 'confirmed' }, 3, team)).toBe('ready')
  })
  it('treats entries added by name (no accounts) as ready', () => {
    expect(entryState({ registration_status: 'confirmed' }, 0, team)).toBe('ready')
  })
})

describe('isFull', () => {
  it('respects open-ended teams', () => {
    expect(isFull(2, { min: 2, max: 2 })).toBe(true)
    expect(isFull(40, { min: 5, max: null })).toBe(false)
  })
})

describe('inviteState', () => {
  const base = { revoked: false, expires_at: null, max_uses: null, uses: 0 }
  const now = Date.parse('2026-12-17T12:00:00Z')
  it('detects revoked, expired and used-up invites', () => {
    expect(inviteState(base, now)).toBe('active')
    expect(inviteState({ ...base, revoked: true }, now)).toBe('revoked')
    expect(inviteState({ ...base, expires_at: '2026-12-17T11:00:00Z' }, now)).toBe('expired')
    expect(inviteState({ ...base, max_uses: 2, uses: 2 }, now)).toBe('used_up')
  })
})

describe('joinUrl', () => {
  it('builds join links with optional codes', () => {
    expect(joinUrl('abc', {}, 'https://tournue.com')).toBe('https://tournue.com/t/abc/join')
    expect(joinUrl('abc', { code: 'K7Q' }, 'https://tournue.com')).toBe('https://tournue.com/t/abc/join?code=K7Q')
    expect(joinUrl('abc', { team: 'T2X' }, 'https://tournue.com')).toBe('https://tournue.com/t/abc/join?team=T2X')
  })
})

describe('isRegistrationError', () => {
  it('recognises database error keys only', () => {
    expect(isRegistrationError('team_full')).toBe(true)
    expect(isRegistrationError('duplicate key value')).toBe(false)
  })
})
