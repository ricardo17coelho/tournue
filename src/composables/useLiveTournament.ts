import type {
  LocationRow,
  MatchRow,
  ParticipantCodeRow,
  ParticipantMemberRow,
  ParticipantRow,
  StageEntryRow,
  StageGroupRow,
  StageRow,
  TournamentInviteRow,
  TournamentRow,
} from '@/lib/database.types'
import type { EntryState } from '@/lib/registration'
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import type { MaybeRefOrGetter, Ref } from 'vue'
import { computed, onScopeDispose, provide, ref, shallowRef, toValue, watch } from 'vue'
import { PARTICIPANT_AVATAR } from '@/lib/avatars'
import { entrySizeBounds, entryState } from '@/lib/registration'
import { supabase } from '@/lib/supabase'

export type LiveStatus = 'idle' | 'loading' | 'live' | 'reconnecting' | 'not_found' | 'error'

type Keyed = { id: string }

/** Insert/update/delete a row in a list ref, keyed by `id`. */
function applyChange<T extends Keyed> (list: Ref<T[]>, payload: RealtimePostgresChangesPayload<T>) {
  if (payload.eventType === 'DELETE') {
    const id = (payload.old as Partial<T>).id
    list.value = list.value.filter(r => r.id !== id)
    return
  }
  const row = payload.new as T
  const i = list.value.findIndex(r => r.id === row.id)
  list.value = i === -1 ? [...list.value, row] : list.value.with(i, row)
}

/**
 * Loads a tournament (by id or public slug) and keeps it in sync via one
 * Realtime channel. Also tracks how many people are watching (Presence).
 *
 * Usage:
 *   const live = useLiveTournament({ slug: () => route.params.slug })
 *
 * `manage: true` (organiser pages) also loads invite and team codes.
 */
