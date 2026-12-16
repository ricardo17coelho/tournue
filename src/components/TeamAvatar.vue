<template>
  <span class="d-inline-flex align-center flex-shrink-0">
    <v-avatar
      v-for="(n, i) in shown"
      :key="i"
      class="font-display font-weight-bold text-white border-md border-surface border-opacity-100"
      :color="`hsl(${nameHue(n)} 55% 42%)`"
      :size="size"
      :style="{ fontSize: `${size * 0.36}px`, marginLeft: i > 0 ? `${-size * 0.35}px` : 0 }"
      :title="n"
    >{{ n ? initials(n) : '' }}</v-avatar>

    <v-avatar v-if="shown.length === 0" class="border border-dashed" :size="size" />
  </span>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { initials, nameHue } from '@/lib/ui'

  const props = withDefaults(defineProps<{ names: string[], size?: number }>(), { size: 28 })
  const shown = computed(() => props.names.slice(0, 2))
</script>
