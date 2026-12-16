<template>
  <v-container class="py-16 text-center">
    <v-progress-circular v-if="!error" color="primary" indeterminate />

    <v-alert
      v-else
      class="mx-auto"
      max-width="480"
      type="error"
      variant="tonal"
    >{{ error }}</v-alert>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'

  // supabase-js exchanges the PKCE code from the URL automatically (detectSessionInUrl).
  const router = useRouter()
  const auth = useAuthStore()
  const error = ref<string | null>(null)

  onMounted(async () => {
    const params = new URLSearchParams(location.search)
    const description = params.get('error_description')
    if (description) {
      error.value = description
      return
    }
    await auth.init()
    const target = sessionStorage.getItem('tournue.redirect') ?? '/dashboard'
    sessionStorage.removeItem('tournue.redirect')
    await router.replace(auth.isSignedIn ? target : '/auth/sign-in')
  })
</script>
