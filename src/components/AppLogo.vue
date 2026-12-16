<template>
  <span class="d-inline-flex align-center ga-2">
    <svg aria-hidden="true" :height="size" viewBox="0 0 64 64" :width="size">
      <defs>
        <linearGradient
          :id="gid"
          x1="0"
          x2="1"
          y1="0"
          y2="1"
        >
          <stop offset="0" stop-color="#0A7B55" />
          <stop offset="1" stop-color="#14B37D" />
        </linearGradient>
      </defs>

      <rect :fill="`url(#${gid})`" height="64" rx="16" width="64" />

      <path
        d="M15 17v7h34v-7M32 24v15"
        fill="none"
        stroke="#fff"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="6.5"
      />

      <circle cx="32" cy="48" fill="#FBBF24" r="6" />
    </svg>

    <span v-if="!iconOnly" class="font-display font-weight-bold" :style="{ fontSize: `${size * 0.7}px` }">{{ APP_NAME }}</span>
  </span>
</template>

<script setup lang="ts">
  import { useId } from 'vue'
  import { APP_NAME } from '@/lib/ui'

  withDefaults(defineProps<{ size?: number, iconOnly?: boolean }>(), { size: 30, iconOnly: false })
  const gid = `logo-${useId()}`
</script>
