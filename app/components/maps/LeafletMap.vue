<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Mapa do roteiro com Leaflet + OpenStreetMap (com atribuição): reserva quando não há chave do Google Maps.
 * Marcadores numerados e linhas retas entre paradas consecutivas do mesmo dia (estimativa, não é rota).
 * Só roda no navegador; os textos dos marcadores são inseridos como texto (sem HTML).
 */
import 'leaflet/dist/leaflet.css'
import type { LayerGroup, Map as LeafletMap } from 'leaflet'
import type { MapStop } from '~/types/map'

const props = defineProps<{ stops: MapStop[], selectedId?: number | null }>()
const emit = defineEmits<{ select: [id: number] }>()

const DAY_COLORS = ['#1759b8', '#16834a', '#c2410c', '#6d28d9']
const el = ref<HTMLDivElement>()
let L: typeof import('leaflet') | undefined
let map: LeafletMap | undefined
let layer: LayerGroup | undefined
let observer: ResizeObserver | undefined

function draw() {
  if (!L || !map || !layer) return
  layer.clearLayers()
  const byDay = new Map<number, MapStop[]>()
  for (const stop of props.stops) {
    const list = byDay.get(stop.day) ?? []
    list.push(stop)
    byDay.set(stop.day, list)
  }
  for (const [day, list] of byDay) {
    const color = DAY_COLORS[(day - 1) % DAY_COLORS.length]!
    if (list.length > 1) L.polyline(list.map(s => [s.lat, s.lng] as [number, number]), { color, weight: 4, opacity: 0.75, dashArray: '8 8' }).addTo(layer)
  }
  for (const stop of props.stops) {
    const color = DAY_COLORS[(stop.day - 1) % DAY_COLORS.length]!
    const selected = stop.id === props.selectedId
    const size = selected ? 38 : 30
    const html = document.createElement('div')
    html.className = 'trip-marker'
    html.style.cssText = `background:${color};width:${size}px;height:${size}px;`
    html.textContent = String(stop.label)
    const marker = L.marker([stop.lat, stop.lng], {
      icon: L.divIcon({ html, className: '', iconSize: [size, size] }),
      title: stop.title,
      keyboard: true,
      zIndexOffset: selected ? 1000 : 0,
    })
    marker.on('click', () => emit('select', stop.id))
    marker.addTo(layer)
  }
  if (props.stops.length === 1) map.setView([props.stops[0]!.lat, props.stops[0]!.lng], 15)
  else if (props.stops.length > 1) map.fitBounds(L.latLngBounds(props.stops.map(s => [s.lat, s.lng] as [number, number])), { padding: [36, 36], maxZoom: 16 })
}

// Reenquadra só quando as paradas mudam, não ao selecionar um marcador.
const stopsKey = computed(() => props.stops.map(s => `${s.id}:${s.lat}:${s.lng}`).join('|'))

onMounted(async () => {
  const mod = await import('leaflet')
  L = (mod.default ?? mod) as typeof import('leaflet')
  if (!el.value) return
  map = L.map(el.value, { zoomControl: true, scrollWheelZoom: false }).setView([-14.2, -51.9], 4)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  }).addTo(map)
  layer = L.layerGroup().addTo(map)
  draw()
  // O mapa pode nascer escondido (aba "Lista"): recalcula o tamanho quando aparecer.
  observer = new ResizeObserver(() => {
    map?.invalidateSize()
    draw()
  })
  observer.observe(el.value)
})

watch([stopsKey, () => props.selectedId], draw)
onBeforeUnmount(() => {
  observer?.disconnect()
  map?.remove()
})
</script>

<template>
  <div ref="el" class="size-full min-h-72 bg-surface-2" role="application" :aria-label="t('Mapa do roteiro')" />
</template>

