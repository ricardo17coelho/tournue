<template>
  <div class="bracket d-flex ga-4 overflow-x-auto pb-2">
    <div v-for="col in columns" :key="col.round" class="bracket__round d-flex flex-column">
      <div class="text-overline text-medium-emphasis mb-2">{{ col.title }}</div>

      <div class="d-flex flex-column justify-space-around flex-grow-1 ga-3">
        <MatchCard
          v-for="m in col.matches"
          :key="m.id"
          :clickable="clickable"
          :label="m.bracket === 'third_place' ? t('bracket.thirdPlace') : undefined"
          :match="m"
          :name-of="nameOf"
          @select="emit('select', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { MatchRow } from '@/lib/database.types'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import MatchCard from './MatchCard.vue'

  const props = defineProps<{
    matches: MatchRow[]
    nameOf: (ids: readonly string[], fallback?: string) => string
    clickable?: boolean
  }>()
  const emit = defineEmits<{ select: [match: MatchRow] }>()
  const { t } = useI18n()

  const columns = computed(() => {
    const rounds = [...new Set(props.matches.map(m => m.round))].toSorted((a, b) => a - b)
    const last = rounds.at(-1) ?? 0
    return rounds.map(round => {
      const named = [t('bracket.final'), t('bracket.semi'), t('bracket.quarter')]
      const title = named[last - round] ?? t('bracket.round', { n: round })
      return {
        round,
        title,
        matches: props.matches.filter(m => m.round === round).toSorted((a, b) => a.position - b.position),
      }
    })
  })
</script>

<style scoped>
  .bracket__round { min-width: 240px; flex: 1 0 240px; }
</style>
