import type { Database, ParticipantMemberRow, ParticipantRow, TournamentRow } from '@/lib/database.types'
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

// ---------------------------------------------------------------------------
// Players: join, leave, edit (all rules are checked in the database)
// ---------------------------------------------------------------------------

function data<T> ({ data, error }: { data: T, error: { message: string } | null }): T {
  if (error) {
    throw new Error(error.message)
  }
  return data
}

/** Optional details players give when joining (online tournaments). */
export type EntryMeta = { gamertag?: string, platform?: string }

export async function getJoinInfo (slug: string, code?: string | null) {
  return data(await supabase.rpc('get_join_info', { slug, code: code || null }))
}

export async function getTeamInvite (teamCode: string) {
  return data(await supabase.rpc('get_team_invite', { team_code: teamCode }))
}

export async function joinTournament (slug: string, input: { code?: string | null, name?: string, meta?: EntryMeta }) {
  return data(await supabase.rpc('join_tournament', {
    slug,
    code: input.code || null,
    name: input.name || null,
    meta: input.meta ?? {},
  }))
}

export async function createTeam (slug: string, input: { teamName: string, code?: string | null, displayName?: string, meta?: EntryMeta }) {
  return data(await supabase.rpc('create_team', {
    slug,
    team_name: input.teamName,
    code: input.code || null,
    display_name: input.displayName || null,
    meta: input.meta ?? {},
  }))
}

export async function joinTeam (input: { teamCode?: string, participantId?: string, code?: string | null, displayName?: string }) {
  return data(await supabase.rpc('join_team', {
    team_code: input.teamCode || null,
    participant_id: input.participantId || null,
    code: input.code || null,
    display_name: input.displayName || null,
  }))
}

export async function leaveEntry (tournamentId: string) {
  data(await supabase.rpc('leave_entry', { tournament_id: tournamentId }))
}

export async function updateMyEntry (participantId: string, input: { name?: string, displayName?: string, meta?: EntryMeta }) {
  data(await supabase.rpc('update_my_entry', {
    participant_id: participantId,
    name: input.name || null,
    meta: input.meta ?? null,
    display_name: input.displayName || null,
  }))
}

export type MyEntry = {
  tournament: TournamentRow
  entry: ParticipantRow
  members: ParticipantMemberRow[]
}

/** Tournaments the user plays in, newest first. */
export async function myEntries (userId: string): Promise<MyEntry[]> {
  const mine = data(await supabase.from('participant_members').select('*').eq('user_id', userId)) ?? []
  if (mine.length === 0) {
    return []
  }
  const entryIds = mine.map(m => m.participant_id)
  const [tournaments, entries, members] = await Promise.all([
    supabase.from('tournaments').select('*').in('id', mine.map(m => m.tournament_id)),
    supabase.from('participants').select('*').in('id', entryIds),
    supabase.from('participant_members').select('*').in('participant_id', entryIds).order('joined_at'),
  ])
  const byId = new Map(data(entries)?.map(e => [e.id, e]))
  const result: MyEntry[] = []
  for (const tr of data(tournaments) ?? []) {
    const entry = byId.get(mine.find(m => m.tournament_id === tr.id)!.participant_id)
    if (entry) {
      result.push({ tournament: tr, entry, members: (data(members) ?? []).filter(m => m.participant_id === entry.id) })
    }
  }
  return result.toSorted((a, b) => (b.tournament.starts_at ?? b.tournament.created_at).localeCompare(a.tournament.starts_at ?? a.tournament.created_at))
}

export async function myDisplayName (userId: string): Promise<string> {
  const row = data(await supabase.from('profiles').select('display_name').eq('id', userId).maybeSingle())
  return row?.display_name ?? ''
}
