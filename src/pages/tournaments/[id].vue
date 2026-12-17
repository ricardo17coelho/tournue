<template>
  <v-container class="py-6" fluid max-width="1400">
    <v-skeleton-loader v-if="live.status.value === 'loading' && !tournament" class="rounded-xl" height="170" type="image" />
    <v-alert v-else-if="live.status.value === 'not_found'" type="warning" variant="tonal">{{ t('live.notFound') }}</v-alert>
    <v-alert v-else-if="live.status.value === 'error'" type="error" variant="tonal">{{ live.error.value }}</v-alert>

    <template v-if="tournament">
      <TournamentHeader compact :tournament="tournament">
        <template #actions>
          <LiveBadge glass :status="live.status.value" :viewers="live.viewers.value" />

          <v-menu>
            <template #activator="{ props }">
              <v-btn v-bind="props" :append-icon="mdiChevronDown" class="t-glass-btn" variant="flat">
                <v-icon class="me-2" :color="STATUS_COLOR[tournament.status]" :icon="mdiCircle" size="10" />
                {{ t(`status.${tournament.status}`) }}
              </v-btn>
            </template>

            <v-list density="compact">
              <v-list-item v-for="s in STATUSES" :key="s" :active="s === tournament.status" @click="setStatus(s)">
                <template #prepend><v-icon class="me-3" :color="STATUS_COLOR[s]" :icon="mdiCircle" size="10" /></template>
                <v-list-item-title>{{ t(`status.${s}`) }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>

          <v-btn
            class="t-glass-btn"
            :href="`/t/${tournament.slug}`"
            :icon="mdiOpenInNew"
            target="_blank"
            :title="t('share.open')"
            variant="flat"
          />
        </template>
      </TournamentHeader>

      <div class="overflow-x-auto my-6">
        <v-tabs
          v-model="tab"
          class="t-tabs bg-surface border rounded-lg pa-1 d-inline-flex"
          color="primary"
          density="comfortable"
          hide-slider
          show-arrows
        >
          <v-tab :prepend-icon="mdiAccountGroupOutline" value="participants">
            {{ t('manage.participants') }}
            <v-chip class="ms-2 font-weight-bold" size="x-small" variant="tonal">{{ confirmedCount }}</v-chip>

            <v-chip
              v-if="pendingCount > 0"
              class="ms-1 font-weight-bold"
              color="accent"
              size="x-small"
              :title="t('registration.pending')"
              variant="flat"
            >+{{ pendingCount }}</v-chip>
          </v-tab>

          <v-tab :prepend-icon="mdiClipboardAccountOutline" value="registration">{{ t('registration.tab') }}</v-tab>

          <v-tab :prepend-icon="mdiCalendarMonthOutline" value="stages">{{ t('manage.stages') }}</v-tab>
          <v-tab v-for="v in views" :key="v.stage.id" :prepend-icon="mdiScoreboardOutline" :value="v.stage.id">{{ v.stage.name }}</v-tab>
          <v-tab :prepend-icon="mdiShareVariantOutline" value="share">{{ t('manage.share') }}</v-tab>
        </v-tabs>
      </div>

      <v-tabs-window v-model="tab">
        <v-tabs-window-item value="participants">
          <ParticipantsPanel :live="live" :tournament="tournament" @registration="tab = 'registration'" />
        </v-tabs-window-item>

        <v-tabs-window-item value="registration">
          <v-row>
            <v-col cols="12" lg="6">
              <RegistrationSettings :entries="activeCount" :kind-locked="live.members.value.length > 0" :tournament="tournament" />
            </v-col>

            <v-col cols="12" lg="6">
              <RegistrationLinks :invites="live.invites.value" :tournament="tournament" />
            </v-col>
          </v-row>
        </v-tabs-window-item>

        <v-tabs-window-item value="stages">
          <StagesPanel
            :left-out="activeCount - live.ready.value.length"
            :participant-ids="live.ready.value.map(p => p.id)"
            :tournament="tournament"
            :views="views"
          />
        </v-tabs-window-item>

        <v-tabs-window-item v-for="v in views" :key="v.stage.id" :value="v.stage.id">
          <v-alert class="mb-6" density="compact" :icon="mdiGestureTap" variant="tonal">
            {{ t('manage.scoreHint') }}
            <router-link class="font-weight-bold" to="/help#scores">{{ t('nav.help') }}</router-link>
          </v-alert>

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

          <div class="bg-surface border border-error rounded-xl pa-5 mt-6">
            <div class="d-flex flex-wrap align-center ga-4">
              <v-avatar color="error" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiAlertOutline" /></v-avatar>

              <div class="flex-grow-1">
                <div class="font-weight-bold">{{ t('manage.danger') }}</div>
                <div class="text-body-medium text-medium-emphasis">{{ t('manage.deleteConfirm') }}</div>
              </div>

              <v-btn color="error" :prepend-icon="mdiDeleteOutline" variant="tonal" @click="remove">{{ t('manage.deleteTournament') }}</v-btn>
            </div>
          </div>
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
  import { mdiAccountGroupOutline, mdiAlertOutline, mdiCalendarMonthOutline, mdiChevronDown, mdiCircle, mdiClipboardAccountOutline, mdiDeleteOutline, mdiGestureTap, mdiOpenInNew, mdiScoreboardOutline, mdiShareVariantOutline } from '@mdi/js'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import LiveBadge from '@/components/LiveBadge.vue'
  import ParticipantsPanel from '@/components/ParticipantsPanel.vue'
  import RegistrationLinks from '@/components/RegistrationLinks.vue'
  import RegistrationSettings from '@/components/RegistrationSettings.vue'
  import ScoreDialog from '@/components/ScoreDialog.vue'
  import ShareCard from '@/components/ShareCard.vue'
  import StageDisplay from '@/components/StageDisplay.vue'
  import StagesPanel from '@/components/StagesPanel.vue'
  import TournamentHeader from '@/components/TournamentHeader.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'
  import { deleteTournament, updateTournament } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const STATUSES = ['draft', 'registration', 'live', 'finished'] as const
  const STATUS_COLOR: Record<TournamentRow['status'], string> = { draft: 'grey', registration: 'accent', live: 'live', finished: 'success', archived: 'grey' }

  const { t } = useI18n()
  const route = useRoute('/tournaments/[id]')
  const router = useRouter()
  const toasts = useToasts()

  const live = useLiveTournament({ id: () => route.params.id, manage: true })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)
  const tab = ref('participants')

  const confirmedCount = computed(() => live.participants.value.filter(p => p.registration_status === 'confirmed').length)
  const pendingCount = computed(() => live.participants.value.filter(p => p.registration_status === 'pending').length)
  const activeCount = computed(() => confirmedCount.value + pendingCount.value)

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
