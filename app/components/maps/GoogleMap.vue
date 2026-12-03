<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Mapa interativo do roteiro com a Maps JavaScript API (Google).
 * Marcadores numerados (AdvancedMarkerElement) e linhas retas tracejadas entre paradas consecutivas do mesmo dia
 * (estimativa, não é rota). Só roda no navegador; títulos entram como texto (sem HTML).
 * Se o carregamento falhar (chave recusada, sem rede), `useGoogleMaps().enabled` vira falso e o pai troca para o Leaflet.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MapStop } from '~/types/map'

const props = defineProps<{ stops: MapStop[], selectedId?: number | null }>()
const emit = defineEmits<{ select: [id: number] }>()

const DAY_COLORS = ['#1759b8', '#16834a', '#c2410c', '#6d28d9']
const el = ref<HTMLDivElement>()
const google = useGoogleMaps()
const config = useRuntimeConfig().public
let api: any
let map: any
let markers: any[] = []
let lines: any[] = []
let observer: ResizeObserver | undefined

function clear() {
  markers.forEach(m => (m.map = null))
  lines.forEach(l => l.setMap(null))
  markers = []
  lines = []
}

function draw() {
  if (!api || !map) return
  clear()
  const byDay = new Map<number, MapStop[]>()
  for (const stop of props.stops) byDay.set(stop.day, [...(byDay.get(stop.day) ?? []), stop])
  for (const [day, list] of byDay) {
    if (list.length < 2) continue
    const color = DAY_COLORS[(day - 1) % DAY_COLORS.length]!
    lines.push(new api.maps.Polyline({
      map,
      path: list.map(s => ({ lat: s.lat, lng: s.lng })),
      strokeOpacity: 0,
      icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.75, strokeColor: color, scale: 3 }, offset: '0', repeat: '14px' }],
    }))
  }
  for (const stop of props.stops) {
    const selected = stop.id === props.selectedId
    const size = selected ? 38 : 30
    const content = document.createElement('div')
    content.className = 'trip-marker'
    content.style.cssText = `background:${DAY_COLORS[(stop.day - 1) % DAY_COLORS.length]};width:${size}px;height:${size}px;`
    content.textContent = String(stop.label)
    const marker = new api.AdvancedMarkerElement({
      map, position: { lat: stop.lat, lng: stop.lng }, content, title: stop.title, zIndex: selected ? 1000 : 0, gmpClickable: true,
    })
    marker.addListener('click', () => emit('select', stop.id))
    markers.push(marker)
  }
  if (props.stops.length === 1) {
    map.setCenter({ lat: props.stops[0]!.lat, lng: props.stops[0]!.lng })
    map.setZoom(15)
  }
  else if (props.stops.length > 1) {
    const bounds = new api.maps.LatLngBounds()
    props.stops.forEach(s => bounds.extend({ lat: s.lat, lng: s.lng }))
    map.fitBounds(bounds, 36)
  }
}

// Reenquadra só quando as paradas mudam, não ao selecionar um marcador.
const stopsKey = computed(() => props.stops.map(s => `${s.id}:${s.lat}:${s.lng}`).join('|'))

onMounted(async () => {
  try {
    api = await google.load()
  }
  catch {
    return // o pai (ItineraryMap) já mostra o Leaflet
  }
  if (!el.value) return
  map = new api.Map(el.value, {
    center: { lat: -14.2, lng: -51.9 }, zoom: 4, mapId: config.googleMapsMapId || 'DEMO_MAP_ID',
    gestureHandling: 'cooperative', streetViewControl: false, mapTypeControl: false, fullscreenControl: true,
  })
  draw()
  // O mapa pode nascer escondido (aba "Lista"): redesenha quando aparecer.
  observer = new ResizeObserver(() => draw())
  observer.observe(el.value)
})

watch([stopsKey, () => props.selectedId], draw)
onBeforeUnmount(() => {
  observer?.disconnect()
  clear()
})
</script>

<template>
  <div ref="el" class="size-full min-h-72 bg-surface-2" role="application" :aria-label="t('Mapa do roteiro')" />
</template>
