<template>
  <v-avatar v-if="url" :size="size"><v-img cover eager :src="url" /></v-avatar>
  <TeamAvatar v-else :names="[name.trim() || '?']" :size="size" />
</template>

<script setup lang="ts">
  import TeamAvatar from '@/components/TeamAvatar.vue'

  withDefaults(defineProps<{ name: string, url?: string | null, size?: number }>(), { url: null, size: 40 })
</script>
