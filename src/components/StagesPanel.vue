<template>
  <v-row>
    <v-col cols="12" lg="7">
      <div class="bg-surface border rounded-xl pa-5 pa-sm-6">
        <div class="d-flex align-center ga-3 mb-5">
          <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiPlus" /></v-avatar>

          <div>
            <div class="text-title-large font-weight-bold">{{ t('stages.new') }}</div>
            <div class="text-body-medium text-medium-emphasis">{{ t('stages.format') }}</div>
          </div>
        </div>

        <v-alert
          v-if="leftOut"
          class="mb-4"
          density="compact"
          :icon="mdiAccountClockOutline"
          type="warning"
          variant="tonal"
        >{{ t('registration.leftOut', { n: leftOut }, leftOut) }}</v-alert>

        <v-item-group v-model="format" class="mb-4" mandatory>
          <v-row dense>
            <v-item
              v-for="f in sport.formats"
              :key="f"
              v-slot="{ isSelected, toggle }"
              :disabled="!IMPLEMENTED.has(f)"
              :value="f"
            >
              <v-col cols="6" sm="3">
                <v-card
                  class="d-flex flex-column align-start ga-2 pa-3 h-100 border-md t-lift"
                  :class="isSelected ? 'border-primary border-opacity-100' : ''"
                  :color="isSelected ? 'primary' : undefined"
                  :disabled="!IMPLEMENTED.has(f)"
                  rounded="lg"
                  :variant="isSelected ? 'tonal' : 'outlined'"
                  @click="toggle"
                >
                  <v-icon :icon="FORMAT_ICON[f]" size="22" />
                  <span class="font-weight-bold">{{ t(`formats.${f}.name`) }}</span>
                  <span v-if="!IMPLEMENTED.has(f)" class="t-eyebrow text-label-small font-weight-bold text-uppercase">{{ t('common.soon') }}</span>

                  <v-icon
                    v-if="isSelected"
                    class="position-absolute top-0 right-0 ma-2"
                    color="primary"
                    :icon="mdiCheckCircle"
                    size="18"
                  />
                </v-card>
              </v-col>
            </v-item>
          </v-row>
        </v-item-group>

        <p class="text-body-medium text-medium-emphasis mb-5">
          {{ t(`formats.${format}.description`) }}
          <router-link class="text-primary font-weight-medium" target="_blank" :to="`/help#${FORMAT_HELP[format]}`">{{ t('stages.learnMore') }}</router-link>
        </p>

        <v-row v-if="format === 'round_robin'" dense>
          <v-col cols="12" sm="4"><v-number-input v-model="groups" :label="t('stages.groups')" :max="Math.max(1, Math.floor(participantIds.length / 2))" :min="1" /></v-col>
          <v-col cols="12" sm="4"><v-number-input v-model="legs" :label="t('stages.legs')" :max="4" :min="1" /></v-col>

          <v-col cols="12" sm="4"><v-number-input
            v-model="qualifiers"
            :hint="t('stages.qualifiersHint')"
            :label="t('stages.qualifiers')"
            :min="0"
            persistent-hint
          /></v-col>
        </v-row>

        <v-switch
          v-if="format === 'single_elimination'"
          v-model="thirdPlace"
          color="primary"
          hide-details
          inset
          :label="t('stages.thirdPlace')"
        />

        <v-number-input v-if="format === 'swiss' || format === 'mexicano'" v-model="rounds" :label="t('stages.rounds')" :min="1" />

        <div class="d-flex flex-wrap align-center ga-3 mt-4">
          <v-alert
            v-if="planError"
            class="flex-1-1"
            density="compact"
            type="warning"
            variant="tonal"
          >{{ planError }}</v-alert>

          <div v-else-if="plan" class="d-flex ga-5 text-medium-emphasis">
            <div><span class="text-headline-small font-display font-weight-black text-high-emphasis me-1">{{ plan.matches.filter(m => !m.bye).length }}</span> {{ t('stages.matches') }}</div>
            <div><span class="text-headline-small font-display font-weight-black text-high-emphasis me-1">{{ planRounds }}</span> {{ t('stages.roundsLabel') }}</div>
          </div>

          <v-spacer />

          <v-btn
            :append-icon="mdiArrowRight"
            color="primary"
            :disabled="!plan"
            :loading="busy"
            size="large"
            variant="flat"
            @click="create"
          >{{ t('stages.create') }}</v-btn>
        </div>
      </div>
    </v-col>

    <v-col cols="12" lg="5">
      <div v-for="v in views" :key="v.stage.id" class="bg-surface border rounded-xl pa-4 mb-3">
        <div class="d-flex align-center ga-3">
          <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="FORMAT_ICON[v.stage.format]" /></v-avatar>

          <div class="flex-1-1-0 overflow-hidden">
            <div class="font-weight-bold text-truncate">{{ v.stage.name }}</div>
            <div class="text-body-small text-medium-emphasis">{{ t(`formats.${v.stage.format}.name`) }}</div>
          </div>

          <v-btn
            :icon="mdiDeleteOutline"
            size="small"
            :title="t('common.delete')"
            variant="text"
            @click="confirmDelete = v.stage.id"
          />
        </div>

        <div class="d-flex align-center ga-3 mt-3">
          <v-progress-linear
            bg-opacity="0.12"
            color="primary"
            height="8"
            :model-value="v.matches.length > 0 ? 100 * v.matches.filter(m => m.status === 'finished').length / v.matches.length : 0"
            rounded
          />

          <span class="text-body-small text-no-wrap tabular">{{ t('stages.summary', { matches: v.matches.length, done: v.matches.filter(m => m.status === 'finished').length }) }}</span>
        </div>

        <v-btn
          v-if="isRoundByRound(v.stage.format)"
          block
          class="mt-3"
          color="primary"
          :disabled="!v.finished"
          :loading="busy"
          :prepend-icon="mdiShuffleVariant"
          variant="tonal"
          @click="nextRound(v.stage.id)"
        >
          {{ t('stages.nextRound') }}
        </v-btn>
      </div>

      <div v-if="views.length === 0" class="bg-surface border border-dashed rounded-xl pa-8 text-center">
        <v-icon class="mb-2" color="primary" :icon="mdiTournament" size="40" />
        <p class="text-medium-emphasis">{{ t('stages.empty') }}</p>
      </div>
    </v-col>

    <v-dialog max-width="420" :model-value="!!confirmDelete" @update:model-value="confirmDelete = null">
      <v-card class="pa-2" :text="t('stages.deleteConfirm')" :title="t('common.areYouSure')">
        <v-card-actions>
          <v-spacer />
          <v-btn @click="confirmDelete = null">{{ t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="flat" @click="remove">{{ t('common.delete') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script setup lang="ts">
  import type { StageView } from '@/composables/useStageViews'
  import type { StageFormat } from '@/engine'
  import type { TournamentRow } from '@/lib/database.types'
  import { mdiAccountClockOutline, mdiAccountSwitchOutline, mdiArrowRight, mdiCheckCircle, mdiDeleteOutline, mdiPlus, mdiShuffleVariant, mdiSitemapOutline, mdiSwapHorizontalBold, mdiTableLarge, mdiTournament } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { createStage, deleteStage, generateNextRound, isRoundByRound, planStage } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  const props = defineProps<{
    tournament: TournamentRow
    participantIds: string[]
    views: StageView[]
    /** entries not ready yet (waiting for approval or incomplete teams) */
    leftOut?: number
  }>()
  const { t } = useI18n()
  const toasts = useToasts()

  const sport = computed(() => getSport(props.tournament.sport))
  const FORMAT_HELP: Record<StageFormat, string> = {
    round_robin: 'round-robin',
    single_elimination: 'knockout',
    double_elimination: 'double-elimination',
    swiss: 'swiss',
    americano: 'americano',
    mexicano: 'mexicano',
  }
  const FORMAT_ICON: Record<StageFormat, string> = {
    round_robin: mdiTableLarge,
    single_elimination: mdiTournament,
    double_elimination: mdiSitemapOutline,
    swiss: mdiSwapHorizontalBold,
    americano: mdiAccountSwitchOutline,
    mexicano: mdiShuffleVariant,
  }
  const IMPLEMENTED: Set<StageFormat> = new Set(['round_robin', 'single_elimination', 'swiss', 'americano', 'mexicano'])

  const format = ref<StageFormat>(sport.value.defaultFormat)
  const groups = ref(1)
  const legs = ref(1)
  const qualifiers = ref(0)
  const thirdPlace = ref(false)
  const rounds = ref(5)
  const busy = ref(false)
  const confirmDelete = ref<string | null>(null)

  watch(sport, s => {
    format.value = s.defaultFormat
  })

  const settings = computed(() => ({
    groups: groups.value,
    legs: legs.value,
    qualifiersPerGroup: qualifiers.value || undefined,
    thirdPlace: thirdPlace.value,
    rounds: isRoundByRound(format.value) ? rounds.value : undefined,
  }))

  const planned = computed(() => {
    if (props.participantIds.length < 2) {
      return { plan: null, error: t('stages.needParticipants') }
    }
    try {
      return { plan: planStage({ format: format.value, participantIds: props.participantIds, settings: settings.value }), error: null }
    } catch (error) {
      return { plan: null, error: error instanceof Error ? error.message : String(error) }
    }
  })
  const plan = computed(() => planned.value.plan)
  const planError = computed(() => planned.value.error)
  const planRounds = computed(() => {
    const n = new Set(plan.value?.matches.map(m => m.round)).size
    return isRoundByRound(format.value) ? rounds.value : n
  })

  async function create () {
    busy.value = true
    await toasts.guard(() => createStage(props.tournament.id, {
      format: format.value,
      participantIds: props.participantIds,
      settings: settings.value,
      position: props.views.length,
    }), t('stages.created'))
    busy.value = false
  }

  async function nextRound (stageId: string) {
    const view = props.views.find(v => v.stage.id === stageId)
    if (!view) {
      return
    }
    busy.value = true
    const ids = view.groups.flatMap(g => g.participantIds)
    await toasts.guard(() => generateNextRound(props.tournament, view.stage, view.matches, ids))
    busy.value = false
  }

  async function remove () {
    const id = confirmDelete.value
    confirmDelete.value = null
    if (id) {
      await toasts.guard(() => deleteStage(id))
    }
  }
</script>
