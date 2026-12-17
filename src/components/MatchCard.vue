<template>
  <v-card
    border
    :class="['px-4 pt-2 pb-3', { 'match--live border-live border-opacity-75': match.status === 'live', 't-lift': clickable }]"
    :data-match-id="match.id"
    :link="clickable"
    @click="clickable && emit('select', match)"
  >
    <div class="d-flex align-center ga-2 mb-1 text-label-small">
      <span v-if="label" class="font-weight-bold text-uppercase text-medium-emphasis">{{ label }}</span>
      <span v-if="locationName" class="text-medium-emphasis">{{ locationName }}</span>
      <v-spacer />
      <span v-if="match.status === 'live'" class="d-inline-flex align-center ga-2 font-weight-bold text-live"><span class="t-live-dot" />{{ t('match.status.live') }}</span>
      <span v-else-if="match.status === 'finished'" class="font-weight-bold text-medium-emphasis">{{ t('match.status.finished') }}</span>

      <v-icon
        v-else-if="clickable"
        class="opacity-60"
        color="primary"
        :icon="mdiPencilOutline"
        size="16"
      />
    </div>

    <div v-for="side in sides" :key="side.key" class="d-flex align-center ga-3 py-1">
      <TeamAvatar :ids="side.ids" :names="side.names" :size="26" />

      <span
        :class="['flex-1-1-0 text-truncate', side.winner ? 'font-weight-bold' : 'font-weight-medium', {
          'opacity-50': side.loser,
          'text-disabled font-italic': side.ids.length === 0,
        }]"
      >{{ side.label }}</span>

      <span v-if="sets.length > 0" class="d-inline-flex ga-2 text-body-medium text-medium-emphasis tabular">
        <span v-for="(s, i) in sets" :key="i" :class="{ 'font-weight-bold': (s[side.index] ?? 0) > (s[1 - side.index] ?? 0) }">{{ s[side.index] }}</span>
      </span>

      <v-chip
        :class="['font-display font-weight-bold tabular justify-center px-2', { 'opacity-50': side.loser }]"
        :color="match.status === 'live' ? 'live' : (side.winner ? 'primary' : undefined)"
        label
        style="min-width: 34px"
        :variant="side.winner && match.status !== 'live' ? 'flat' : 'tonal'"
      >{{ side.score ?? '' }}</v-chip>
    </div>
  </v-card>
</template>

<script setup lang="ts">
  import type { SetScores } from '@/engine'
  import type { MatchRow } from '@/lib/database.types'
  import { mdiPencilOutline } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import TeamAvatar from './TeamAvatar.vue'

  const props = defineProps<{
    match: MatchRow
    nameOf: (ids: readonly string[], fallback?: string) => string
    label?: string
    locationName?: string
    clickable?: boolean
  }>()
  const emit = defineEmits<{ select: [match: MatchRow] }>()
  const { t } = useI18n()

  const sets = computed<SetScores>(() => {
    const s = props.match.score
    return s && typeof s === 'object' && !Array.isArray(s) && Array.isArray(s.sets) ? s.sets as SetScores : []
  })

  const sides = computed(() => {
    const m = props.match
    const done = m.status === 'finished'
    const placeholder = (label: string | null, from: string | null) => label ?? (from ? t('match.tbd') : t('match.bye'))
    const side = (key: 'home' | 'away', index: 0 | 1, ids: string[], label: string | null, from: string | null, score: number | null) => ({
      key,
      index,
      ids,
      names: ids.map(id => props.nameOf([id])),
      label: props.nameOf(ids, placeholder(label, from)),
      score,
      winner: done && m.result === key,
      loser: done && m.result !== null && m.result !== key && m.result !== 'draw',
    })
    return [
      side('home', 0, m.home_ids, m.home_label, m.home_from_match, m.home_score),
      side('away', 1, m.away_ids, m.away_label, m.away_from_match, m.away_score),
    ]
  })
</script>

<style scoped>
  /* Red glow around live matches */
  .match--live { box-shadow: 0 0 0 3px rgba(var(--v-theme-live), 0.1), 0 8px 24px -12px rgba(var(--v-theme-live), 0.45) !important; }
</style>
