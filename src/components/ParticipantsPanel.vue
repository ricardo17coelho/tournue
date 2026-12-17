<template>
  <v-row>
    <v-col cols="12" md="5">
      <div v-if="tournament.require_account" class="bg-surface border rounded-xl pa-5 pa-sm-6">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiAccountLockOutline" /></v-avatar>
          <div class="text-title-large font-weight-bold">{{ t('registration.requireAccount') }}</div>
        </div>

        <p class="text-body-medium text-medium-emphasis mb-4">{{ t('registration.accountsOnly') }}</p>
        <v-btn color="primary" :prepend-icon="mdiClipboardAccountOutline" variant="tonal" @click="emit('registration')">{{ t('registration.goToRegistration') }}</v-btn>
      </div>

      <div v-else class="bg-surface border rounded-xl pa-5 pa-sm-6">
        <div class="d-flex align-center ga-3 mb-5">
          <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiAccountPlusOutline" /></v-avatar>
          <div class="text-title-large font-weight-bold">{{ t('participants.add') }}</div>
        </div>

        <v-btn-toggle
          v-if="kindItems.length > 1"
          v-model="kind"
          class="t-segmented bg-surface border rounded-lg pa-1 mb-4"
          color="primary"
          density="comfortable"
          mandatory
          variant="text"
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
      <PendingEntries
        v-if="pending.length > 0 || rejected.length > 0"
        :bounds="live.bounds.value"
        :members-of="live.membersOf.value"
        :pending="pending"
        :rejected="rejected"
      />

      <div class="bg-surface border rounded-xl">
        <div class="d-flex align-center pa-4 pb-2">
          <div class="text-title-large font-weight-bold">{{ t('participants.title', { n: confirmed.length }) }}</div>
          <v-spacer />

          <v-btn
            :disabled="confirmed.length < 2"
            :prepend-icon="mdiShuffleVariant"
            size="small"
            variant="tonal"
            @click="shuffleSeeds"
          >
            {{ t('participants.shuffle') }}
          </v-btn>
        </div>

        <TransitionGroup class="pa-2 pt-1 ma-0" name="plist" tag="ol">
          <li v-for="(p, i) in confirmed" :key="p.id" class="plist__item d-flex align-center ga-3 pa-2 rounded-lg">
            <v-avatar class="tabular text-label-medium font-weight-bold text-disabled" size="26">{{ i + 1 }}</v-avatar>
            <TeamAvatar :names="[p.name]" :size="32" :urls="[p.avatar_url]" />

            <div class="flex-1-1-0 overflow-hidden">
              <div class="d-flex align-center ga-2">
                <span class="font-weight-medium text-truncate">{{ p.name }}</span>

                <v-chip
                  v-if="live.stateOf(p) === 'incomplete'"
                  color="warning"
                  size="x-small"
                  variant="tonal"
                >{{ t('registration.states.incomplete') }}</v-chip>
              </div>

              <EntryMembers
                :bounds="live.bounds.value"
                :fallback="t(`participants.kinds.${p.kind}`)"
                :members="membersOf(p.id)"
              />
            </div>

            <v-menu v-if="membersOf(p.id).length > 0" location="bottom end">
              <template #activator="{ props: menu }">
                <v-btn
                  v-bind="menu"
                  :icon="mdiAccountMultipleOutline"
                  size="small"
                  :title="t('registration.manageMembers')"
                  variant="text"
                />
              </template>

              <v-list density="compact" min-width="240">
                <v-list-item
                  v-if="live.teamCodeOf.value.get(p.id)"
                  :prepend-icon="mdiLinkVariant"
                  :title="t('registration.copyTeamLink')"
                  @click="copyTeamLink(live.teamCodeOf.value.get(p.id)!)"
                />

                <template v-for="m in membersOf(p.id)" :key="m.user_id">
                  <v-list-subheader>{{ m.display_name }}</v-list-subheader>

                  <v-menu v-if="targets(p).length > 0" location="end" open-on-hover>
                    <template #activator="{ props: sub }">
                      <v-list-item v-bind="sub" :append-icon="mdiChevronRight" :prepend-icon="mdiAccountArrowRight" :title="t('registration.moveTo')" />
                    </template>

                    <v-list density="compact">
                      <v-list-item
                        v-for="target in targets(p)"
                        :key="target.id"
                        :title="target.name"
                        @click="move(p.id, target.id, m.user_id)"
                      />
                    </v-list>
                  </v-menu>

                  <v-list-item
                    base-color="error"
                    :prepend-icon="mdiAccountRemoveOutline"
                    :subtitle="membersOf(p.id).length === 1 ? t('registration.removeLast') : undefined"
                    :title="t('registration.removePlayer')"
                    @click="removePlayer(p.id, m.user_id)"
                  />
                </template>
              </v-list>
            </v-menu>

            <v-btn
              :disabled="i === 0"
              :icon="mdiChevronUp"
              size="small"
              variant="text"
              @click="moveSeed(i, -1)"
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

        <div v-if="confirmed.length === 0" class="pa-8 text-center text-medium-emphasis">
          <v-icon class="mb-2" color="primary" :icon="mdiAccountGroupOutline" size="40" />
          <div>{{ t('participants.empty') }}</div>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import type { LiveTournament } from '@/composables/useLiveTournament'
  import type { ParticipantRow, TournamentRow } from '@/lib/database.types'
  import {
    mdiAccountArrowRight,
    mdiAccountGroupOutline,
    mdiAccountLockOutline,
    mdiAccountMultipleOutline,
    mdiAccountPlusOutline,
    mdiAccountRemoveOutline,
    mdiChevronRight,
    mdiChevronUp,
    mdiClipboardAccountOutline,
    mdiDeleteOutline,
    mdiLinkVariant,
    mdiPlus,
    mdiShuffleVariant,
  } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { isFull, joinUrl } from '@/lib/registration'
  import { moveMember, removeMember } from '@/services/registration'
  import { addParticipants, removeParticipant, updateParticipant } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'
  import EntryMembers from './EntryMembers.vue'
  import PendingEntries from './PendingEntries.vue'
  import TeamAvatar from './TeamAvatar.vue'

  const props = defineProps<{ tournament: TournamentRow, live: LiveTournament }>()
  const emit = defineEmits<{ registration: [] }>()
  const { t } = useI18n()
  const toasts = useToasts()

  const kinds = computed(() => getSport(props.tournament.sport).participantKinds)
  const kindItems = computed(() => kinds.value.map(k => ({ value: k, title: t(`participants.kinds.${k}`) })))
  const kind = ref<ParticipantRow['kind']>(props.tournament.entry_kind)
  watch(() => props.tournament.entry_kind, k => {
    kind.value = k
  })
  const bulk = ref('')
  const busy = ref(false)

  const seeded = computed(() => props.live.seeded.value)
  const confirmed = computed(() => seeded.value.filter(p => p.registration_status === 'confirmed'))
  const pending = computed(() => seeded.value.filter(p => p.registration_status === 'pending'))
  const rejected = computed(() => seeded.value.filter(p => p.registration_status === 'rejected'))
  const membersOf = (id: string) => props.live.membersOf.value.get(id) ?? []

  /** Other account entries with a free spot. */
  function targets (from: ParticipantRow) {
    return seeded.value.filter(p => p.id !== from.id
      && p.registration_status !== 'rejected'
      && membersOf(p.id).length > 0
      && !isFull(membersOf(p.id).length, props.live.bounds.value))
  }

  async function add () {
    busy.value = true
    const names = bulk.value.split(/\r?\n|,/)
    const ok = await toasts.guard(() => addParticipants(props.tournament.id, names, kind.value, seeded.value.length + 1).then(() => true))
    if (ok) {
      bulk.value = ''
    }
    busy.value = false
  }

  async function remove (id: string) {
    await toasts.guard(() => removeParticipant(id))
  }

  async function move (from: string, to: string, userId: string) {
    await toasts.guard(() => moveMember(from, to, userId, membersOf(from).length))
  }

  async function removePlayer (participantId: string, userId: string) {
    await toasts.guard(() => removeMember(participantId, userId, membersOf(participantId).length))
  }

  async function copyTeamLink (code: string) {
    await navigator.clipboard.writeText(joinUrl(props.tournament.slug, { team: code }))
    toasts.success(t('registration.linkCopied'))
  }

  /** Seeds follow the list order; realtime brings the new order back to every screen. */
  async function persistOrder (ids: string[]) {
    await toasts.guard(() => Promise.all(ids.map((id, i) => updateParticipant(id, { seed: i + 1 }))))
  }

  async function moveSeed (index: number, delta: number) {
    const ids = confirmed.value.map(p => p.id)
    const [item] = ids.splice(index, 1)
    ids.splice(index + delta, 0, item!)
    await persistOrder(ids)
  }

  async function shuffleSeeds () {
    const ids = confirmed.value.map(p => p.id)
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
