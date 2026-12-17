<template>
  <v-container class="py-8" max-width="960">
    <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('dashboard.eyebrow') }}</div>
    <h1 class="text-headline-large text-md-display-small font-display font-weight-bold mb-8">{{ t('create.title') }}</h1>

    <v-form ref="form" @submit.prevent="submit">
      <section class="bg-surface border rounded-xl pa-5 pa-md-6 mb-5">
        <h2 class="d-flex align-center ga-3 mb-5 text-title-large font-display font-weight-black"><v-avatar class="text-body-large font-weight-bold" color="primary" rounded="lg" size="30">1</v-avatar>{{ t('create.sport') }}</h2>

        <v-row dense role="radiogroup">
          <v-col
            v-for="s in SPORTS"
            :key="s.key"
            cols="6"
            md="3"
            sm="4"
          >
            <v-card
              :aria-checked="sport === s.key"
              class="d-flex flex-column align-start ga-3 pa-3 h-100 border-md t-lift"
              :class="sport === s.key ? 'border-primary border-opacity-100' : ''"
              :color="sport === s.key ? 'primary' : undefined"
              role="radio"
              rounded="lg"
              :variant="sport === s.key ? 'tonal' : 'outlined'"
              @click="sport = s.key"
            >
              <v-avatar
                :class="{ 'text-white': sport === s.key }"
                rounded="lg"
                size="40"
                :style="sport === s.key ? { background: categoryGradient(s.category) } : undefined"
                :variant="sport === s.key ? 'flat' : 'tonal'"
              >
                <v-icon :icon="sportIcon(s.icon)" />
              </v-avatar>

              <span class="text-body-medium font-weight-semibold text-high-emphasis">{{ t(`sports.${s.key}`) }}</span>

              <v-icon
                v-if="sport === s.key"
                class="position-absolute top-0 right-0 ma-2"
                color="primary"
                :icon="mdiCheckCircle"
                size="18"
              />
            </v-card>
          </v-col>
        </v-row>
      </section>

      <section class="bg-surface border rounded-xl pa-5 pa-md-6 mb-5">
        <h2 class="d-flex align-center ga-3 mb-5 text-title-large font-display font-weight-black"><v-avatar class="text-body-large font-weight-bold" color="primary" rounded="lg" size="30">2</v-avatar>{{ t('create.details') }}</h2>

        <div>
          <v-text-field v-model="name" :label="t('create.name')" maxlength="120" :rules="[v => !!v?.trim() || t('common.required')]" />

          <v-row>
            <v-col cols="12" sm="6">
              <v-select v-model="mode" :items="modeItems" :label="t('create.mode')" />
            </v-col>

            <v-col cols="12" sm="6">
              <v-select
                v-model="visibility"
                :hint="t(`visibility.${visibility}Hint`)"
                :items="visibilityItems"
                :label="t('create.visibility')"
                persistent-hint
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field v-model="startsAt" :label="t('create.startsAt')" type="datetime-local" />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field v-model="location" :label="mode === 'online' ? t('create.platform') : t('create.location')" />
            </v-col>
          </v-row>

          <v-textarea v-model="description" auto-grow :label="t('create.description')" rows="2" />
        </div>
      </section>

      <section class="bg-surface border rounded-xl pa-5 pa-md-6 mb-6">
        <h2 class="d-flex align-center ga-3 mb-5 text-title-large font-display font-weight-black"><v-avatar class="text-body-large font-weight-bold" color="primary" rounded="lg" size="30">3</v-avatar>{{ t('create.rules') }}</h2>

        <div>
          <p class="text-body-medium text-medium-emphasis mb-4">{{ t('create.rulesHint') }}</p>

          <v-row>
            <v-col cols="12" sm="4"><v-number-input v-model="points.win" :label="t('create.pointsWin')" :min="0" :step="0.5" /></v-col>

            <v-col cols="12" sm="4"><v-number-input
              v-model="points.draw"
              :disabled="!preset.allowDraw"
              :label="t('create.pointsDraw')"
              :min="0"
              :step="0.5"
            /></v-col>

            <v-col cols="12" sm="4"><v-number-input v-model="points.loss" :label="t('create.pointsLoss')" :min="0" :step="0.5" /></v-col>
          </v-row>

          <v-number-input
            v-if="preset.sets"
            v-model="bestOf"
            :label="t('create.bestOf')"
            :max="7"
            :min="1"
            :step="2"
          />
        </div>
      </section>

      <div class="d-flex">
        <v-spacer />

        <v-btn
          color="primary"
          :loading="busy"
          :prepend-icon="mdiTrophyOutline"
          rounded="lg"
          size="x-large"
          type="submit"
          variant="flat"
        >{{ t('create.submit') }}</v-btn>
      </div>
    </v-form>
  </v-container>
</template>

<script setup lang="ts">
  import type { TournamentRow } from '@/lib/database.types'
  import type { TournamentSettings } from '@/lib/settings'
  import { mdiCheckCircle, mdiTrophyOutline } from '@mdi/js'
  import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { getSport, SPORTS } from '@/engine'
  import { categoryGradient, sportIcon } from '@/lib/ui'
  import { createTournament } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const { t } = useI18n()
  const router = useRouter()
  const toasts = useToasts()
  const form = useTemplateRef<{ validate: () => Promise<{ valid: boolean }> }>('form')

  const sport = ref('football')
  const name = ref('')
  const description = ref('')
  const mode = ref<TournamentRow['mode']>('physical')
  const visibility = ref<TournamentRow['visibility']>('unlisted')
  const startsAt = ref('')
  const location = ref('')
  const preset = computed(() => getSport(sport.value))
  const points = reactive({ ...preset.value.points })
  const bestOf = ref(preset.value.sets?.bestOf ?? 3)
  const busy = ref(false)

  watch(preset, p => {
    Object.assign(points, p.points)
    bestOf.value = p.sets?.bestOf ?? 3
    mode.value = p.category === 'esports' ? 'online' : 'physical'
  })

  const modeItems = computed(() => (['physical', 'online', 'hybrid'] as const).map(value => ({ value, title: t(`mode.${value}`) })))
  const visibilityItems = computed(() => (['public', 'unlisted', 'private'] as const).map(value => ({ value, title: t(`visibility.${value}`) })))

  async function submit () {
    if (!(await form.value?.validate())?.valid) {
      return
    }
    busy.value = true
    const settings: TournamentSettings = { points: { ...points } }
    if (preset.value.sets) {
      settings.bestOf = bestOf.value
    }
    const created = await toasts.guard(() => createTournament({
      name: name.value.trim(),
      description: description.value.trim() || null,
      sport: sport.value,
      entry_kind: preset.value.participantKinds[0] ?? 'player',
      mode: mode.value,
      visibility: visibility.value,
      starts_at: startsAt.value ? new Date(startsAt.value).toISOString() : null,
      location: location.value.trim() || null,
      settings: { ...settings },
    }))
    busy.value = false
    if (created) {
      await router.push(`/tournaments/${created.id}`)
    }
  }
</script>
