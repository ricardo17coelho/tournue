<template>
  <v-container class="py-8" max-width="720">
    <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('nav.account') }}</div>
    <h1 class="text-headline-large font-display font-weight-bold mb-6">{{ t('profile.title') }}</h1>

    <v-skeleton-loader v-if="loading" class="rounded-xl" type="article" />

    <div v-else class="bg-surface border rounded-xl pa-5 pa-sm-7">
      <div class="d-flex align-center ga-4 mb-6">
        <button
          :aria-label="t(avatarUrl ? 'profile.changePhoto' : 'profile.uploadPhoto')"
          class="flex-shrink-0 rounded-circle cursor-pointer border-0 bg-transparent pa-0 d-flex"
          :disabled="avatarBusy"
          type="button"
          @click="fileInput?.click()"
        >
          <UserAvatar :name="name" :size="72" :url="avatarUrl" />
        </button>

        <div class="flex-1-1-0 overflow-hidden">
          <div class="text-title-large font-weight-bold text-truncate">{{ name.trim() || '—' }}</div>
          <div class="text-body-medium text-medium-emphasis text-truncate">{{ auth.user?.email }}</div>

          <div class="d-flex flex-wrap ga-2 mt-2">
            <v-btn
              :loading="avatarBusy"
              :prepend-icon="mdiCameraOutline"
              size="small"
              variant="tonal"
              @click="fileInput?.click()"
            >{{ t(avatarUrl ? 'profile.changePhoto' : 'profile.uploadPhoto') }}</v-btn>

            <v-btn
              v-if="avatarUrl"
              color="error"
              :disabled="avatarBusy"
              :prepend-icon="mdiDeleteOutline"
              size="small"
              variant="text"
              @click="deletePhoto"
            >{{ t('profile.removePhoto') }}</v-btn>
          </div>

          <input
            ref="fileInput"
            accept="image/png,image/jpeg,image/webp"
            class="d-none"
            type="file"
            @change="pickPhoto"
          >
        </div>
      </div>

      <v-form @submit.prevent="save">
        <v-text-field
          v-model="name"
          :counter="NAME_MAX"
          :hint="t('profile.nameHint')"
          :label="t('profile.name')"
          :maxlength="NAME_MAX"
          persistent-hint
          :rules="[v => !!v.trim() || t('common.required')]"
        />

        <div class="d-flex flex-wrap ga-2 mt-4">
          <v-btn
            color="primary"
            :disabled="!name.trim() || name.trim() === saved"
            :loading="busy"
            :prepend-icon="mdiCheck"
            type="submit"
            variant="flat"
          >{{ t('profile.save') }}</v-btn>

          <v-btn v-if="back" :prepend-icon="mdiArrowLeft" :to="back" variant="text">{{ t('profile.back') }}</v-btn>
        </div>
      </v-form>
    </div>

    <div v-if="!loading" class="bg-surface border rounded-xl pa-5 pa-sm-7 mt-4">
      <h2 class="text-title-large font-weight-bold mt-0 mb-1">{{ t('profile.emailTitle') }}</h2>
      <p class="text-body-medium text-medium-emphasis mb-5">{{ t('profile.emailText', { email: auth.user?.email }) }}</p>

      <v-alert
        v-if="pendingEmail"
        class="mb-4"
        density="compact"
        :icon="mdiEmailCheckOutline"
        type="info"
        variant="tonal"
      >{{ t('profile.emailPending', { email: pendingEmail }) }}</v-alert>

      <v-form ref="emailForm" @submit.prevent="saveEmail">
        <v-text-field
          v-model="newEmail"
          autocomplete="email"
          hide-details="auto"
          :label="t('profile.newEmail')"
          :rules="[v => !v || EMAIL_RE.test(v.trim()) || t('profile.emailInvalid')]"
          type="email"
        />

        <v-btn
          class="mt-4"
          color="primary"
          :disabled="!EMAIL_RE.test(newEmail.trim()) || newEmail.trim().toLowerCase() === auth.user?.email?.toLowerCase()"
          :loading="emailBusy"
          :prepend-icon="mdiEmailEditOutline"
          type="submit"
          variant="flat"
        >{{ t('profile.changeEmail') }}</v-btn>
      </v-form>
    </div>

    <div v-if="!loading" class="bg-surface border rounded-xl pa-5 pa-sm-7 mt-4">
      <h2 class="text-title-large font-weight-bold mt-0 mb-1">{{ t('profile.passwordTitle') }}</h2>
      <p class="text-body-medium text-medium-emphasis mb-5">{{ t('profile.passwordText') }}</p>

      <v-form ref="passwordForm" @submit.prevent="savePassword">
        <v-text-field
          v-model="password"
          :append-inner-icon="showPassword ? mdiEyeOffOutline : mdiEyeOutline"
          autocomplete="new-password"
          hide-details="auto"
          :label="t('profile.newPassword')"
          :rules="[v => !v || v.length >= PASSWORD_MIN || t('profile.passwordShort', { n: PASSWORD_MIN })]"
          :type="showPassword ? 'text' : 'password'"
          @click:append-inner="showPassword = !showPassword"
        />

        <v-text-field
          v-model="passwordRepeat"
          autocomplete="new-password"
          class="mt-4"
          hide-details="auto"
          :label="t('profile.repeatPassword')"
          :rules="[v => v === password || t('profile.passwordMismatch')]"
          :type="showPassword ? 'text' : 'password'"
        />

        <v-btn
          class="mt-4"
          color="primary"
          :disabled="password.length < PASSWORD_MIN || password !== passwordRepeat"
          :loading="passwordBusy"
          :prepend-icon="mdiLockReset"
          type="submit"
          variant="flat"
        >{{ t('profile.changePassword') }}</v-btn>
      </v-form>
    </div>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiArrowLeft, mdiCameraOutline, mdiCheck, mdiDeleteOutline, mdiEmailCheckOutline, mdiEmailEditOutline, mdiEyeOffOutline, mdiEyeOutline, mdiLockReset } from '@mdi/js'
  import { computed, onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import UserAvatar from '@/components/UserAvatar.vue'
  import { squareImage } from '@/lib/image'
  import { safeRedirect } from '@/lib/redirect'
  import { changeEmail, changePassword, getProfile, NAME_MAX, removeAvatar, updateDisplayName, uploadAvatar } from '@/services/profile'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  definePage({ meta: { requiresAuth: true } })

  const { t } = useI18n()
  const auth = useAuthStore()
  const toasts = useToasts()
  const route = useRoute()
  const router = useRouter()

  const name = ref('')
  const saved = ref('')
  const loading = ref(true)
  const busy = ref(false)

  // Matches auth.minimum_password_length in supabase/config.jsonc
  const PASSWORD_MIN = 6
  const EMAIL_RE = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/

  const avatarUrl = ref<string | null>(null)
  const avatarBusy = ref(false)
  const fileInput = ref<HTMLInputElement | null>(null)

  const newEmail = ref('')
  const emailBusy = ref(false)
  const emailForm = ref<{ resetValidation: () => void } | null>(null)
  const pendingEmail = computed(() => auth.user?.new_email ?? null)

  const password = ref('')
  const passwordRepeat = ref('')
  const showPassword = ref(false)
  const passwordBusy = ref(false)
  const passwordForm = ref<{ resetValidation: () => void } | null>(null)
  /** Where the player came from, e.g. the join page */
  const back = computed(() => route.query.redirect ? safeRedirect(route.query.redirect) : null)

  onMounted(async () => {
    await auth.init()
    const profile = await toasts.guard(() => getProfile(auth.user!.id))
    name.value = saved.value = profile?.display_name ?? ''
    avatarUrl.value = profile?.avatar_url ?? null
    loading.value = false
  })

  async function save () {
    busy.value = true
    const ok = await toasts.guard(() => updateDisplayName(auth.user!.id, name.value).then(() => true), t('profile.saved'))
    busy.value = false
    if (ok) {
      saved.value = name.value.trim()
      if (back.value) {
        await router.push(back.value)
      }
    }
  }

  async function pickPhoto (event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) {
      return
    }
    avatarBusy.value = true
    const url = await toasts.guard(async () => uploadAvatar(auth.user!.id, await squareImage(file)), t('profile.photoSaved'))
    if (url) {
      avatarUrl.value = url
    }
    avatarBusy.value = false
  }

  async function deletePhoto () {
    avatarBusy.value = true
    const ok = await toasts.guard(() => removeAvatar(auth.user!.id).then(() => true), t('profile.photoRemoved'))
    if (ok) {
      avatarUrl.value = null
    }
    avatarBusy.value = false
  }

  async function saveEmail () {
    emailBusy.value = true
    const ok = await toasts.guard(() => changeEmail(newEmail.value).then(() => true), t('profile.emailSent'))
    emailBusy.value = false
    if (ok) {
      newEmail.value = ''
      emailForm.value?.resetValidation()
    }
  }

  async function savePassword () {
    passwordBusy.value = true
    const ok = await toasts.guard(() => changePassword(password.value).then(() => true), t('profile.passwordSaved'))
    passwordBusy.value = false
    if (ok) {
      password.value = passwordRepeat.value = ''
      passwordForm.value?.resetValidation()
      showPassword.value = false
    }
  }
</script>
