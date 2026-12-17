<template>
  <span class="d-inline-flex align-center flex-shrink-0">
    <template v-for="(n, i) in shown" :key="i">
      <!-- eager: lazy loading never starts inside hidden tab windows -->
      <v-avatar
        v-if="urlAt(i)"
        class="border-md border-surface border-opacity-100"
        :size="size"
        :style="{ marginLeft: i > 0 ? `${-size * 0.35}px` : 0 }"
        :title="n"
      ><v-img cover eager :src="urlAt(i)!" /></v-avatar>

      <v-avatar
        v-else
        class="font-display font-weight-bold text-white border-md border-surface border-opacity-100"
        :color="`hsl(${nameHue(n)} 55% 42%)`"
        :size="size"
        :style="{ fontSize: `${size * 0.36}px`, marginLeft: i > 0 ? `${-size * 0.35}px` : 0 }"
        :title="n"
      >{{ n ? initials(n) : '' }}</v-avatar>
    </template>

    <v-avatar v-if="shown.length === 0" class="border border-dashed" :size="size" />
  </span>
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue'
  import { PARTICIPANT_AVATAR } from '@/lib/avatars'
  import { initials, nameHue } from '@/lib/ui'

  const props = withDefaults(defineProps<{
    names: string[]
    /** Participant ids, parallel to names: their photos are looked up */
    ids?: readonly string[]
    /** Photo URLs, parallel to names (wins over ids) */
    urls?: readonly (string | null | undefined)[]
    size?: number
  }>(), { ids: () => [], urls: () => [], size: 28 })
  const shown = computed(() => props.names.slice(0, 2))
  const avatarOf = inject(PARTICIPANT_AVATAR, () => null)
  const urlAt = (i: number) => props.urls[i] ?? (props.ids[i] ? avatarOf(props.ids[i]) : null) ?? null
</script>
