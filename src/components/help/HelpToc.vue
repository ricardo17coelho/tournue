<template>
  <v-list density="compact" nav>
    <template v-for="chapter in chapters" :key="chapter.id">
      <v-list-item
        class="font-weight-bold"
        :prepend-icon="icons[chapter.icon]"
        :title="chapter.title"
        :to="{ hash: `#help-${chapter.id}` }"
      />

      <v-list-item
        v-for="section in chapter.sections"
        :key="section.id"
        class="pl-12"
        density="compact"
        :title="section.title"
        :to="{ hash: `#${section.id}` }"
      />
    </template>
  </v-list>
</template>

<script setup lang="ts">
  import type { HelpChapter } from '@/help/types'

  defineProps<{ chapters: HelpChapter[], icons: Record<string, string> }>()
</script>
