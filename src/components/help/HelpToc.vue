<template>
  <v-list
    bg-color="transparent"
    class="pa-0"
    color="primary"
    density="compact"
    nav
  >
    <template v-for="chapter in chapters" :key="chapter.id">
      <v-list-item :active="false" class="font-weight-bold mt-2" :title="chapter.title" :to="{ hash: `#help-${chapter.id}` }">
        <template #prepend>
          <v-avatar
            class="me-3"
            color="primary"
            rounded="lg"
            size="26"
            variant="tonal"
          ><v-icon :icon="icons[chapter.icon]" size="16" /></v-avatar>
        </template>
      </v-list-item>

      <v-list-item
        v-for="section in chapter.sections"
        :key="section.id"
        :active="route.hash === `#${section.id}`"
        class="ms-3 ps-6 border-s-md text-medium-emphasis"
        :class="{ 'border-primary border-opacity-100': route.hash === `#${section.id}` }"
        min-height="32"
        rounded="0"
        :title="section.title"
        :to="{ hash: `#${section.id}` }"
      />
    </template>
  </v-list>
</template>

<script setup lang="ts">
  import type { HelpChapter } from '@/help/types'
  import { useRoute } from 'vue-router'

  defineProps<{ chapters: HelpChapter[], icons: Record<string, string> }>()
  const route = useRoute()
</script>
