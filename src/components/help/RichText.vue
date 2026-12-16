<script setup lang="ts">
  import { h } from 'vue'

  /** Renders **bold** and *italic* without v-html. */
  const props = defineProps<{ text: string }>()

  function render () {
    return props.text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map(part => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return h('strong', part.slice(2, -2))
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return h('em', { class: 'ui-label' }, part.slice(1, -1))
      }
      return part
    })
  }
</script>

<template>
  <component :is="render" />
</template>
