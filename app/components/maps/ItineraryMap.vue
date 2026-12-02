<script setup lang="ts">
/**
 * Mapa do roteiro: Google Maps (Maps JavaScript API) quando há NUXT_PUBLIC_GOOGLE_MAPS_KEY e o Google aceita a chave;
 * senão Leaflet + OpenStreetMap. A interface dos dois é a mesma.
 */
import type { MapStop } from '~/types/map'

defineProps<{ stops: MapStop[], selectedId?: number | null }>()
defineEmits<{ select: [id: number] }>()

const google = useGoogleMaps()
</script>

<template>
  <MapsGoogleMap v-if="google.enabled.value" :stops="stops" :selected-id="selectedId" @select="$emit('select', $event)" />
  <MapsLeafletMap v-else :stops="stops" :selected-id="selectedId" @select="$emit('select', $event)" />
</template>