export function useLiveTournament (by: {
  id?: MaybeRefOrGetter<string | undefined>
  slug?: MaybeRefOrGetter<string | undefined>
  manage?: boolean
}) {
  const status = ref<LiveStatus>('idle')
  const error = ref<string | null>(null)
  const tournament = shallowRef<TournamentRow | null>(null)
  const participants = shallowRef<ParticipantRow[]>([])
  const locations = shallowRef<LocationRow[]>([])
  const stages = shallowRef<StageRow[]>([])
  const groups = shallowRef<StageGroupRow[]>([])
  const entries = shallowRef<StageEntryRow[]>([])
  const matches = shallowRef<MatchRow[]>([])
  const members = shallowRef<ParticipantMemberRow[]>([])
  const invites = shallowRef<TournamentInviteRow[]>([])
  const codes = shallowRef<ParticipantCodeRow[]>([])
  const viewers = ref(0)

  let channel: RealtimeChannel | null = null
  let everSubscribed = false

  async function fetchTournament (): Promise<TournamentRow | null> {
    const id = toValue(by.id)
    const slug = toValue(by.slug)
    if (!id && !slug) {
      return null
    }
    const { data, error: e } = id
      ? await supabase.from('tournaments').select('*').eq('id', id).maybeSingle()
      : await supabase.from('tournaments').select('*').eq('slug', slug!).maybeSingle()
    if (e) {
      throw e
    }
    return data
  }

  async function fetchMembers (tid: string) {
    const { data, error: e } = await supabase.from('participant_members').select('*').eq('tournament_id', tid).order('joined_at')
    if (e) {
      throw e
    }
    members.value = data ?? []
  }

  async function fetchManaged (tid: string) {
    if (!by.manage) {
      return
    }
    const [i, c] = await Promise.all([
      supabase.from('tournament_invites').select('*').eq('tournament_id', tid).order('created_at'),
      supabase.from('participant_codes').select('*').eq('tournament_id', tid),
    ])
    if (i.error ?? c.error) {
      throw i.error ?? c.error
    }
    invites.value = i.data ?? []
    codes.value = c.data ?? []
  }

  async function fetchChildren (tid: string) {
    const [p, l, s, g, e, m] = await Promise.all([
      supabase.from('participants').select('*').eq('tournament_id', tid).order('seed', { nullsFirst: false }).order('created_at'),
      supabase.from('locations').select('*').eq('tournament_id', tid).order('position'),
      supabase.from('stages').select('*').eq('tournament_id', tid).order('position'),
      supabase.from('stage_groups').select('*').eq('tournament_id', tid).order('position'),
      supabase.from('stage_entries').select('*').eq('tournament_id', tid),
      supabase.from('matches').select('*').eq('tournament_id', tid).order('round').order('position'),
    ])
    const failed = [p, l, s, g, e, m].find(r => r.error)
    if (failed?.error) {
      throw failed.error
    }
    participants.value = p.data ?? []
    locations.value = l.data ?? []
    stages.value = s.data ?? []
    groups.value = g.data ?? []
    entries.value = e.data ?? []
    matches.value = m.data ?? []
    await Promise.all([fetchMembers(tid), fetchManaged(tid)])
  }

  function subscribe (tid: string) {
    const filter = `tournament_id=eq.${tid}`
    channel = supabase.channel(`tournament:${tid}`, { config: { presence: { key: crypto.randomUUID() } } })

    channel
      .on<TournamentRow>('postgres_changes', { event: '*', schema: 'public', table: 'tournaments', filter: `id=eq.${tid}` }, payload => {
        tournament.value = payload.eventType === 'DELETE' ? null : payload.new
      })
      .on<ParticipantRow>('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter }, p => {
        applyChange(participants, p)
        // entry deleted or approved: its members' visibility changed too
        void fetchMembers(tid).catch(() => {})
      })
      // composite keys: refetch the (small) lists
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participant_members', filter }, () => {
        void fetchMembers(tid).catch(() => {})
      })
      .on<LocationRow>('postgres_changes', { event: '*', schema: 'public', table: 'locations', filter }, p => applyChange(locations, p))
      .on<StageRow>('postgres_changes', { event: '*', schema: 'public', table: 'stages', filter }, p => applyChange(stages, p))
      .on<StageGroupRow>('postgres_changes', { event: '*', schema: 'public', table: 'stage_groups', filter }, p => applyChange(groups, p))
      .on<MatchRow>('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter }, p => applyChange(matches, p))
      // stage_entries has a composite key: just refetch the (small) list
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stage_entries', filter }, async () => {
        const { data } = await supabase.from('stage_entries').select('*').eq('tournament_id', tid)
        entries.value = data ?? []
      })
    if (by.manage) {
      channel
        .on<TournamentInviteRow>('postgres_changes', { event: '*', schema: 'public', table: 'tournament_invites', filter }, p => applyChange(invites, p))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'participant_codes', filter }, () => {
          void fetchManaged(tid).catch(() => {})
        })
    }

    channel
      .on('presence', { event: 'sync' }, () => {
        viewers.value = Object.keys(channel?.presenceState() ?? {}).length
      })
      .subscribe(async state => {
        if (state === 'SUBSCRIBED') {
          // After a reconnect, refetch so we do not miss changes made while offline.
          if (everSubscribed) {
            await fetchChildren(tid).catch(() => {})
          }
          everSubscribed = true
          status.value = 'live'
          await channel?.track({ at: Date.now() })
        } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
          status.value = 'reconnecting'
        }
      })
  }

  async function unsubscribe () {
    if (channel) {
      await supabase.removeChannel(channel)
      channel = null
    }
    everSubscribed = false
  }

  async function load () {
    await unsubscribe()
    status.value = 'loading'
    error.value = null
    try {
      const t = await fetchTournament()
      tournament.value = t
      if (!t) {
        status.value = 'not_found'
        return
      }
      await fetchChildren(t.id)
      subscribe(t.id)
    } catch (error_) {
      error.value = error_ instanceof Error ? error_.message : String(error_)
      status.value = 'error'
    }
  }

  watch(() => [toValue(by.id), toValue(by.slug)], load, { immediate: true })
  onScopeDispose(() => {
    void unsubscribe()
  })

  /** Participants in seed order (seed, then creation time). */
  const seeded = computed(() => participants.value.toSorted((a, b) =>
    (a.seed ?? Number.MAX_SAFE_INTEGER) - (b.seed ?? Number.MAX_SAFE_INTEGER) || a.created_at.localeCompare(b.created_at)))
  const participantsById = computed(() => new Map(participants.value.map(p => [p.id, p])))
  provide(PARTICIPANT_AVATAR, id => participantsById.value.get(id)?.avatar_url)
  const nameOf = (ids: readonly string[], fallback = '–') =>
    ids.length === 0 ? fallback : ids.map(id => participantsById.value.get(id)?.name ?? '?').join(' / ')

  /** Player accounts per entry, in joining order. */
  const membersOf = computed(() => {
    const map = new Map<string, ParticipantMemberRow[]>()
    for (const m of members.value) {
      map.set(m.participant_id, [...(map.get(m.participant_id) ?? []), m])
    }
    return map
  })
  const bounds = computed(() => tournament.value ? entrySizeBounds(tournament.value) : { min: 1, max: 1 })
  const stateOf = (p: ParticipantRow): EntryState => entryState(p, membersOf.value.get(p.id)?.length ?? 0, bounds.value)
  /** Entries that take part in schedules: confirmed and complete. */
  const ready = computed(() => seeded.value.filter(p => stateOf(p) === 'ready'))
  const teamCodeOf = computed(() => new Map(codes.value.map(c => [c.participant_id, c.code])))

  return {
    status,
    error,
    tournament,
    participants,
    seeded,
    locations,
    stages,
    groups,
    entries,
    matches,
    members,
    invites,
    viewers,
    participantsById,
    nameOf,
    membersOf,
    bounds,
    stateOf,
    ready,
    teamCodeOf,
    reload: load,
  }
}

export type LiveTournament = ReturnType<typeof useLiveTournament>
