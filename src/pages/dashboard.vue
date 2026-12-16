<template>
  <v-container max-width="1100">
    <div class="d-flex align-center mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('dashboard.title') }}</h1>
      <v-spacer />
      <v-btn color="primary" :prepend-icon="mdiPlus" to="/tournaments/new" variant="flat">{{ t('dashboard.new') }}</v-btn>
    </div>

    <v-progress-linear v-if="loading" color="primary" indeterminate />

    <v-row v-else-if="tournaments.length > 0">
      <v-col
        v-for="item in tournaments"
        :key="item.id"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card class="h-100" :to="`/tournaments/${item.id}`" variant="outlined">
          <v-card-item :prepend-icon="sportIcon(getSport(item.sport).icon)" :subtitle="t(`sports.${getSport(item.sport).key}`)" :title="item.name" />

          <v-card-text class="d-flex flex-wrap ga-2">
            <v-chip :color="item.status === 'live' ? 'live' : undefined" size="small" variant="tonal">{{ t(`status.${item.status}`) }}</v-chip>
            <v-chip size="small" variant="tonal">{{ t(`mode.${item.mode}`) }}</v-chip>
            <v-chip v-if="item.starts_at" :prepend-icon="mdiCalendar" size="small" variant="text">{{ d(new Date(item.starts_at), 'short') }}</v-chip>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-else
      :action-text="t('dashboard.new')"
      :icon="mdiTrophyOutline"
      :text="t('dashboard.emptyText')"
      :title="t('dashboard.emptyTitle')"
      @click:action="router.push('/tournaments/new')"
    />
  </v-container>
</template>

<script setup lang="ts">
  import type { TournamentRow } from '@/lib/database.types'
  import { mdiCalendar, mdiPlus, mdiTrophyOutline } from '@mdi/js'
  import { onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { getSport } from '@/engine'
  import { sportIcon } from '@/lib/ui'
  import { myTournaments } from '@/services/tournaments'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const { t, d } = useI18n()
  const router = useRouter()
  const auth = useAuthStore()
  const toasts = useToasts()
  const tournaments = ref<TournamentRow[]>([])
  const loading = ref(true)

  onMounted(async () => {
    await auth.init()
    tournaments.value = (await toasts.guard(() => myTournaments(auth.user!.id))) ?? []
    loading.value = false
  })
</script>
