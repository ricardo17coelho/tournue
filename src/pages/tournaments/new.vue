<template>
  <v-container max-width="900">
    <h1 class="text-h4 font-weight-bold mb-6">{{ t('create.title') }}</h1>

    <v-form ref="form" @submit.prevent="submit">
      <v-card class="mb-4" :title="t('create.sport')" variant="outlined">
        <v-card-text>
          <v-chip-group v-model="sport" column mandatory selected-class="text-primary">
            <v-chip
              v-for="s in SPORTS"
              :key="s.key"
              filter
              :prepend-icon="sportIcon(s.icon)"
              size="large"
              :value="s.key"
              variant="outlined"
            >
              {{ t(`sports.${s.key}`) }}
            </v-chip>
          </v-chip-group>
        </v-card-text>
      </v-card>

      <v-card class="mb-4" :title="t('create.details')" variant="outlined">
        <v-card-text>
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
        </v-card-text>
      </v-card>

      <v-card class="mb-6" :title="t('create.rules')" variant="outlined">
        <v-card-text>
          <p class="text-body-2 text-medium-emphasis mb-4">{{ t('create.rulesHint') }}</p>

          <v-row>
            <v-col cols="4"><v-number-input v-model="points.win" :label="t('create.pointsWin')" :min="0" :step="0.5" /></v-col>

            <v-col cols="4"><v-number-input
              v-model="points.draw"
              :disabled="!preset.allowDraw"
              :label="t('create.pointsDraw')"
              :min="0"
              :step="0.5"
            /></v-col>

            <v-col cols="4"><v-number-input v-model="points.loss" :label="t('create.pointsLoss')" :min="0" :step="0.5" /></v-col>
          </v-row>

          <v-number-input
            v-if="preset.sets"
            v-model="bestOf"
            :label="t('create.bestOf')"
            :max="7"
            :min="1"
            :step="2"
          />
        </v-card-text>
      </v-card>

      <div class="d-flex">
        <v-spacer />

        <v-btn
          color="primary"
          :loading="busy"
          size="large"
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
  import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { getSport, SPORTS } from '@/engine'
  import { sportIcon } from '@/lib/ui'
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
