<template>
  <v-app>
    <AppBar v-if="!route.meta.bare" />

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar-queue v-model="toasts.queue" location="bottom right" timeout="4000" />
  </v-app>
</template>

<script setup lang="ts">
  import { useRoute } from 'vue-router'
  import AppBar from '@/components/AppBar.vue'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  const route = useRoute()
  const toasts = useToasts()
  void useAuthStore().init()
</script>

<style>
  .tabular { font-variant-numeric: tabular-nums; }
</style>
