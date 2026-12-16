<template>
  <div class="overflow-x-auto pb-2">
    <div ref="root" class="bracket position-relative d-flex ga-14">
      <svg aria-hidden="true" class="bracket__lines position-absolute top-0 left-0 pointer-events-none overflow-visible" :height="size.h" :width="size.w">
        <path v-for="p in paths" :key="p.key" :class="{ 'bracket__line--done': p.done }" :d="p.d" />
      </svg>

      <div v-for="col in columns" :key="col.round" class="bracket__round d-flex flex-column flex-shrink-0">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-medium-emphasis mb-3">{{ col.title }}</div>

        <div class="d-flex flex-column justify-space-around flex-1-1 ga-4">
          <div v-for="m in col.matches" :key="m.id" class="position-relative">
            <div v-if="m.bracket === 'third_place'" class="t-eyebrow text-label-small font-weight-bold text-uppercase text-secondary mt-3 mb-2">{{ t('bracket.thirdPlace') }}</div>

            <MatchCard
              :clickable="clickable"
              :match="m"
              :name-of="nameOf"
              @select="emit('select', $event)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { MatchRow } from '@/lib/database.types'
  import { useResizeObserver } from '@vueuse/core'
  import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import MatchCard from './MatchCard.vue'

  const props = defineProps<{
    matches: MatchRow[]
    nameOf: (ids: readonly string[], fallback?: string) => string
    clickable?: boolean
  }>()
  const emit = defineEmits<{ select: [match: MatchRow] }>()
  const { t } = useI18n()
  const root = useTemplateRef<HTMLElement>('root')

  const columns = computed(() => {
    const rounds = [...new Set(props.matches.map(m => m.round))].toSorted((a, b) => a - b)
    const last = rounds.at(-1) ?? 0
    return rounds.map(round => {
      const named = [t('bracket.final'), t('bracket.semi'), t('bracket.quarter')]
      const title = named[last - round] ?? t('bracket.round', { n: round })
      return {
        round,
        title,
        matches: props.matches
          .filter(m => m.round === round)
          // 3rd place below the final
          .toSorted((a, b) => Number(a.bracket === 'third_place') - Number(b.bracket === 'third_place') || a.position - b.position),
      }
    })
  })

  /** Connector lines from each feeder match to the slot it feeds, measured from the DOM. */
  const paths = ref<Array<{ key: string, d: string, done: boolean }>>([])
  const size = ref({ w: 0, h: 0 })

  function measure () {
    const el = root.value
    if (!el) {
      return
    }
    const box = el.getBoundingClientRect()
    size.value = { w: el.scrollWidth, h: el.scrollHeight }
    const rect = (id: string | null) => {
      const card = id ? el.querySelector<HTMLElement>(`[data-match-id="${CSS.escape(id)}"]`) : null
      return card?.getBoundingClientRect()
    }
    const out: typeof paths.value = []
    for (const m of props.matches) {
      if (m.bracket === 'third_place') {
        continue // losers' path would cross the bracket; the label explains it
      }
      const target = rect(m.id)
      if (!target) {
        continue
      }
      for (const [from, offset] of [[m.home_from_match, -0.18], [m.away_from_match, 0.18]] as const) {
        const src = rect(from)
        if (!src) {
          continue
        }
        const x1 = src.right - box.left
        const y1 = src.top + src.height / 2 - box.top
        const x2 = target.left - box.left
        const y2 = target.top + target.height * (0.5 + offset) - box.top
        const mid = (x1 + x2) / 2
        const feeder = props.matches.find(x => x.id === from)
        out.push({
          key: `${from}-${m.id}`,
          d: `M${x1},${y1} H${mid - 8} Q${mid},${y1} ${mid},${y1 + Math.sign(y2 - y1) * Math.min(8, Math.abs(y2 - y1) / 2)} V${y2 - Math.sign(y2 - y1) * Math.min(8, Math.abs(y2 - y1) / 2)} Q${mid},${y2} ${mid + 8},${y2} H${x2}`,
          done: feeder?.status === 'finished',
        })
      }
    }
    paths.value = out
  }

  onMounted(() => nextTick(measure))
  watch(() => props.matches, () => nextTick(measure), { deep: true })
  useResizeObserver(root, () => measure())
</script>

<style scoped>
  .bracket { min-width: min-content; }
  .bracket__round { width: 270px; }
  .bracket__lines path { fill: none; stroke: rgba(var(--v-theme-on-surface), 0.18); stroke-width: 2; }
  .bracket__lines path.bracket__line--done { stroke: rgba(var(--v-theme-primary), 0.7); }
</style>
