<template>
  <v-container class="py-6" fluid max-width="1100">
    <v-skeleton-loader v-if="state === 'loading'" class="rounded-xl" height="170" type="image" />

    <v-empty-state
      v-else-if="state === 'not_found'"
      :icon="mdiLockOutline"
      :text="t('join.notFoundText')"
      :title="t('join.notFound')"
    />

    <v-alert v-else-if="state === 'error'" class="mt-8" type="error" variant="tonal">{{ error }}</v-alert>

    <template v-if="info">
      <TournamentHeader compact :tournament="info.tournament">
        <template #actions>
          <v-btn class="t-glass-btn" :prepend-icon="mdiOpenInNew" :to="`/t/${slug}`" variant="flat">{{ t('join.viewTournament') }}</v-btn>
        </template>
      </TournamentHeader>

      <v-row class="mt-4">
        <v-col cols="12" md="8">
          <!-- Already registered -->
          <div v-if="view === 'entry' && entry" class="bg-surface border rounded-xl pa-5 pa-sm-7">
            <div class="d-flex align-start ga-4 mb-6">
              <v-avatar :color="entryLook.color" rounded="lg" size="52" variant="tonal"><v-icon :icon="entryLook.icon" size="28" /></v-avatar>

              <div>
                <h1 class="text-headline-small font-display font-weight-bold">{{ entryLook.title }}</h1>
                <p class="text-body-large text-medium-emphasis">{{ entryLook.text }}</p>
              </div>
            </div>

            <div class="d-flex align-center ga-3 pa-4 border rounded-lg mb-6">
              <TeamAvatar :names="[entry.name]" :size="40" />

              <div class="flex-1-1-0 overflow-hidden">
                <div class="text-title-medium font-weight-bold text-truncate">{{ entry.name }}</div>

                <div class="d-flex flex-wrap ga-1 mt-1">
                  <v-chip
                    v-for="m in entry.members"
                    :key="m.user_id"
                    :color="m.user_id === auth.user?.id ? 'primary' : undefined"
                    size="small"
                    variant="tonal"
                  >{{ m.display_name }}<template v-if="m.user_id === auth.user?.id">&nbsp;({{ t('join.you') }})</template></v-chip>
                </div>
              </div>

              <v-chip
                v-if="isTeam"
                class="tabular font-weight-bold"
                :color="entry.members.length < reg.min_members ? 'warning' : 'success'"
                variant="tonal"
              >{{ reg.max_members ? `${entry.members.length}/${reg.max_members}` : entry.members.length }}</v-chip>
            </div>

            <QrLink
              v-if="isTeam && entry.team_code && entry.status !== 'rejected' && !teamFull"
              class="mb-6"
              :hint="t('join.teamLinkHint')"
              :title="t('join.teamLinkTitle')"
              :url="joinUrl(slug, { team: entry.team_code })"
            />

            <v-expand-transition>
              <div v-if="editing" class="mb-4">
                <v-text-field v-model="form.name" class="mb-3" :label="isTeam ? t('join.teamName') : t('join.yourName')" />
                <v-text-field v-if="isTeam" v-model="form.displayName" class="mb-3" :label="t('join.yourName')" />
                <MetaFields v-if="showMeta" v-model:gamertag="form.gamertag" v-model:platform="form.platform" />
              </div>
            </v-expand-transition>

            <div class="d-flex flex-wrap ga-2">
              <template v-if="canChange">
                <v-btn
                  v-if="editing"
                  color="primary"
                  :loading="busy"
                  :prepend-icon="mdiCheck"
                  variant="flat"
                  @click="saveEdit"
                >{{ t('join.save') }}</v-btn>

                <v-btn v-else :prepend-icon="mdiPencilOutline" variant="tonal" @click="startEdit">{{ t('join.edit') }}</v-btn>
              </template>

              <v-btn :append-icon="mdiArrowRight" color="primary" :to="`/t/${slug}`" :variant="editing ? 'text' : 'flat'">{{ t('join.viewTournament') }}</v-btn>
              <v-spacer />

              <v-btn
                v-if="canChange"
                color="error"
                :prepend-icon="mdiLogoutVariant"
                variant="text"
                @click="confirmLeave = true"
              >{{ t('join.leave') }}</v-btn>
            </div>
          </div>

          <!-- Not signed in -->
          <div v-else-if="view === 'signin'" class="bg-surface border rounded-xl pa-5 pa-sm-7">
            <v-avatar
              class="mb-4"
              color="primary"
              rounded="lg"
              size="52"
              variant="tonal"
            ><v-icon :icon="mdiAccountCircleOutline" size="28" /></v-avatar>

            <h1 class="text-headline-small font-display font-weight-bold mb-1">{{ invitedTeam ? t('join.invitedToTeam', { team: invitedTeam.name }) : t('join.title') }}</h1>
            <p class="text-body-large text-medium-emphasis mb-6">{{ t('join.signInText') }}</p>

            <div class="d-flex flex-wrap ga-3">
              <v-btn
                color="primary"
                :prepend-icon="mdiAccountPlusOutline"
                size="large"
                :to="{ path: '/auth/sign-in', query: { redirect: route.fullPath, signup: '1' } }"
                variant="flat"
              >{{ t('join.createAccount') }}</v-btn>

              <v-btn size="large" :to="{ path: '/auth/sign-in', query: { redirect: route.fullPath } }" variant="tonal">{{ t('join.signIn') }}</v-btn>
            </div>
          </div>

          <!-- Registration closed -->
          <div v-else-if="view === 'closed'" class="bg-surface border rounded-xl pa-5 pa-sm-7 text-center">
            <v-avatar
              class="mb-4"
              color="grey"
              rounded="lg"
              size="52"
              variant="tonal"
            ><v-icon :icon="mdiDoorClosedLock" size="28" /></v-avatar>

            <h1 class="text-headline-small font-display font-weight-bold mb-1">{{ t('join.closedTitle') }}</h1>
            <p class="text-body-large text-medium-emphasis mb-6">{{ t('join.closedText') }}</p>
            <v-btn :append-icon="mdiArrowRight" color="primary" :to="`/t/${slug}`" variant="flat">{{ t('join.viewTournament') }}</v-btn>
          </div>

          <!-- Invite code needed -->
          <div v-else-if="view === 'code'" class="bg-surface border rounded-xl pa-5 pa-sm-7">
            <v-avatar
              class="mb-4"
              color="primary"
              rounded="lg"
              size="52"
              variant="tonal"
            ><v-icon :icon="mdiTicketConfirmationOutline" size="28" /></v-avatar>

            <h1 class="text-headline-small font-display font-weight-bold mb-1">{{ t('join.codeTitle') }}</h1>
            <p class="text-body-large text-medium-emphasis mb-6">{{ t('join.codeText') }}</p>

            <v-form class="d-flex flex-wrap ga-3" @submit.prevent="applyCode">
              <v-sheet class="flex-grow-1 bg-transparent" min-width="220">
                <v-text-field
                  v-model="codeInput"
                  autocapitalize="characters"
                  autocomplete="off"
                  :error-messages="info.reason === 'invalid_code' ? t('registration.errors.invalid_code') : undefined"
                  :label="t('join.code')"
                />
              </v-sheet>

              <v-btn
                color="primary"
                :disabled="!codeInput.trim()"
                height="48"
                type="submit"
                variant="flat"
              >{{ t('join.continue') }}</v-btn>
            </v-form>
          </div>

          <!-- Invited to a team -->
          <div v-else-if="view === 'team' && invitedTeam" class="bg-surface border rounded-xl pa-5 pa-sm-7">
            <v-avatar
              class="mb-4"
              color="primary"
              rounded="lg"
              size="52"
              variant="tonal"
            ><v-icon :icon="mdiAccountGroupOutline" size="28" /></v-avatar>

            <h1 class="text-headline-small font-display font-weight-bold mb-1">{{ t('join.invitedToTeam', { team: invitedTeam.name }) }}</h1>
            <p class="text-body-large text-medium-emphasis mb-4">{{ t('join.teamInviteText') }}</p>

            <div class="d-flex flex-wrap align-center ga-1 mb-6">
              <v-chip v-for="name in invitedTeam.members" :key="name" size="small" variant="tonal">{{ name }}</v-chip>

              <v-chip
                class="tabular font-weight-bold"
                :color="invitedFull ? 'error' : 'success'"
                size="small"
                variant="flat"
              >{{ invitedTeam.max_members ? `${invitedTeam.members.length}/${invitedTeam.max_members}` : invitedTeam.members.length }}</v-chip>
            </div>

            <v-alert v-if="invitedTeam.status === 'rejected'" class="mb-4" type="error" variant="tonal">{{ t('registration.errors.team_rejected') }}</v-alert>
            <v-alert v-else-if="invitedFull" class="mb-4" type="warning" variant="tonal">{{ t('registration.errors.team_full') }}</v-alert>

            <template v-else>
              <v-text-field v-model="form.displayName" class="mb-4" :label="t('join.yourName')" />

              <v-btn
                color="primary"
                :loading="busy"
                :prepend-icon="mdiAccountPlusOutline"
                size="large"
                variant="flat"
                @click="run(() => joinTeam({ teamCode, displayName: form.displayName }))"
              >{{ t('join.joinTeam', { team: invitedTeam.name }) }}</v-btn>
            </template>
          </div>

          <!-- Join -->
          <div v-else-if="view === 'join'" class="bg-surface border rounded-xl pa-5 pa-sm-7">
            <h1 class="text-headline-small font-display font-weight-bold mb-1">{{ t('join.title') }}</h1>
            <p class="text-body-large text-medium-emphasis mb-6">{{ isTeam ? t('join.teamText') : t('join.soloText') }}</p>

            <v-alert
              v-if="reg.require_approval"
              class="mb-4"
              density="compact"
              :icon="mdiAccountClockOutline"
              variant="tonal"
            >{{ t('join.approvalNote') }}</v-alert>

            <template v-if="!isTeam">
              <v-alert v-if="reg.full" type="warning" variant="tonal">{{ t('registration.errors.full') }}</v-alert>

              <template v-else>
                <v-text-field v-model="form.name" class="mb-3" :label="t('join.yourName')" />
                <MetaFields v-if="showMeta" v-model:gamertag="form.gamertag" v-model:platform="form.platform" />

                <v-btn
                  class="mt-2"
                  color="primary"
                  :loading="busy"
                  :prepend-icon="mdiAccountPlusOutline"
                  size="large"
                  variant="flat"
                  @click="run(() => joinTournament(slug, { code, name: form.name, meta: meta() }))"
                >{{ t('join.joinButton') }}</v-btn>
              </template>
            </template>

            <template v-else>
              <v-btn-toggle
                v-if="teams.length > 0"
                v-model="teamMode"
                class="t-segmented bg-surface border rounded-lg pa-1 mb-5"
                color="primary"
                density="comfortable"
                mandatory
                variant="text"
              >
                <v-btn :prepend-icon="mdiPlus" value="create">{{ t('join.createTeam') }}</v-btn>
                <v-btn :prepend-icon="mdiAccountMultiplePlusOutline" value="pick">{{ t('join.pickTeam') }}</v-btn>
              </v-btn-toggle>

              <template v-if="teamMode === 'create'">
                <v-alert v-if="reg.full" type="warning" variant="tonal">{{ t('registration.errors.full') }}</v-alert>

                <template v-else>
                  <v-text-field v-model="form.name" class="mb-3" :label="t('join.teamName')" />
                  <v-text-field v-model="form.displayName" class="mb-3" :label="t('join.yourName')" />

                  <v-btn
                    color="primary"
                    :disabled="!form.name.trim()"
                    :loading="busy"
                    :prepend-icon="mdiAccountGroupOutline"
                    size="large"
                    variant="flat"
                    @click="run(() => createTeam(slug, { teamName: form.name, code, displayName: form.displayName }))"
                  >{{ t('join.createTeamButton') }}</v-btn>

                  <p class="text-body-medium text-medium-emphasis mt-4">{{ t('join.createTeamHint') }}</p>
                </template>
              </template>

              <template v-else>
                <v-text-field v-model="form.displayName" class="mb-3" :label="t('join.yourName')" />

                <div v-for="team in teams" :key="team.participant_id" class="d-flex align-center ga-3 py-3 border-t">
                  <TeamAvatar :names="[team.name]" :size="36" />

                  <div class="flex-1-1-0 overflow-hidden">
                    <div class="font-weight-bold text-truncate">{{ team.name }}</div>
                    <div class="text-body-small text-medium-emphasis tabular">{{ reg.max_members ? `${team.members}/${reg.max_members}` : team.members }}</div>
                  </div>

                  <v-btn
                    color="primary"
                    :loading="busy"
                    variant="tonal"
                    @click="run(() => joinTeam({ participantId: team.participant_id, code, displayName: form.displayName }))"
                  >{{ t('join.joinShort') }}</v-btn>
                </div>
              </template>
            </template>
          </div>
        </v-col>

        <!-- Facts -->
        <v-col cols="12" md="4">
          <div class="bg-surface border rounded-xl pa-5">
            <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary mb-3">{{ t('join.facts') }}</div>

            <div v-for="fact in facts" :key="fact.text" class="d-flex align-center ga-3 py-2">
              <v-avatar color="primary" rounded="lg" size="36" variant="tonal"><v-icon :icon="fact.icon" size="20" /></v-avatar>
              <span class="text-body-medium">{{ fact.text }}</span>
            </div>
          </div>
        </v-col>
      </v-row>

      <v-dialog v-model="confirmLeave" max-width="420">
        <v-card class="pa-6">
          <div class="text-title-large font-weight-bold mb-2">{{ t('join.leaveTitle') }}</div>
          <p class="text-body-medium text-medium-emphasis mb-6">{{ isTeam && entry && entry.members.length > 1 ? t('join.leaveTeamText') : t('join.leaveText') }}</p>

          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="confirmLeave = false">{{ t('common.cancel') }}</v-btn>
            <v-btn color="error" :loading="busy" variant="flat" @click="leave">{{ t('join.leave') }}</v-btn>
          </div>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
