<template>
  <v-card
    :class="['match-card', { 'match-card--live': match.status === 'live' }]"
    :link="clickable"
    variant="outlined"
    @click="clickable && emit('select', match)"
  >
    <div class="d-flex align-center px-3 pt-2 text-caption text-medium-emphasis ga-2">
      <span v-if="label">{{ label }}</span>
      <span v-if="locationName">· {{ locationName }}</span>
      <v-spacer />
      <v-chip v-if="match.status === 'live'" color="live" size="x-small" variant="flat">{{ t('match.status.live') }}</v-chip>
      <v-chip v-else-if="match.status === 'finished'" size="x-small" variant="tonal">{{ t('match.status.finished') }}</v-chip>
    </div>

    <div class="px-3 pb-2">
      <div
        v-for="side in sides"
        :key="side.key"
        :class="['d-flex align-center py-1', { 'font-weight-bold': side.winner, 'text-disabled': side.loser }]"
      >
        <span class="text-truncate flex-grow-1">{{ side.name }}</span>

        <span v-if="sets.length > 0" class="text-caption text-medium-emphasis tabular mr-3">
          {{ sets.map(s => s[side.index]).join(' ') }}
        </span>

        <span class="text-h6 tabular" style="min-width: 2ch; text-align: right">{{ side.score ?? '' }}</span>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
  import type { SetScores } from '@/engine'
  import type { MatchRow } from '@/lib/database.types'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'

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
    return [
      {
        key: 'home',
        index: 0 as const,
        name: props.nameOf(m.home_ids, placeholder(m.home_label, m.home_from_match)),
        score: m.home_score,
        winner: done && m.result === 'home',
        loser: done && m.result === 'away',
      },
      {
        key: 'away',
        index: 1 as const,
        name: props.nameOf(m.away_ids, placeholder(m.away_label, m.away_from_match)),
        score: m.away_score,
        winner: done && m.result === 'away',
        loser: done && m.result === 'home',
      },
    ]
  })
</script>

<style scoped>
  .match-card--live { border-color: rgb(var(--v-theme-live)); border-width: 2px; }
</style>
