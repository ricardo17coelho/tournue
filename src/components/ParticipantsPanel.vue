<template>
  <v-row>
    <v-col cols="12" md="5">
      <div class="bg-surface border rounded-xl pa-5 pa-sm-6">
        <div class="d-flex align-center ga-3 mb-5">
          <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiAccountPlusOutline" /></v-avatar>
          <div class="text-title-large font-weight-bold">{{ t('participants.add') }}</div>
        </div>

        <v-btn-toggle
          v-if="kindItems.length > 1"
          v-model="kind"
          class="mb-4"
          color="primary"
          density="comfortable"
          divided
          mandatory
          variant="outlined"
        >
          <v-btn v-for="k in kindItems" :key="k.value" :value="k.value">{{ k.title }}</v-btn>
        </v-btn-toggle>

        <v-textarea
          v-model="bulk"
          auto-grow
          :hint="t('participants.bulkHint')"
          :label="t('participants.names')"
          persistent-hint
          rows="6"
        />

        <div class="d-flex mt-4">
          <v-spacer />

          <v-btn
            color="primary"
            :disabled="!bulk.trim()"
            :loading="busy"
            :prepend-icon="mdiPlus"
            size="large"
            variant="flat"
            @click="add"
          >
            {{ t('participants.addButton') }}
          </v-btn>
        </div>
      </div>
    </v-col>

    <v-col cols="12" md="7">
      <div class="bg-surface border rounded-xl">
        <div class="d-flex align-center pa-4 pb-2">
          <div class="text-title-large font-weight-bold">{{ t('participants.title', { n: participants.length }) }}</div>
          <v-spacer />

          <v-btn
            :disabled="participants.length < 2"
            :prepend-icon="mdiShuffleVariant"
            size="small"
            variant="tonal"
            @click="shuffleSeeds"
          >
            {{ t('participants.shuffle') }}
          </v-btn>
        </div>

        <TransitionGroup class="pa-2 pt-1 ma-0" name="plist" tag="ol">
          <li v-for="(p, i) in participants" :key="p.id" class="plist__item d-flex align-center ga-3 pa-2 rounded-lg">
            <v-avatar class="tabular text-label-medium font-weight-bold text-disabled" size="26">{{ i + 1 }}</v-avatar>
            <TeamAvatar :names="[p.name]" :size="32" />

            <div class="flex-1-1-0 overflow-hidden">
              <div class="font-weight-medium text-truncate">{{ p.name }}</div>
              <div class="text-body-small text-medium-emphasis">{{ t(`participants.kinds.${p.kind}`) }}</div>
            </div>

            <v-btn
              :disabled="i === 0"
              :icon="mdiChevronUp"
              size="small"
              variant="text"
              @click="move(i, -1)"
            />

            <v-btn
              :icon="mdiDeleteOutline"
              size="small"
              :title="t('common.delete')"
              variant="text"
              @click="remove(p.id)"
            />
          </li>
        </TransitionGroup>

        <div v-if="participants.length === 0" class="pa-8 text-center text-medium-emphasis">
          <v-icon class="mb-2" color="primary" :icon="mdiAccountGroupOutline" size="40" />
          <div>{{ t('participants.empty') }}</div>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import type { ParticipantRow } from '@/lib/database.types'
  import { mdiAccountGroupOutline, mdiAccountPlusOutline, mdiChevronUp, mdiDeleteOutline, mdiPlus, mdiShuffleVariant } from '@mdi/js'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { addParticipants, removeParticipant, updateParticipant } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'
  import TeamAvatar from './TeamAvatar.vue'

  const props = defineProps<{ tournamentId: string, sport: string, participants: ParticipantRow[] }>()
  const { t } = useI18n()
  const toasts = useToasts()

  const kinds = computed(() => getSport(props.sport).participantKinds)
  const kindItems = computed(() => kinds.value.map(k => ({ value: k, title: t(`participants.kinds.${k}`) })))
  const kind = ref<ParticipantRow['kind']>(kinds.value[0] ?? 'player')
  const bulk = ref('')
  const busy = ref(false)

  async function add () {
    busy.value = true
    const names = bulk.value.split(/\r?\n|,/)
    const ok = await toasts.guard(() => addParticipants(props.tournamentId, names, kind.value, props.participants.length + 1).then(() => true))
    if (ok) {
      bulk.value = ''
    }
    busy.value = false
  }

  async function remove (id: string) {
    await toasts.guard(() => removeParticipant(id))
  }

  /** Seeds follow the list order; realtime brings the new order back to every screen. */
  async function persistOrder (ids: string[]) {
    await toasts.guard(() => Promise.all(ids.map((id, i) => updateParticipant(id, { seed: i + 1 }))))
  }

  async function move (index: number, delta: number) {
    const ids = props.participants.map(p => p.id)
    const [item] = ids.splice(index, 1)
    ids.splice(index + delta, 0, item!)
    await persistOrder(ids)
  }

  async function shuffleSeeds () {
    const ids = props.participants.map(p => p.id)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j]!, ids[i]!]
    }
    await persistOrder(ids)
  }
</script>

<style scoped>
  .plist__item:hover { background: rgba(var(--v-theme-on-surface), 0.04); }
  .plist-move { transition: transform 0.35s var(--t-ease); }
  .plist-enter-from, .plist-leave-to { opacity: 0; transform: translateX(-8px); }
  .plist-enter-active, .plist-leave-active { transition: all 0.25s var(--t-ease); }
</style>
