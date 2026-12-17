<template>
  <v-dialog v-model="open" max-width="480">
    <v-card v-if="match">
      <div class="score-head px-6 pt-6 pb-5">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary mb-3">{{ t('score.title') }}</div>

        <div class="d-flex align-center ga-3">
          <div class="d-flex flex-column align-center ga-2 flex-1-1-0 overflow-hidden text-center">
            <TeamAvatar :ids="match.home_ids" :names="match.home_ids.map(id => nameOf([id]))" :size="44" />
            <span class="font-weight-bold text-truncate w-100">{{ homeName }}</span>
          </div>

          <span class="font-display font-weight-black text-uppercase opacity-40">vs</span>

          <div class="d-flex flex-column align-center ga-2 flex-1-1-0 overflow-hidden text-center">
            <TeamAvatar :ids="match.away_ids" :names="match.away_ids.map(id => nameOf([id]))" :size="44" />
            <span class="font-weight-bold text-truncate w-100">{{ awayName }}</span>
          </div>
        </div>
      </div>

      <v-card-text class="pt-6">
        <!-- Plain score: goals, points, legs, maps ... -->
        <template v-if="mode === 'score'">
          <div class="d-flex align-center justify-center ga-3">
            <v-number-input
              v-model="home"
              class="score-input"
              control-variant="stacked"
              hide-details
              max-width="8rem"
              :min="0"
            />

            <span class="text-headline-large font-display text-medium-emphasis">:</span>

            <v-number-input
              v-model="away"
              class="score-input"
              control-variant="stacked"
              hide-details
              max-width="8rem"
              :min="0"
            />
          </div>

          <v-btn-toggle
            v-if="needsWinner"
            v-model="winner"
            class="t-segmented bg-surface border rounded-lg pa-1 mt-4 d-flex"
            color="primary"
            density="comfortable"
            mandatory
            variant="text"
          >
            <v-btn class="flex-1-1" value="home">{{ t('score.winner', { name: homeName }) }}</v-btn>
            <v-btn class="flex-1-1" value="away">{{ t('score.winner', { name: awayName }) }}</v-btn>
          </v-btn-toggle>
        </template>

        <!-- Sets: padel, tennis, volleyball ... -->
        <template v-else-if="mode === 'sets'">
          <div class="d-flex text-body-small text-medium-emphasis mb-1">
            <span class="flex-1-1 text-truncate">{{ homeName }}</span>
            <span class="flex-1-1 text-truncate text-right">{{ awayName }}</span>
          </div>

          <div v-for="(set, i) in sets" :key="i" class="d-flex align-center ga-3 mb-2">
            <span class="text-body-small text-medium-emphasis" style="width: 3.5rem">{{ t('score.set', { n: i + 1 }) }}</span>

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
          class="t-segmented bg-surface border rounded-lg pa-1 d-flex"
          color="primary"
          mandatory
          variant="text"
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

      <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
        <v-btn v-if="match.status !== 'scheduled'" color="error" variant="text" @click="reset">{{ t('score.reset') }}</v-btn>
        <v-spacer />

        <v-btn
          class="ms-0"
          color="live"
          :disabled="!evaluatedLive"
          variant="tonal"
          @click="save(false)"
        ><span class="t-live-dot mr-2" />{{ t('score.saveLive') }}</v-btn>

        <v-btn
          color="primary"
          :disabled="!evaluated"
          :prepend-icon="mdiFlagCheckered"
          variant="flat"
          @click="save(true)"
        >{{ t('score.saveFinal') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import type { EvaluatedScore, MatchResult, SetScores, StageFormat } from '@/engine'
  import type { MatchRow, TournamentRow } from '@/lib/database.types'
  import { mdiFlagCheckered } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { evaluateScore } from '@/engine'
  import { effectiveRules, isIndividualPointsFormat } from '@/lib/settings'
  import { saveScore, setMatchStatus } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'
  import TeamAvatar from './TeamAvatar.vue'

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
  .score-head { background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.14), rgba(var(--v-theme-secondary), 0.1)); }
  /* Big centred digits: the field's input element has no utility hook */
  .score-input :deep(input) { font-family: var(--v-font-heading); font-size: 1.75rem; font-weight: 800; text-align: center; }
</style>