</template>

<script setup lang="ts">
  import type { JoinInfo, TeamInvite } from '@/lib/database.types'
  import type { EntryMeta } from '@/services/registration'
  import type { RealtimeChannel } from '@supabase/supabase-js'
  import {
    mdiAccountCircleOutline,
    mdiAccountClockOutline,
    mdiAccountGroupOutline,
    mdiAccountMultiplePlusOutline,
    mdiAccountPlusOutline,
    mdiAlertCircleOutline,
    mdiArrowRight,
    mdiCheck,
    mdiCheckDecagramOutline,
    mdiCloseCircleOutline,
    mdiDoorClosedLock,
    mdiDoorOpen,
    mdiLockOutline,
    mdiLogoutVariant,
    mdiOpenInNew,
    mdiPencilOutline,
    mdiPlus,
    mdiTicketConfirmationOutline,
    mdiTimerSandEmpty,
  } from '@mdi/js'
  import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import MetaFields from '@/components/MetaFields.vue'
  import QrLink from '@/components/QrLink.vue'
  import TeamAvatar from '@/components/TeamAvatar.vue'
  import TournamentHeader from '@/components/TournamentHeader.vue'
  import { isFull, joinUrl } from '@/lib/registration'
  import { supabase } from '@/lib/supabase'
  import {
    createTeam,
    getJoinInfo,
    getTeamInvite,
    joinTeam,
    joinTournament,
    leaveEntry,
    myDisplayName,
    updateMyEntry,
  } from '@/services/registration'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  const { t } = useI18n()
  const route = useRoute('/t/[slug]/join')
  const router = useRouter()
  const auth = useAuthStore()
  const toasts = useToasts()

  const slug = computed(() => route.params.slug)
  const queryValue = (key: string) => typeof route.query[key] === 'string' ? route.query[key].trim().toUpperCase() : ''
  const code = computed(() => queryValue('code'))
  const teamCode = computed(() => queryValue('team'))

  const state = ref<'loading' | 'ready' | 'not_found' | 'error'>('loading')
  const error = ref<string | null>(null)
  const info = ref<JoinInfo | null>(null)
  const invitedTeam = ref<TeamInvite | null>(null)
  const busy = ref(false)
  const editing = ref(false)
  const confirmLeave = ref(false)
  const codeInput = ref(code.value)
  const teamMode = ref<'create' | 'pick'>('create')
  const form = reactive({ name: '', displayName: '', gamertag: '', platform: null as string | null })

  const reg = computed(() => info.value!.registration)
  const entry = computed(() => info.value?.my_entry ?? null)
  const isTeam = computed(() => info.value?.registration.entry_kind !== 'player')
  const showMeta = computed(() => !isTeam.value && info.value?.tournament.mode !== 'physical')
  const teams = computed(() => info.value?.teams ?? [])
  const bounds = computed(() => ({ min: reg.value.min_members, max: reg.value.max_members }))
  const teamFull = computed(() => !!entry.value && isFull(entry.value.members.length, bounds.value))
  const invitedFull = computed(() => !!invitedTeam.value && isFull(invitedTeam.value.members.length, { min: invitedTeam.value.min_members, max: invitedTeam.value.max_members }))
  const canChange = computed(() => !!entry.value && entry.value.status !== 'rejected'
    && (info.value?.tournament.status === 'draft' || info.value?.tournament.status === 'registration'))

  /** Which card to show. A team link skips the tournament invite code. */
  const view = computed(() => {
    const i = info.value
    if (!i) {
      return null
    }
    if (i.my_entry) {
      return 'entry'
    }
    if (!auth.isSignedIn) {
      return 'signin'
    }
    if (i.reason === 'registration_closed') {
      return 'closed'
    }
    if (invitedTeam.value) {
      return 'team'
    }
    return i.reason ? 'code' : 'join'
  })

  const entryLook = computed(() => {
    const e = entry.value!
    const missing = reg.value.min_members - e.members.length
    if (e.status === 'rejected') {
      return { color: 'error', icon: mdiCloseCircleOutline, title: t('join.rejectedTitle'), text: t('join.rejectedText') }
    }
    if (e.status === 'pending') {
      return { color: 'accent', icon: mdiTimerSandEmpty, title: t('join.pendingTitle'), text: t('join.pendingText') }
    }
    if (isTeam.value && missing > 0) {
      return { color: 'warning', icon: mdiAlertCircleOutline, title: t('join.incompleteTitle'), text: t('join.incompleteText', { n: missing }, missing) }
    }
    return { color: 'success', icon: mdiCheckDecagramOutline, title: t('join.inTitle'), text: t('join.inText') }
  })

  function kindFact () {
    const r = reg.value
    if (r.entry_kind === 'player') {
      return t('join.factSolo')
    }
    if (r.entry_kind === 'pair') {
      return t('join.factPair')
    }
    return r.max_members ? t('join.factTeam', { min: r.min_members, max: r.max_members }) : t('join.factTeamOpen', { min: r.min_members })
  }

  const facts = computed(() => {
    const r = reg.value
    const list = [
      { icon: r.entry_kind === 'player' ? mdiAccountCircleOutline : mdiAccountGroupOutline, text: kindFact() },
      { icon: mdiCheck, text: r.max_participants ? t('join.factEntriesOf', { n: r.entries, max: r.max_participants }) : t('join.factEntries', { n: r.entries }, r.entries) },
      {
        icon: info.value!.reason === 'registration_closed' ? mdiDoorClosedLock : mdiDoorOpen,
        text: info.value!.reason === 'registration_closed' ? t('join.closedTitle') : t('registration.statusOpen'),
      },
    ]
    if (r.require_approval) {
      list.push({ icon: mdiAccountClockOutline, text: t('join.approvalNote') })
    }
    return list
  })

  function meta (): EntryMeta {
    return { ...(form.gamertag.trim() ? { gamertag: form.gamertag.trim() } : {}), ...(form.platform ? { platform: form.platform } : {}) }
  }

  async function load () {
    await auth.init()
    try {
      const [i, team] = await Promise.all([
        getJoinInfo(slug.value, code.value),
        teamCode.value ? getTeamInvite(teamCode.value) : null,
      ])
      info.value = i
      invitedTeam.value = team?.tournament_slug === slug.value ? team : null
      state.value = i ? 'ready' : 'not_found'
      if (i) {
        document.title = `${i.tournament.name} · ${t('join.title')} · Tournue`
      }
    } catch (error_) {
      error.value = error_ instanceof Error ? error_.message : String(error_)
      state.value = 'error'
    }
  }

  // Prefill names once we know who is signed in
  watch(() => auth.user?.id, async uid => {
    if (uid) {
      const name = await myDisplayName(uid).catch(() => '')
      form.displayName ||= name
      if (!isTeam.value) {
        form.name ||= name
      }
    }
  }, { immediate: true })

  watch([slug, code, teamCode, () => auth.user?.id], load, { immediate: true })

  // Live: approval, teammates joining or leaving
  let channel: RealtimeChannel | null = null
  watch(() => entry.value?.participant_id, async pid => {
    if (channel) {
      await supabase.removeChannel(channel)
      channel = null
    }
    if (pid) {
      channel = supabase.channel(`entry:${pid}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `id=eq.${pid}` }, () => void load())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'participant_members', filter: `participant_id=eq.${pid}` }, () => void load())
        .subscribe()
    }
  })
  onScopeDispose(() => {
    if (channel) {
      void supabase.removeChannel(channel)
    }
  })

  async function run (action: () => Promise<unknown>) {
    busy.value = true
    const ok = await toasts.guard(() => action().then(() => true), t('join.joined'))
    busy.value = false
    if (ok) {
      // the team link has done its job; keep the URL clean
      if (teamCode.value) {
        await router.replace({ query: {} })
      }
      await load()
    }
  }

  async function applyCode () {
    await router.replace({ query: { ...route.query, code: codeInput.value.trim().toUpperCase() } })
  }

  function startEdit () {
    const e = entry.value!
    form.name = e.name
    form.displayName = e.members.find(m => m.user_id === auth.user?.id)?.display_name ?? form.displayName
    editing.value = true
  }

  async function saveEdit () {
    busy.value = true
    const ok = await toasts.guard(() => updateMyEntry(entry.value!.participant_id, {
      name: form.name,
      displayName: isTeam.value ? form.displayName : form.name,
      meta: showMeta.value ? meta() : undefined,
    }).then(() => true), t('join.saved'))
    busy.value = false
    if (ok) {
      editing.value = false
      await load()
    }
  }

  async function leave () {
    busy.value = true
    const ok = await toasts.guard(() => leaveEntry(info.value!.tournament.id).then(() => true), t('join.left'))
    busy.value = false
    confirmLeave.value = false
    if (ok) {
      await load()
    }
  }
</script>
