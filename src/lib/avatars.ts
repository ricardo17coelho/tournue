import type { InjectionKey } from 'vue'

/**
 * Photo of a participant by id, provided by the page that loads the tournament
 * (useLiveTournament), so every TeamAvatar below it can show player photos.
 */
export const PARTICIPANT_AVATAR: InjectionKey<(id: string) => string | null | undefined> = Symbol('participant-avatar')

/** The photo saved in the account metadata (see services/profile.ts), if any */
export function accountAvatar (meta: Record<string, unknown> | undefined): string | null {
  const url = meta?.avatar_url
  return typeof url === 'string' && url ? url : null
}
