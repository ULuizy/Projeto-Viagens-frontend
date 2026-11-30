<script setup lang="ts">
/** Card de destino (Explorar): foto, nome/UF, descrição e "Planejar viagem". */
import { ArrowRight, MapPin } from '~/icons'
import type { Destination } from '~/design/destinations'

const props = defineProps<{ destination: Destination }>()
const planLink = computed(() => ({ path: '/viagens/nova', query: { destino: `${props.destination.name} (${props.destination.state})` } }))
</script>

<template>
  <article class="card group flex h-full flex-col overflow-hidden">
    <div class="relative aspect-[4/3] overflow-hidden">
      <MediaPicture :src="destinationPhoto(destination.name)" :alt="`Foto de ${destination.name}`" scene="city" class="size-full transition-transform duration-500 group-hover:scale-105" />
      <span class="absolute top-3 left-3 rounded-full bg-navy/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">{{ destination.region }}</span>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <h3 class="flex items-center gap-1.5 font-display text-xl font-extrabold"><MapPin class="size-5 text-brand" aria-hidden="true" /> {{ destination.name }} – {{ destination.state }}</h3>
      <p class="mt-1 flex-1 text-sm text-muted">{{ destination.text }}</p>
      <div class="mt-3 flex flex-wrap gap-1.5">
        <span v-for="i in destination.interests.slice(0, 3)" :key="i" class="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">{{ INTEREST_LABELS[i] }}</span>
      </div>
      <UiButton :to="planLink" variant="soft-go" size="sm" block class="mt-4" :icon-right="ArrowRight">Planejar viagem</UiButton>
    </div>
  </article>
</template>
