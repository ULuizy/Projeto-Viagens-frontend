<script setup lang="ts">
/** Foto quando disponível; senão (ou se falhar ao carregar) a ilustração equivalente. */
import type { SceneVariant } from '~/design/media'

const props = defineProps<{ src?: string | null, alt?: string, scene: SceneVariant }>()
const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
</script>

<template>
  <div class="overflow-hidden bg-surface-2">
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt ?? ''"
      loading="lazy"
      decoding="async"
      class="size-full object-cover"
      @error="failed = true"
    >
    <MediaScene v-else :variant="scene" />
    <slot />
  </div>
</template>
