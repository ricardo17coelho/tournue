<template>
  <v-container fluid max-width="1400">
    <v-progress-linear v-if="live.status.value === 'loading'" color="primary" indeterminate />
    <v-alert v-else-if="live.status.value === 'not_found'" class="mt-8" type="warning" variant="tonal">{{ t('live.notFound') }}</v-alert>
    <v-alert v-else-if="live.status.value === 'error'" class="mt-8" type="error" variant="tonal">{{ live.error.value }}</v-alert>

    <template v-if="tournament">
      <header class="d-flex flex-wrap align-center ga-3 my-4">
        <v-icon :icon="sportIcon(getSport(tournament.sport).icon)" size="40" />

        <div>
          <h1 class="text-h4 font-weight-black">{{ tournament.name }}</h1>

          <div class="text-medium-emphasis d-flex flex-wrap ga-3">
            <span>{{ t(`sports.${getSport(tournament.sport).key}`) }}</span>
            <span v-if="tournament.location"><v-icon :icon="mdiMapMarker" size="small" /> {{ tournament.location }}</span>
            <span v-if="tournament.starts_at"><v-icon :icon="mdiCalendar" size="small" /> {{ d(new Date(tournament.starts_at), 'long') }}</span>
          </div>
        </div>

        <v-spacer />
        <LiveBadge :status="live.status.value" :viewers="live.viewers.value" />
        <v-btn :prepend-icon="mdiTelevisionPlay" :to="`/t/${tournament.slug}/screen`" variant="tonal">{{ t('share.screen') }}</v-btn>
      </header>

      <p v-if="tournament.description" class="text-body-1 mb-4" style="white-space: pre-line">{{ tournament.description }}</p>

      <!-- Live now -->
      <section v-if="liveMatches.length > 0" class="mb-8">
        <h2 class="text-h6 mb-2">{{ t('live.now') }}</h2>

        <v-row dense>
          <v-col
            v-for="m in liveMatches"
            :key="m.id"
            cols="12"
            md="4"
            sm="6"
          >
            <MatchCard :match="m" :name-of="live.nameOf" />
          </v-col>
        </v-row>
      </section>

      <v-empty-state v-if="views.length === 0" :icon="mdiTimerSandEmpty" :text="t('live.noScheduleText')" :title="t('live.noSchedule')" />

      <template v-else>
        <v-tabs v-model="tab" color="primary">
          <v-tab v-for="v in views" :key="v.stage.id" :value="v.stage.id">{{ v.stage.name }}</v-tab>
        </v-tabs>

        <v-tabs-window v-model="tab" class="mt-4">
          <v-tabs-window-item v-for="v in views" :key="v.stage.id" :value="v.stage.id">
            <StageDisplay :locations="live.locations.value" :name-of="live.nameOf" :view="v" />
          </v-tabs-window-item>
        </v-tabs-window>
      </template>
    </template>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiCalendar, mdiMapMarker, mdiTelevisionPlay, mdiTimerSandEmpty } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import LiveBadge from '@/components/LiveBadge.vue'
  import MatchCard from '@/components/MatchCard.vue'
  import StageDisplay from '@/components/StageDisplay.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'
  import { getSport } from '@/engine'
  import { sportIcon } from '@/lib/ui'

  const { t, d } = useI18n()
  const route = useRoute('/t/[slug]/')
  const live = useLiveTournament({ slug: () => route.params.slug })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)
  const liveMatches = computed(() => live.matches.value.filter(m => m.status === 'live'))

  // Default to the latest stage, which is usually the one being played.
  const tab = ref<string>()
  watch(() => views.value.at(-1)?.stage.id, id => {
    if (!tab.value || !views.value.some(v => v.stage.id === tab.value)) {
      tab.value = id
    }
  }, { immediate: true })

  watch(tournament, t => {
    if (t) {
      document.title = `${t.name} · Tournue`
    }
  })
</script>
