<script setup lang="ts">
/** Foto quando disponível; senão (ou se falhar ao carregar) a ilustração equivalente. */
import type { SceneVariant } from '~/design/media'

const props = defineProps<{ src?: string | null, alt?: string, scene: SceneVariant, contain?: boolean }>()
const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
</script>

<template>
  <div :class="['overflow-hidden bg-surface-2', contain && 'flex items-center justify-center bg-white']">
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt ?? ''"
      loading="lazy"
      decoding="async"
      :class="['size-full', contain ? 'max-h-[70px] max-w-[70px] object-contain' : 'object-cover']"
      @error="failed = true"
    >
    <MediaScene v-else :variant="scene" />
    <slot />
  </div>
</template>
