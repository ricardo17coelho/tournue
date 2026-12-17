<template>
  <v-container class="py-8" max-width="1200">
    <div class="d-flex flex-wrap align-end ga-4 mb-8">
      <div>
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('dashboard.eyebrow') }}</div>
        <h1 class="text-headline-large text-md-display-small font-display font-weight-bold">{{ t('dashboard.title') }}</h1>
      </div>

      <v-spacer />

      <v-btn
        color="primary"
        :prepend-icon="mdiPlus"
        rounded="lg"
        size="large"
        to="/tournaments/new"
        variant="flat"
      >{{ t('dashboard.new') }}</v-btn>
    </div>

    <section v-if="playing.length > 0" class="mb-10">
      <h2 class="d-flex align-center ga-2 text-title-large font-weight-bold mb-4">
        <v-icon color="primary" :icon="mdiAccountCheckOutline" />
        {{ t('dashboard.playing') }}
      </h2>

      <v-row dense>
        <v-col
          v-for="p in playing"
          :key="p.entry.id"
          cols="12"
          md="4"
          sm="6"
        >
          <v-card border class="d-flex align-center ga-3 pa-3 h-100 t-lift" :to="`/t/${p.tournament.slug}`">
            <v-avatar class="text-white" rounded="lg" size="48" :style="{ background: categoryGradient(getSport(p.tournament.sport).category) }">
              <v-icon :icon="sportIcon(getSport(p.tournament.sport).icon)" />
            </v-avatar>

            <div class="flex-1-1-0 overflow-hidden">
              <div class="font-weight-bold text-truncate">{{ p.tournament.name }}</div>

              <div class="text-body-small text-medium-emphasis text-truncate">
                {{ p.entry.name }}<template v-if="p.tournament.starts_at"> · {{ d(new Date(p.tournament.starts_at), 'short') }}</template>
              </div>
            </div>

            <v-chip
              v-if="p.tournament.status === 'live'"
              class="font-weight-bold text-uppercase"
              color="live"
              size="x-small"
              variant="flat"
            >{{ t('status.live') }}</v-chip>

            <v-chip v-else :color="STATE_COLOR[p.state]" size="x-small" variant="tonal">{{ t(`registration.states.${p.state}`) }}</v-chip>
          </v-card>
        </v-col>
      </v-row>

      <h2 class="d-flex align-center ga-2 text-title-large font-weight-bold mt-10">
        <v-icon color="primary" :icon="mdiTrophyOutline" />
        {{ t('dashboard.organising') }}
      </h2>
    </section>

    <v-row v-if="loading">
      <v-col
        v-for="i in 3"
        :key="i"
        cols="12"
        md="4"
        sm="6"
      >
        <v-skeleton-loader class="rounded-xl" type="image, list-item-two-line" />
      </v-col>
    </v-row>

    <v-row v-else-if="tournaments.length > 0">
      <v-col
        v-for="item in tournaments"
        :key="item.id"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card border class="h-100 t-lift" :to="`/tournaments/${item.id}`">
          <v-sheet class="position-relative overflow-hidden" height="96" :style="{ background: categoryGradient(getSport(item.sport).category) }">
            <v-icon class="tcard__watermark position-absolute text-white opacity-20" :icon="sportIcon(getSport(item.sport).icon)" />
            <v-avatar class="t-glass-btn position-absolute left-0 bottom-0 ma-4" rounded="lg" size="48"><v-icon :icon="sportIcon(getSport(item.sport).icon)" /></v-avatar>

            <v-chip
              v-if="item.status === 'live'"
              class="position-absolute top-0 right-0 ma-3 font-weight-bold text-uppercase"
              color="live"
              rounded="pill"
              size="small"
              variant="flat"
            ><span class="t-live-dot me-2" />{{ t('status.live') }}</v-chip>
          </v-sheet>

          <div class="pa-5">
            <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-medium-emphasis">{{ t(`sports.${getSport(item.sport).key}`) }}</div>
            <div class="text-title-large font-weight-bold text-truncate mb-3">{{ item.name }}</div>

            <div class="d-flex flex-wrap ga-2">
              <v-chip v-if="item.status !== 'live'" size="small" variant="tonal">{{ t(`status.${item.status}`) }}</v-chip>
              <v-chip :prepend-icon="item.mode === 'online' ? mdiWeb : mdiMapMarkerOutline" size="small" variant="tonal">{{ t(`mode.${item.mode}`) }}</v-chip>
              <v-chip v-if="item.starts_at" :prepend-icon="mdiCalendar" size="small" variant="tonal">{{ d(new Date(item.starts_at), 'short') }}</v-chip>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <div v-else class="bg-surface border border-dashed rounded-xl pa-10 text-center">
      <v-avatar
        class="mb-4"
        color="primary"
        rounded="lg"
        size="64"
        variant="tonal"
      ><v-icon :icon="mdiTrophyOutline" size="32" /></v-avatar>

      <h2 class="text-headline-small font-weight-bold mb-2">{{ t('dashboard.emptyTitle') }}</h2>
      <p class="text-body-large text-medium-emphasis mb-6">{{ t('dashboard.emptyText') }}</p>

      <v-btn
        color="primary"
        :prepend-icon="mdiPlus"
        rounded="lg"
        size="large"
        to="/tournaments/new"
        variant="flat"
      >{{ t('dashboard.new') }}</v-btn>
    </div>
  </v-container>
</template>

<script setup lang="ts">
  import type { TournamentRow } from '@/lib/database.types'
  import type { EntryState } from '@/lib/registration'
  import type { MyEntry } from '@/services/registration'
  import { mdiAccountCheckOutline, mdiCalendar, mdiMapMarkerOutline, mdiPlus, mdiTrophyOutline, mdiWeb } from '@mdi/js'
  import { computed, onMounted, ref, shallowRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { entrySizeBounds, entryState } from '@/lib/registration'
  import { categoryGradient, sportIcon } from '@/lib/ui'
  import { myEntries } from '@/services/registration'
  import { myTournaments } from '@/services/tournaments'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const { t, d } = useI18n()
  const auth = useAuthStore()
  const toasts = useToasts()
  const tournaments = ref<TournamentRow[]>([])
  const entries = shallowRef<MyEntry[]>([])
  const loading = ref(true)

  const STATE_COLOR: Record<EntryState, string> = { ready: 'success', incomplete: 'warning', pending: 'accent', rejected: 'error' }
  const playing = computed(() => entries.value.map(e => ({
    ...e,
    state: entryState(e.entry, e.members.length, entrySizeBounds(e.tournament)),
  })))

  onMounted(async () => {
    await auth.init()
    const [organising, mine] = await Promise.all([
      toasts.guard(() => myTournaments(auth.user!.id)),
      toasts.guard(() => myEntries(auth.user!.id)),
    ])
    tournaments.value = organising ?? []
    entries.value = mine ?? []
    loading.value = false
  })
</script>

<style scoped>
  .tcard__watermark { right: -14px; bottom: -26px; font-size: 120px !important; width: 120px; height: 120px; }
</style>
