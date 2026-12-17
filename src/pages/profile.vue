<template>
  <v-container class="py-8" max-width="720">
    <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('nav.account') }}</div>
    <h1 class="text-headline-large font-display font-weight-bold mb-6">{{ t('profile.title') }}</h1>

    <v-skeleton-loader v-if="loading" class="rounded-xl" type="article" />

    <div v-else class="bg-surface border rounded-xl pa-5 pa-sm-7">
      <div class="d-flex align-center ga-4 mb-6">
        <TeamAvatar :names="[name.trim() || '?']" :size="56" />

        <div class="overflow-hidden">
          <div class="text-title-large font-weight-bold text-truncate">{{ name.trim() || '—' }}</div>
          <div class="text-body-medium text-medium-emphasis text-truncate">{{ auth.user?.email }}</div>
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

        <v-text-field
          class="mt-4"
          disabled
          :label="t('auth.email')"
          :model-value="auth.user?.email"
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
  </v-container>
</template>

<script setup lang="ts">
  import { mdiArrowLeft, mdiCheck } from '@mdi/js'
  import { computed, onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute, useRouter } from 'vue-router'
  import TeamAvatar from '@/components/TeamAvatar.vue'
  import { safeRedirect } from '@/lib/redirect'
  import { getProfile, NAME_MAX, updateDisplayName } from '@/services/profile'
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
  /** Where the player came from, e.g. the join page */
  const back = computed(() => route.query.redirect ? safeRedirect(route.query.redirect) : null)

  onMounted(async () => {
    await auth.init()
    const profile = await toasts.guard(() => getProfile(auth.user!.id))
    name.value = saved.value = profile?.display_name ?? ''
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
</script>
