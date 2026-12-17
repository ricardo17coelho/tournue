<template>
  <v-container class="py-12 py-md-16" max-width="460">
    <div class="text-center mb-6">
      <AppLogo icon-only :size="56" />
      <h1 class="text-headline-large font-display font-weight-bold mt-4">{{ t('auth.title') }}</h1>
      <p class="text-body-large text-medium-emphasis mt-1">{{ t('auth.subtitle') }}</p>
    </div>

    <v-card border class="pa-2">
      <v-tabs
        v-model="tab"
        class="t-tabs bg-surface border rounded-lg pa-1 mx-2 mt-2"
        color="primary"
        density="comfortable"
        grow
        hide-slider
      >
        <v-tab value="magic">{{ t('auth.magicLink') }}</v-tab>
        <v-tab value="password">{{ t('auth.password') }}</v-tab>
      </v-tabs>

      <v-card-text>
        <v-form @submit.prevent="submit">
          <v-text-field
            v-model="email"
            autocomplete="email"
            class="mt-2"
            :label="t('auth.email')"
            :prepend-inner-icon="mdiEmailOutline"
            required
            type="email"
            variant="outlined"
          />

          <template v-if="tab === 'password'">
            <v-text-field
              v-if="signUp"
              v-model="displayName"
              autocomplete="nickname"
              :label="t('auth.displayName')"
              :prepend-inner-icon="mdiAccountOutline"
              variant="outlined"
            />

            <v-text-field
              v-model="password"
              :autocomplete="signUp ? 'new-password' : 'current-password'"
              :label="t('auth.passwordField')"
              minlength="8"
              :prepend-inner-icon="mdiLockOutline"
              required
              type="password"
              variant="outlined"
            />

            <v-checkbox v-model="signUp" density="compact" hide-details :label="t('auth.createAccount')" />
          </template>

          <p v-else class="text-body-medium text-medium-emphasis mb-4">{{ t('auth.magicHint') }}</p>

          <v-alert
            v-if="message"
            class="mb-4"
            density="compact"
            :type="message.type"
            variant="tonal"
          >{{ message.text }}</v-alert>

          <v-btn
            block
            class="mt-2"
            color="primary"
            :loading="busy"
            rounded="lg"
            size="large"
            type="submit"
            variant="flat"
          >
            {{ tab === 'magic' ? t('auth.sendLink') : (signUp ? t('auth.signUp') : t('auth.signIn')) }}
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiAccountOutline, mdiEmailOutline, mdiLockOutline } from '@mdi/js'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import AppLogo from '@/components/AppLogo.vue'
  import { rememberRedirect, safeRedirect, takeRedirect } from '@/lib/redirect'
  import { useAuthStore } from '@/stores/auth'

  const { t } = useI18n()
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()

  // ?signup=1 (from the join page): open the "create account" form directly
  const wantsSignUp = route.query.signup === '1'
  const tab = ref<'magic' | 'password'>(wantsSignUp ? 'password' : 'magic')
  const email = ref('')
  const password = ref('')
  const displayName = ref('')
  const signUp = ref(wantsSignUp)
  const busy = ref(false)
  const message = ref<{ type: 'success' | 'error', text: string } | null>(null)

  const redirect = () => safeRedirect(route.query.redirect)

  async function submit () {
    busy.value = true
    message.value = null
    try {
      // Email links come back through /auth/callback, possibly in a new tab
      rememberRedirect(redirect())
      if (tab.value === 'magic') {
        await auth.signInWithMagicLink(email.value)
        message.value = { type: 'success', text: t('auth.linkSent') }
      } else if (signUp.value) {
        const { needsConfirmation } = await auth.signUp(email.value, password.value, displayName.value)
        if (needsConfirmation) {
          message.value = { type: 'success', text: t('auth.confirmEmail') }
        } else {
          await router.replace(takeRedirect())
        }
      } else {
        await auth.signInWithPassword(email.value, password.value)
        await router.replace(takeRedirect())
      }
    } catch (error) {
      message.value = { type: 'error', text: error instanceof Error ? error.message : String(error) }
    } finally {
      busy.value = false
    }
  }
</script>
