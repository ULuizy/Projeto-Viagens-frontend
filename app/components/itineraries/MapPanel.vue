<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Painel do mapa do roteiro: filtro por dia, mapa, resumo da parada selecionada e avisos.
 * Distâncias são em linha reta (estimativa); locais sem coordenadas não aparecem no mapa.
 */
import { MapPin, Navigation } from '~/icons'
import type { ItineraryItem } from '~/types'
import type { MapStop } from '~/types/map'

defineProps<{
  stops: MapStop[]
  selected: { stop: MapStop, item: ItineraryItem, distance: number | null } | null
  days: number[]
  day: number | 'all'
  missing: number
  distanceLabel: (km: number) => string
}>()
defineEmits<{ select: [id: number], day: [value: number | 'all'], details: [item: ItineraryItem] }>()
</script>

<template>
  <div class="space-y-3">
    <div v-if="days.length > 1" class="-mx-4 overflow-x-auto px-4 no-scrollbar lg:mx-0 lg:px-0" role="radiogroup" :aria-label="t('Dia no mapa')">
      <div class="flex w-max gap-2">
        <button
          v-for="value in (['all', ...days] as const)"
          :key="value"
          role="radio"
          :aria-checked="day === value"
          :class="['tap min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold', day === value ? 'border-brand bg-brand text-on-brand' : 'border-line bg-surface']"
          @click="$emit('day', value)"
        >{{ value === 'all' ? t('Todos os dias') : t('Dia {a}', { a: value }) }}</button>
      </div>
    </div>

    <div class="relative overflow-hidden rounded-(--radius-card) border border-line shadow-card">
      <MapsItineraryMap :stops="stops" :selected-id="selected?.stop.id" class="h-[22rem] lg:h-[28rem]" @select="$emit('select', $event)" />
      <div v-if="!stops.length" class="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2 bg-surface/90 p-6 text-center">
        <MapPin class="size-8 text-muted" aria-hidden="true" />
        <p class="font-semibold">{{ t('Nenhum local deste roteiro tem coordenadas') }}</p>
        <p class="max-w-xs text-sm text-muted">{{ t('Hospedagens, restaurantes e atrações pesquisados com localização aparecem aqui.') }}</p>
      </div>
    </div>

    <article v-if="selected" class="card flex items-center gap-3 p-3.5">
      <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-on-brand" aria-hidden="true">{{ selected.stop.label }}</span>
      <div class="min-w-0 flex-1">
        <h3 class="truncate font-display font-extrabold">{{ selected.stop.title }}</h3>
        <p class="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <UiRatingBadge :rating="selected.item.offer.rating" :count="selected.item.offer.rating_count" />
          <span v-if="selected.distance !== null" class="flex items-center gap-1"><Navigation class="size-3.5" aria-hidden="true" /> {{ t('{a} do local anterior (em linha reta)', { a: distanceLabel(selected.distance) }) }}</span>
        </p>
      </div>
      <UiButton size="sm" variant="soft" @click="$emit('details', selected.item)">{{ t('Ver detalhes') }}</UiButton>
    </article>
    <p v-else-if="stops.length" class="text-sm text-muted">{{ t('Toque em um marcador para ver o local. As linhas ligam os locais de cada dia em linha reta, só como referência.') }}</p>
    <p v-if="missing > 0" class="text-xs text-muted">{{ t('{a} {b} coordenadas e não {c} no mapa.', { a: missing, b: missing === 1 ? t('item não tem') : t('itens não têm'), c: missing === 1 ? t('aparece') : t('aparecem') }) }}</p>
  </div>
</template>
