<script setup lang="ts">
/**
 * Banner principal com foto (ou ilustração) do destino e degradê para legibilidade do texto.
 * No celular encosta nas bordas e passa por baixo da barra de status.
 */
import type { SceneVariant } from '~/design/media'

withDefaults(defineProps<{
  destination?: string | null
  scene?: SceneVariant
  /** Altura mínima: compacta (páginas internas) ou alta (início). */
  size?: 'compact' | 'tall'
}>(), { scene: 'city', size: 'tall' })
</script>

<template>
  <section
    :class="[
      'relative isolate -mx-4 -mt-4 overflow-hidden text-white md:-mx-6 md:-mt-6',
      size === 'tall' ? 'min-h-[22rem] md:min-h-[21rem]' : 'min-h-60 md:min-h-44',
    ]"
  >
    <MediaPicture :src="destinationPhoto(destination)" :alt="destination ? `Foto de ${destination}` : ''" :scene="scene" class="absolute inset-0 -z-10" />
    <div class="absolute inset-0 -z-10 bg-gradient-to-b from-navy/85 via-navy/65 to-navy/35 md:bg-gradient-to-r md:from-navy/90 md:via-navy/55 md:to-navy/5" aria-hidden="true" />
    <div class="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-navy/70 to-transparent" aria-hidden="true" />
    <div class="safe-top relative px-5 pt-16 pb-6 [text-shadow:0_1px_12px_rgb(7_23_47/0.55)] md:px-10 md:pt-10 md:pb-8">
      <slot />
    </div>
    <slot name="overlay" />
  </section>
</template>
