<template>
  <v-row>
    <v-col cols="12" md="5">
      <v-card :title="t('participants.add')" variant="outlined">
        <v-card-text>
          <v-select v-model="kind" :items="kindItems" :label="t('participants.kind')" />

          <v-textarea
            v-model="bulk"
            auto-grow
            :hint="t('participants.bulkHint')"
            :label="t('participants.names')"
            persistent-hint
            rows="5"
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            color="primary"
            :disabled="!bulk.trim()"
            :loading="busy"
            variant="flat"
            @click="add"
          >
            {{ t('participants.addButton') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-col>

    <v-col cols="12" md="7">
      <v-card variant="outlined">
        <v-card-title class="d-flex align-center">
          {{ t('participants.title', { n: participants.length }) }}
          <v-spacer />

          <v-btn
            :disabled="participants.length < 2"
            :prepend-icon="mdiShuffleVariant"
            size="small"
            variant="text"
            @click="shuffleSeeds"
          >
            {{ t('participants.shuffle') }}
          </v-btn>
        </v-card-title>

        <v-list density="compact">
          <v-list-item v-for="(p, i) in participants" :key="p.id">
            <template #prepend>
              <span class="text-medium-emphasis tabular mr-3" style="width: 2ch">{{ i + 1 }}</span>
            </template>

            <v-list-item-title>{{ p.name }}</v-list-item-title>
            <v-list-item-subtitle>{{ t(`participants.kinds.${p.kind}`) }}</v-list-item-subtitle>

            <template #append>
              <v-btn
                :disabled="i === 0"
                :icon="mdiArrowUp"
                size="small"
                variant="text"
                @click="move(i, -1)"
              />

              <v-btn :icon="mdiDelete" size="small" variant="text" @click="remove(p.id)" />
            </template>
          </v-list-item>

          <v-list-item v-if="participants.length === 0" class="text-medium-emphasis">{{ t('participants.empty') }}</v-list-item>
        </v-list>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import type { ParticipantRow } from '@/lib/database.types'
  import { mdiArrowUp, mdiDelete, mdiShuffleVariant } from '@mdi/js'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { addParticipants, removeParticipant, updateParticipant } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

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
