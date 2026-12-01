<script setup lang="ts">
/**
 * Banner principal com foto (ou ilustração) do destino e degradê para legibilidade do texto.
 * No celular encosta nas bordas e passa por baixo da barra de status.
 */
import type { SceneVariant } from '~/design/media'

withDefaults(defineProps<{
  destination?: string | null
  image?: string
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
    <Transition
      enter-active-class="transition-opacity duration-700 motion-reduce:duration-0"
      leave-active-class="transition-opacity duration-700 motion-reduce:duration-0"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <MediaPicture v-if="image" :key="image" :src="image" :alt="destination ? `Foto de ${destination}` : ''" :scene="scene" class="absolute inset-0 -z-10" />
    </Transition>
    <MediaPicture v-if="!image" :src="destinationPhoto(destination)" :alt="destination ? `Foto de ${destination}` : ''" :scene="scene" class="absolute inset-0 -z-10" />
    <div
      :class="[
        'absolute inset-0 -z-10',
        image
          ? 'bg-gradient-to-b from-navy/75 via-navy/40 to-navy/15 md:bg-gradient-to-r md:from-navy/75 md:via-navy/40 md:to-navy/0'
          : 'bg-gradient-to-b from-navy/85 via-navy/65 to-navy/35 md:bg-gradient-to-r md:from-navy/90 md:via-navy/55 md:to-navy/5',
      ]"
      aria-hidden="true"
    />
    <div class="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-navy/70 to-transparent" aria-hidden="true" />
    <div class="safe-top relative px-5 pt-16 pb-6 [text-shadow:0_1px_12px_rgb(7_23_47/0.55)] md:px-10 md:pt-10 md:pb-8">
      <slot />
    </div>
    <slot name="overlay" />
  </section>
</template>
