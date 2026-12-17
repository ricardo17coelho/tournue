import type { Database, ParticipantRow } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'

function check ({ error }: { error: { message: string } | null }) {
  if (error) {
    throw new Error(error.message)
  }
}

// ---------------------------------------------------------------------------
// Organisers: invites, approval, team members
// ---------------------------------------------------------------------------

export async function createInvite (tournamentId: string, options: { maxUses?: number | null, expiresAt?: string | null } = {}) {
  check(await supabase.from('tournament_invites').insert({
    tournament_id: tournamentId,
    max_uses: options.maxUses ?? null,
    expires_at: options.expiresAt ?? null,
  }))
}

export async function updateInvite (id: string, patch: Database['public']['Tables']['tournament_invites']['Update']) {
  check(await supabase.from('tournament_invites').update(patch).eq('id', id))
}

export async function deleteInvite (id: string) {
  check(await supabase.from('tournament_invites').delete().eq('id', id))
}

export async function setEntryStatus (participantId: string, status: ParticipantRow['registration_status']) {
  check(await supabase.from('participants').update({ registration_status: status }).eq('id', participantId))
}

/** Remove a player from an entry; the entry is deleted with its last player. */
export async function removeMember (participantId: string, userId: string, remaining: number) {
  if (remaining <= 1) {
    check(await supabase.from('participants').delete().eq('id', participantId))
    return
  }
  check(await supabase.from('participant_members').delete().eq('participant_id', participantId).eq('user_id', userId))
}

/** Move a player to another entry; the old entry is deleted when it becomes empty. */
export async function moveMember (fromParticipantId: string, toParticipantId: string, userId: string, remaining: number) {
  check(await supabase.from('participant_members')
    .update({ participant_id: toParticipantId })
    .eq('participant_id', fromParticipantId)
    .eq('user_id', userId))
  if (remaining <= 1) {
    check(await supabase.from('participants').delete().eq('id', fromParticipantId))
  }
}
