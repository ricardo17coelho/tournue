<template>
  <v-container class="py-6" fluid max-width="1400">
    <template v-if="live.status.value === 'loading' && !tournament">
      <v-skeleton-loader class="rounded-xl mb-6" height="190" type="image" />
      <v-skeleton-loader class="rounded-xl" type="table" />
    </template>

    <v-empty-state
      v-else-if="live.status.value === 'not_found'"
      :icon="mdiLockOutline"
      :text="t('live.notFound')"
      title="Oops"
    />

    <v-alert v-else-if="live.status.value === 'error'" class="mt-8" type="error" variant="tonal">{{ live.error.value }}</v-alert>

    <template v-if="tournament">
      <TournamentHeader :tournament="tournament">
        <template #actions>
          <LiveBadge glass :status="live.status.value" :viewers="live.viewers.value" />
          <v-btn class="t-glass-btn" :prepend-icon="mdiTelevisionPlay" :to="`/t/${tournament.slug}/screen`" variant="flat">{{ t('share.screen') }}</v-btn>
        </template>
      </TournamentHeader>

      <JoinBanner :live="live" :tournament="tournament" />

      <p v-if="tournament.description" class="bg-surface border rounded-xl pa-4 mt-4 text-body-large text-pre-line">{{ tournament.description }}</p>

      <!-- Live now -->
      <section v-if="liveMatches.length > 0" class="mt-8">
        <div class="d-flex align-center ga-3 mb-4 text-headline-small font-display font-weight-black">
          <span class="t-live-dot text-live" />
          {{ t('live.now') }}
          <v-chip class="font-weight-bold" size="x-small" variant="tonal">{{ liveMatches.length }}</v-chip>
        </div>

        <div v-if="smAndDown" class="t-scroller">
          <MatchCard
            v-for="m in liveMatches"
            :key="m.id"
            :label="stageName(m.stage_id)"
            :match="m"
            :name-of="live.nameOf"
          />
        </div>

        <v-row v-else dense>
          <v-col
            v-for="m in liveMatches"
            :key="m.id"
            cols="12"
            lg="3"
            md="4"
            sm="6"
          >
            <MatchCard class="h-100" :label="stageName(m.stage_id)" :match="m" :name-of="live.nameOf" />
          </v-col>
        </v-row>
      </section>

      <v-empty-state
        v-if="views.length === 0"
        class="mt-8"
        :icon="mdiTimerSandEmpty"
        :text="t('live.noScheduleText')"
        :title="t('live.noSchedule')"
      />

      <template v-else>
        <v-tabs
          v-if="views.length > 1"
          v-model="tab"
          class="t-tabs bg-surface border rounded-lg pa-1 mt-8 d-inline-flex"
          color="primary"
          density="comfortable"
          hide-slider
        >
          <v-tab v-for="v in views" :key="v.stage.id" :value="v.stage.id">{{ v.stage.name }}</v-tab>
        </v-tabs>

        <v-tabs-window v-model="tab" class="mt-6">
          <v-tabs-window-item v-for="v in views" :key="v.stage.id" :value="v.stage.id">
            <StageDisplay :locations="live.locations.value" :name-of="live.nameOf" :view="v" />
          </v-tabs-window-item>
        </v-tabs-window>
      </template>
    </template>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiLockOutline, mdiTelevisionPlay, mdiTimerSandEmpty } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import { useDisplay } from 'vuetify'
  import JoinBanner from '@/components/JoinBanner.vue'
  import LiveBadge from '@/components/LiveBadge.vue'
  import MatchCard from '@/components/MatchCard.vue'
  import StageDisplay from '@/components/StageDisplay.vue'
  import TournamentHeader from '@/components/TournamentHeader.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'

  const { t } = useI18n()
  const { smAndDown } = useDisplay()
  const route = useRoute('/t/[slug]/')
  const live = useLiveTournament({ slug: () => route.params.slug })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)
  const liveMatches = computed(() => live.matches.value.filter(m => m.status === 'live'))
  const stageName = (id: string) => views.value.length > 1 ? live.stages.value.find(s => s.id === id)?.name : undefined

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
