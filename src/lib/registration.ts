import type { ParticipantRow, RegistrationError, TournamentInviteRow, TournamentRow } from './database.types'

/** Error keys raised by the registration functions in the database. */
export const REGISTRATION_ERRORS: readonly RegistrationError[] = [
  'not_signed_in', 'not_found', 'registration_closed', 'invite_required', 'invalid_code',
  'already_registered', 'full', 'wrong_entry_kind', 'name_required', 'invalid_meta',
  'team_not_found', 'team_full', 'team_rejected', 'not_a_member', 'account_required',
]

export function isRegistrationError (message: string): message is RegistrationError {
  return (REGISTRATION_ERRORS as readonly string[]).includes(message)
}

export type SizeBounds = { min: number, max: number | null }

/** Members per entry: solo 1, pair 2, team as configured (max null = no limit). Mirrors `entry_size_bounds` in SQL. */
export function entrySizeBounds (t: Pick<TournamentRow, 'entry_kind' | 'team_min_size' | 'team_max_size'>): SizeBounds {
  switch (t.entry_kind) {
    case 'player': {
      return { min: 1, max: 1 }
    }
    case 'pair': {
      return { min: 2, max: 2 }
    }
    default: {
      return { min: t.team_min_size, max: t.team_max_size }
    }
  }
}

/**
 * - ready: takes part in schedules
 * - incomplete: confirmed, but the team does not have enough players yet
 * - pending / rejected: waiting for, or refused by, the organiser
 *
 * Entries without member accounts were added by name by the organiser and are ready when confirmed.
 */
export type EntryState = 'ready' | 'incomplete' | 'pending' | 'rejected'

export function entryState (entry: Pick<ParticipantRow, 'registration_status'>, memberCount: number, bounds: SizeBounds): EntryState {
  if (entry.registration_status !== 'confirmed') {
    return entry.registration_status
  }
  return memberCount > 0 && memberCount < bounds.min ? 'incomplete' : 'ready'
}

export const isFull = (memberCount: number, bounds: SizeBounds) => bounds.max !== null && memberCount >= bounds.max

export type InviteState = 'active' | 'revoked' | 'expired' | 'used_up'

export function inviteState (invite: Pick<TournamentInviteRow, 'revoked' | 'expires_at' | 'max_uses' | 'uses'>, now = Date.now()): InviteState {
  if (invite.revoked) {
    return 'revoked'
  }
  if (invite.expires_at && Date.parse(invite.expires_at) <= now) {
    return 'expired'
  }
  if (invite.max_uses !== null && invite.uses >= invite.max_uses) {
    return 'used_up'
  }
  return 'active'
}

/** Link players open to join: `/t/<slug>/join`, with an invite or team code when needed. */
const browserOrigin = () => (globalThis as { location?: { origin: string } }).location?.origin ?? 'http://localhost'

export function joinUrl (slug: string, codes: { code?: string, team?: string } = {}, origin = browserOrigin()) {
  const url = new URL(`/t/${slug}/join`, origin)
  if (codes.code) {
    url.searchParams.set('code', codes.code)
  }
  if (codes.team) {
    url.searchParams.set('team', codes.team)
  }
  return url.toString()
}
