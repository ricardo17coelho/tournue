<template>
  <div class="bg-surface border rounded-xl pa-5 pa-sm-6">
    <div class="d-flex align-center ga-3 mb-5">
      <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiLinkVariant" /></v-avatar>

      <div>
        <div class="text-title-large font-weight-bold">{{ t('registration.links') }}</div>
        <div class="text-body-medium text-medium-emphasis">{{ t('registration.linkHint') }}</div>
      </div>
    </div>

    <div v-if="tournament.registration_mode === 'closed'" class="pa-6 text-center text-medium-emphasis border border-dashed rounded-lg">
      <v-icon class="mb-2" color="primary" :icon="mdiLockOutline" size="36" />
      <div>{{ t('registration.closedHint') }}</div>
    </div>

    <QrLink v-else-if="tournament.registration_mode === 'open'" :url="joinUrl(tournament.slug)" />

    <template v-else>
      <QrLink
        v-if="featured"
        class="mb-6"
        :eyebrow="t('registration.newestInvite')"
        :url="joinUrl(tournament.slug, { code: featured.code })"
      />

      <div class="d-flex flex-wrap align-center ga-2 mb-3">
        <div class="text-title-small font-weight-bold flex-grow-1">{{ t('registration.invites') }}</div>
      </div>

      <p class="text-body-medium text-medium-emphasis mb-4">{{ t('registration.invitesHint') }}</p>

      <v-row class="mb-2" dense>
        <v-col cols="12" sm="4">
          <v-number-input
            v-model="maxUses"
            clearable
            density="compact"
            :label="t('registration.maxUses')"
            :min="1"
            persistent-placeholder
            :placeholder="t('registration.noLimit')"
          />
        </v-col>

        <v-col cols="12" sm="4">
          <v-select v-model="expiry" density="compact" :items="EXPIRY" :label="t('registration.expires')" />
        </v-col>

        <v-col class="d-flex align-start" cols="12" sm="4">
          <v-btn
            block
            color="primary"
            height="40"
            :loading="busy"
            :prepend-icon="mdiPlus"
            variant="flat"
            @click="create"
          >{{ t('registration.newInvite') }}</v-btn>
        </v-col>
      </v-row>

      <div v-if="invites.length === 0" class="pa-6 text-center text-medium-emphasis border border-dashed rounded-lg">
        {{ t('registration.noInvites') }}
      </div>

      <div v-for="inv in sorted" :key="inv.id" class="d-flex flex-wrap align-center ga-3 py-3 border-t">
        <div class="flex-grow-1">
          <div class="d-flex align-center ga-2">
            <span class="text-title-medium font-weight-bold tabular t-code" :class="{ 'text-disabled': stateOf(inv) !== 'active' }">{{ inv.code }}</span>

            <v-chip :color="STATE_COLOR[stateOf(inv)]" size="x-small" variant="tonal">{{ t(`registration.inviteStates.${stateOf(inv)}`) }}</v-chip>
          </div>

          <div class="text-body-small text-medium-emphasis">
            {{ inv.max_uses ? t('registration.usedOf', { uses: inv.uses, max: inv.max_uses }) : t('registration.used', { uses: inv.uses }) }}
            <template v-if="inv.expires_at"> · {{ t('registration.expiresOn', { date: d(new Date(inv.expires_at), 'short') }) }}</template>
          </div>
        </div>

        <div class="d-flex ga-1">
          <v-btn
            :disabled="stateOf(inv) !== 'active'"
            :icon="mdiContentCopy"
            size="small"
            :title="t('registration.copyLink')"
            variant="text"
            @click="copy(inv.code)"
          />

          <v-btn
            :disabled="stateOf(inv) !== 'active'"
            :icon="mdiQrcode"
            size="small"
            :title="t('registration.showQr')"
            variant="text"
            @click="qr = inv.code"
          />

          <v-btn
            :icon="inv.revoked ? mdiRestore : mdiCancel"
            size="small"
            :title="inv.revoked ? t('registration.restore') : t('registration.revoke')"
            variant="text"
            @click="toasts.guard(() => updateInvite(inv.id, { revoked: !inv.revoked }))"
          />

          <v-btn
            :icon="mdiDeleteOutline"
            size="small"
            :title="t('common.delete')"
            variant="text"
            @click="toasts.guard(() => deleteInvite(inv.id))"
          />
        </div>
      </div>
    </template>

    <v-dialog max-width="380" :model-value="!!qr" @update:model-value="qr = null">
      <v-card class="pa-6 text-center">
        <div class="d-flex justify-center mb-4">
          <div class="d-flex pa-3 bg-white rounded-xl elevation-4">
            <QrcodeVue level="M" :size="260" :value="qr ? joinUrl(tournament.slug, { code: qr }) : ''" />
          </div>
        </div>

        <div class="text-headline-small font-weight-bold tabular t-code">{{ qr }}</div>
        <div class="text-body-medium text-medium-emphasis mb-4">{{ tournament.name }}</div>
        <v-btn variant="tonal" @click="qr = null">{{ t('common.close') }}</v-btn>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
  import type { TournamentInviteRow, TournamentRow } from '@/lib/database.types'
  import type { InviteState } from '@/lib/registration'
  import { mdiCancel, mdiContentCopy, mdiDeleteOutline, mdiLinkVariant, mdiLockOutline, mdiPlus, mdiQrcode, mdiRestore } from '@mdi/js'
  import QrcodeVue from 'qrcode.vue'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { inviteState, joinUrl } from '@/lib/registration'
  import { createInvite, deleteInvite, updateInvite } from '@/services/registration'
  import { useToasts } from '@/stores/toasts'
  import QrLink from './QrLink.vue'

  const props = defineProps<{ tournament: TournamentRow, invites: TournamentInviteRow[] }>()
  const { t, d } = useI18n()
  const toasts = useToasts()

  const STATE_COLOR: Record<InviteState, string> = { active: 'success', revoked: 'grey', expired: 'warning', used_up: 'warning' }
  const DAY = 24 * 60 * 60 * 1000
  const EXPIRY = computed(() => [
    { value: 0, title: t('registration.expiry.never') },
    { value: 1, title: t('registration.expiry.day') },
    { value: 7, title: t('registration.expiry.week') },
    { value: 30, title: t('registration.expiry.month') },
  ])

  const maxUses = ref<number | null>(null)
  const expiry = ref(0)
  const busy = ref(false)
  const qr = ref<string | null>(null)

  const stateOf = (inv: TournamentInviteRow) => inviteState(inv)
  const sorted = computed(() => props.invites.toSorted((a, b) => b.created_at.localeCompare(a.created_at)))
  const featured = computed(() => sorted.value.find(inv => stateOf(inv) === 'active'))

  async function create () {
    busy.value = true
    await toasts.guard(() => createInvite(props.tournament.id, {
      maxUses: maxUses.value,
      expiresAt: expiry.value ? new Date(Date.now() + expiry.value * DAY).toISOString() : null,
    }))
    busy.value = false
  }

  async function copy (code: string) {
    await navigator.clipboard.writeText(joinUrl(props.tournament.slug, { code }))
    toasts.success(t('registration.linkCopied'))
  }
</script>

<style scoped>
  .t-code { letter-spacing: 0.12em; }
</style>
