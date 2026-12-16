<template>
  <v-row>
    <v-col cols="12" md="5">
      <v-card :title="t('stages.new')" variant="outlined">
        <v-card-text>
          <v-select v-model="format" :items="formatItems" :label="t('stages.format')" />

          <p class="text-body-2 text-medium-emphasis mb-4">
            {{ t(`formats.${format}.description`) }}
            <router-link target="_blank" :to="`/help#${FORMAT_HELP[format]}`">{{ t('stages.learnMore') }}</router-link>
          </p>

          <template v-if="format === 'round_robin'">
            <v-number-input v-model="groups" :label="t('stages.groups')" :max="Math.max(1, Math.floor(participantIds.length / 2))" :min="1" />
            <v-number-input v-model="legs" :label="t('stages.legs')" :max="4" :min="1" />

            <v-number-input
              v-model="qualifiers"
              :hint="t('stages.qualifiersHint')"
              :label="t('stages.qualifiers')"
              :min="0"
              persistent-hint
            />
          </template>

          <v-switch v-if="format === 'single_elimination'" v-model="thirdPlace" color="primary" :label="t('stages.thirdPlace')" />
          <v-number-input v-if="format === 'swiss' || format === 'mexicano'" v-model="rounds" :label="t('stages.rounds')" :min="1" />

          <v-alert v-if="planError" density="compact" type="warning" variant="tonal">{{ planError }}</v-alert>

          <v-alert v-else-if="plan" density="compact" type="info" variant="tonal">
            {{ t('stages.preview', { matches: plan.matches.filter(m => !m.bye).length, rounds: planRounds }) }}
          </v-alert>
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            color="primary"
            :disabled="!plan"
            :loading="busy"
            variant="flat"
            @click="create"
          >{{ t('stages.create') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-col>

    <v-col cols="12" md="7">
      <v-card v-for="v in views" :key="v.stage.id" class="mb-3" variant="outlined">
        <v-card-title class="d-flex align-center">
          {{ v.stage.name }}
          <v-chip class="ml-2" size="small" variant="tonal">{{ t(`formats.${v.stage.format}.name`) }}</v-chip>
          <v-spacer />

          <v-btn
            v-if="isRoundByRound(v.stage.format)"
            color="primary"
            :disabled="!v.finished"
            :loading="busy"
            size="small"
            variant="tonal"
            @click="nextRound(v.stage.id)"
          >
            {{ t('stages.nextRound') }}
          </v-btn>

          <v-btn :icon="mdiDelete" size="small" variant="text" @click="confirmDelete = v.stage.id" />
        </v-card-title>

        <v-card-subtitle>
          {{ t('stages.summary', { matches: v.matches.length, done: v.matches.filter(m => m.status === 'finished').length }) }}
        </v-card-subtitle>
      </v-card>

      <p v-if="views.length === 0" class="text-medium-emphasis">{{ t('stages.empty') }}</p>
    </v-col>

    <v-dialog max-width="400" :model-value="!!confirmDelete" @update:model-value="confirmDelete = null">
      <v-card :text="t('stages.deleteConfirm')" :title="t('common.areYouSure')">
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
  import { mdiDelete } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { createStage, deleteStage, generateNextRound, isRoundByRound, planStage } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  const props = defineProps<{
    tournament: TournamentRow
    participantIds: string[]
    views: StageView[]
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
  const IMPLEMENTED: Set<StageFormat> = new Set(['round_robin', 'single_elimination', 'swiss', 'americano', 'mexicano'])
  const formatItems = computed(() => sport.value.formats.map(f => ({
    value: f,
    title: t(`formats.${f}.name`) + (IMPLEMENTED.has(f) ? '' : ` (${t('common.soon')})`),
    props: { disabled: !IMPLEMENTED.has(f) },
  })))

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
