<template>
  <v-container class="py-12" max-width="440">
    <v-card :title="t('auth.title')">
      <v-tabs v-model="tab" grow>
        <v-tab value="magic">{{ t('auth.magicLink') }}</v-tab>
        <v-tab value="password">{{ t('auth.password') }}</v-tab>
      </v-tabs>

      <v-card-text>
        <v-form @submit.prevent="submit">
          <v-text-field
            v-model="email"
            autocomplete="email"
            :label="t('auth.email')"
            required
            type="email"
          />

          <template v-if="tab === 'password'">
            <v-text-field v-if="signUp" v-model="displayName" autocomplete="nickname" :label="t('auth.displayName')" />

            <v-text-field
              v-model="password"
              :autocomplete="signUp ? 'new-password' : 'current-password'"
              :label="t('auth.passwordField')"
              minlength="8"
              required
              type="password"
            />

            <v-checkbox v-model="signUp" density="compact" hide-details :label="t('auth.createAccount')" />
          </template>

          <p v-else class="text-body-2 text-medium-emphasis mb-4">{{ t('auth.magicHint') }}</p>

          <v-alert
            v-if="message"
            class="mb-4"
            density="compact"
            :type="message.type"
            variant="tonal"
          >{{ message.text }}</v-alert>

          <v-btn
            block
            color="primary"
            :loading="busy"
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
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'

  const { t } = useI18n()
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()

  const tab = ref<'magic' | 'password'>('magic')
  const email = ref('')
  const password = ref('')
  const displayName = ref('')
  const signUp = ref(false)
  const busy = ref(false)
  const message = ref<{ type: 'success' | 'error', text: string } | null>(null)

  function redirect () {
    const r = route.query.redirect
    return typeof r === 'string' && r.startsWith('/') ? r : '/dashboard'
  }

  async function submit () {
    busy.value = true
    message.value = null
    try {
      if (redirect() !== '/dashboard') {
        sessionStorage.setItem('tournue.redirect', redirect())
      }
      if (tab.value === 'magic') {
        await auth.signInWithMagicLink(email.value)
        message.value = { type: 'success', text: t('auth.linkSent') }
      } else if (signUp.value) {
        const { needsConfirmation } = await auth.signUp(email.value, password.value, displayName.value)
        if (needsConfirmation) {
          message.value = { type: 'success', text: t('auth.confirmEmail') }
        } else {
          await router.replace(redirect())
        }
      } else {
        await auth.signInWithPassword(email.value, password.value)
        await router.replace(redirect())
      }
    } catch (error) {
      message.value = { type: 'error', text: error instanceof Error ? error.message : String(error) }
    } finally {
      busy.value = false
    }
  }
</script>
