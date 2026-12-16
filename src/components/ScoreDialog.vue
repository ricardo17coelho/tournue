<template>
  <v-dialog v-model="open" max-width="480">
    <v-card v-if="match" :title="t('score.title')">
      <v-card-text>
        <!-- Plain score: goals, points, legs, maps ... -->
        <template v-if="mode === 'score'">
          <div class="d-flex align-center ga-3">
            <div class="flex-1-1 text-truncate text-right font-weight-medium">{{ homeName }}</div>

            <v-number-input
              v-model="home"
              class="score-input"
              control-variant="stacked"
              hide-details
              :min="0"
            />

            <span>:</span>

            <v-number-input
              v-model="away"
              class="score-input"
              control-variant="stacked"
              hide-details
              :min="0"
            />

            <div class="flex-1-1 text-truncate font-weight-medium">{{ awayName }}</div>
          </div>

          <v-btn-toggle
            v-if="needsWinner"
            v-model="winner"
            class="mt-4 d-flex"
            color="primary"
            density="comfortable"
            divided
            mandatory
            variant="outlined"
          >
            <v-btn class="flex-1-1" value="home">{{ t('score.winner', { name: homeName }) }}</v-btn>
            <v-btn class="flex-1-1" value="away">{{ t('score.winner', { name: awayName }) }}</v-btn>
          </v-btn-toggle>
        </template>

        <!-- Sets: padel, tennis, volleyball ... -->
        <template v-else-if="mode === 'sets'">
          <div class="d-flex text-caption text-medium-emphasis mb-1">
            <span class="flex-1-1 text-truncate">{{ homeName }}</span>
            <span class="flex-1-1 text-truncate text-right">{{ awayName }}</span>
          </div>

          <div v-for="(set, i) in sets" :key="i" class="d-flex align-center ga-3 mb-2">
            <span class="text-caption text-medium-emphasis" style="width: 3.5rem">{{ t('score.set', { n: i + 1 }) }}</span>

            <v-number-input
              v-model="set[0]"
              class="flex-1-1"
              control-variant="split"
              hide-details
              :min="0"
            />

            <v-number-input
              v-model="set[1]"
              class="flex-1-1"
              control-variant="split"
              hide-details
              :min="0"
            />
          </div>

          <div class="d-flex ga-2">
            <v-btn :disabled="sets.length >= bestOf" size="small" variant="text" @click="sets.push([0, 0])">
              {{ t('score.addSet') }}
            </v-btn>

            <v-btn :disabled="sets.length <= 1" size="small" variant="text" @click="sets.pop()">
              {{ t('score.removeSet') }}
            </v-btn>
          </div>
        </template>

        <!-- Outcome only: chess, board games -->
        <v-btn-toggle
          v-else
          v-model="winner"
          class="d-flex"
          color="primary"
          divided
          mandatory
          variant="outlined"
        >
          <v-btn class="flex-1-1" value="home">{{ homeName }}</v-btn>
          <v-btn v-if="rules.sport.allowDraw" class="flex-1-1" value="draw">{{ t('score.draw') }}</v-btn>
          <v-btn class="flex-1-1" value="away">{{ awayName }}</v-btn>
        </v-btn-toggle>

        <v-alert
          v-if="evaluated === null && touched"
          class="mt-4"
          density="compact"
          type="warning"
          variant="tonal"
        >
          {{ t('score.incomplete') }}
        </v-alert>
      </v-card-text>

      <v-card-actions>
        <v-btn v-if="match.status !== 'scheduled'" color="error" variant="text" @click="reset">{{ t('score.reset') }}</v-btn>
        <v-spacer />
        <v-btn :disabled="!evaluatedLive" variant="tonal" @click="save(false)">{{ t('score.saveLive') }}</v-btn>
        <v-btn color="primary" :disabled="!evaluated" variant="flat" @click="save(true)">{{ t('score.saveFinal') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import type { EvaluatedScore, MatchResult, SetScores, StageFormat } from '@/engine'
  import type { MatchRow, TournamentRow } from '@/lib/database.types'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { evaluateScore } from '@/engine'
  import { effectiveRules, isIndividualPointsFormat } from '@/lib/settings'
  import { saveScore, setMatchStatus } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  const props = defineProps<{
    match: MatchRow | null
    tournament: TournamentRow
    format: StageFormat
    nameOf: (ids: readonly string[], fallback?: string) => string
  }>()
  const open = defineModel<boolean>({ default: false })
  const { t } = useI18n()
  const toasts = useToasts()

  const rules = computed(() => effectiveRules(props.tournament))
  const isBracket = computed(() => props.format === 'single_elimination' || props.format === 'double_elimination')
  /** Americano/Mexicano always use points, whatever the sport's normal scoring. */
  const mode = computed(() => isIndividualPointsFormat(props.format) ? 'score' : rules.value.sport.scoring)
  const allowDraw = computed(() => !isBracket.value && (rules.value.sport.allowDraw || isIndividualPointsFormat(props.format)))
  const bestOf = computed(() => rules.value.sets?.bestOf ?? 3)

  const home = ref<number | null>(null)
  const away = ref<number | null>(null)
  const sets = ref<SetScores>([[0, 0]])
  const winner = ref<MatchResult | null>(null)
  const touched = ref(false)

  const homeName = computed(() => props.match ? props.nameOf(props.match.home_ids) : '')
  const awayName = computed(() => props.match ? props.nameOf(props.match.away_ids) : '')
  const needsWinner = computed(() => mode.value === 'score' && !allowDraw.value && home.value !== null && home.value === away.value)

  watch(() => [props.match, open.value] as const, ([m, isOpen]) => {
    if (!m || !isOpen) {
      return
    }
    touched.value = false
    home.value = m.home_score ?? 0
    away.value = m.away_score ?? 0
    winner.value = m.result
    const s = m.score
    const stored = s && typeof s === 'object' && !Array.isArray(s) && Array.isArray(s.sets) ? s.sets as SetScores : []
    sets.value = stored.length > 0 ? stored.map(([a, b]) => [a, b]) : [[0, 0]]
  }, { immediate: true })

  watch([home, away, sets, winner], () => {
    touched.value = true
  }, { deep: true })

  const sportForEval = computed(() => ({
    scoring: mode.value,
    allowDraw: allowDraw.value,
    sets: rules.value.sets,
  }))

  const evaluated = computed<EvaluatedScore | null>(() => evaluateScore(sportForEval.value, {
    home: home.value,
    away: away.value,
    sets: sets.value,
    result: winner.value,
  }))

  /** A live (in-progress) score may be incomplete; only the totals are stored. */
  const evaluatedLive = computed<EvaluatedScore | null>(() => {
    if (mode.value === 'sets') {
      const valid = sets.value.filter(([h, a]) => h !== a)
      return { homeScore: valid.filter(([h, a]) => h > a).length, awayScore: valid.filter(([h, a]) => a > h).length, result: 'draw' }
    }
    if (mode.value === 'score' && home.value !== null && away.value !== null) {
      return { homeScore: home.value, awayScore: away.value, result: 'draw' }
    }
    return null
  })

  async function save (final: boolean) {
    const m = props.match
    const value = final ? evaluated.value : evaluatedLive.value
    if (!m || !value) {
      return
    }
    await toasts.guard(() => saveScore(m.id, { evaluated: value, sets: mode.value === 'sets' ? sets.value : undefined }, final))
    open.value = false
  }

  async function reset () {
    const m = props.match
    if (m) {
      await toasts.guard(() => setMatchStatus(m.id, 'scheduled'))
      open.value = false
    }
  }
</script>

<style scoped>
  .score-input { max-width: 7rem; }
</style>
