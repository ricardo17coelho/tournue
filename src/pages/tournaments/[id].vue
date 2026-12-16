<template>
  <v-container fluid max-width="1400">
    <v-progress-linear v-if="live.status.value === 'loading'" color="primary" indeterminate />
    <v-alert v-else-if="live.status.value === 'not_found'" type="warning" variant="tonal">{{ t('live.notFound') }}</v-alert>
    <v-alert v-else-if="live.status.value === 'error'" type="error" variant="tonal">{{ live.error.value }}</v-alert>

    <template v-if="tournament">
      <div class="d-flex flex-wrap align-center ga-3 mb-4">
        <v-icon :icon="sportIcon(rules!.sport.icon)" size="32" />

        <div>
          <h1 class="text-h5 font-weight-bold">{{ tournament.name }}</h1>
          <div class="text-medium-emphasis text-body-2">{{ t(`sports.${rules!.sport.key}`) }} · {{ t(`mode.${tournament.mode}`) }}</div>
        </div>

        <v-spacer />
        <LiveBadge :status="live.status.value" :viewers="live.viewers.value" />

        <v-btn-toggle
          color="primary"
          density="comfortable"
          divided
          mandatory
          :model-value="tournament.status"
          variant="outlined"
          @update:model-value="setStatus"
        >
          <v-btn v-for="s in STATUSES" :key="s" size="small" :value="s">{{ t(`status.${s}`) }}</v-btn>
        </v-btn-toggle>
      </div>

      <v-tabs v-model="tab" class="mb-4" color="primary">
        <v-tab value="participants">{{ t('manage.participants') }}</v-tab>
        <v-tab value="stages">{{ t('manage.stages') }}</v-tab>
        <v-tab v-for="v in views" :key="v.stage.id" :value="v.stage.id">{{ v.stage.name }}</v-tab>
        <v-tab value="share">{{ t('manage.share') }}</v-tab>
      </v-tabs>

      <v-tabs-window v-model="tab">
        <v-tabs-window-item value="participants">
          <ParticipantsPanel :participants="live.seeded.value" :sport="tournament.sport" :tournament-id="tournament.id" />
        </v-tabs-window-item>

        <v-tabs-window-item value="stages">
          <StagesPanel :participant-ids="live.seeded.value.map(p => p.id)" :tournament="tournament" :views="views" />
        </v-tabs-window-item>

        <v-tabs-window-item v-for="v in views" :key="v.stage.id" :value="v.stage.id">
          <p class="text-body-2 text-medium-emphasis mb-4">
            {{ t('manage.scoreHint') }}
            <router-link to="/help#scores">{{ t('nav.help') }}</router-link>
          </p>

          <StageDisplay
            editable
            :locations="live.locations.value"
            :name-of="live.nameOf"
            :view="v"
            @select="openScore($event, v.stage.format)"
          />
        </v-tabs-window-item>

        <v-tabs-window-item value="share">
          <ShareCard :slug="tournament.slug" />

          <v-card class="mt-4" :title="t('manage.danger')" variant="outlined">
            <v-card-actions>
              <v-btn color="error" variant="tonal" @click="remove">{{ t('manage.deleteTournament') }}</v-btn>
            </v-card-actions>
          </v-card>
        </v-tabs-window-item>
      </v-tabs-window>

      <ScoreDialog
        v-model="scoreOpen"
        :format="scoreFormat"
        :match="scoreMatch"
        :name-of="live.nameOf"
        :tournament="tournament"
      />
    </template>
  </v-container>
</template>

<script setup lang="ts">
  import type { StageFormat } from '@/engine'
  import type { MatchRow, TournamentRow } from '@/lib/database.types'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import LiveBadge from '@/components/LiveBadge.vue'
  import ParticipantsPanel from '@/components/ParticipantsPanel.vue'
  import ScoreDialog from '@/components/ScoreDialog.vue'
  import ShareCard from '@/components/ShareCard.vue'
  import StageDisplay from '@/components/StageDisplay.vue'
  import StagesPanel from '@/components/StagesPanel.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'
  import { effectiveRules } from '@/lib/settings'
  import { sportIcon } from '@/lib/ui'
  import { deleteTournament, updateTournament } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const STATUSES = ['draft', 'registration', 'live', 'finished'] as const

  const { t } = useI18n()
  const route = useRoute('/tournaments/[id]')
  const router = useRouter()
  const toasts = useToasts()

  const live = useLiveTournament({ id: () => route.params.id })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)
  const rules = computed(() => tournament.value ? effectiveRules(tournament.value) : null)
  const tab = ref('participants')

  const scoreOpen = ref(false)
  const scoreMatch = ref<MatchRow | null>(null)
  const scoreFormat = ref<StageFormat>('round_robin')

  function openScore (match: MatchRow, format: StageFormat) {
    if (match.home_ids.length === 0 || match.away_ids.length === 0) {
      toasts.error(t('manage.notReady'))
      return
    }
    scoreMatch.value = match
    scoreFormat.value = format
    scoreOpen.value = true
  }

  async function setStatus (status: TournamentRow['status']) {
    if (tournament.value) {
      await toasts.guard(() => updateTournament(tournament.value!.id, { status }))
    }
  }

  async function remove () {
    if (!tournament.value || !confirm(t('manage.deleteConfirm'))) {
      return
    }
    const ok = await toasts.guard(() => deleteTournament(tournament.value!.id).then(() => true))
    if (ok) {
      await router.replace('/dashboard')
    }
  }
</script>
