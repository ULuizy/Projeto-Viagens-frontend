<script setup lang="ts">
/** Detalhes da oferta em painel: foto, dados, preço, favoritar, adicionar ao roteiro e reservar. */
import { Clock, ExternalLink, MapPin, Timer } from '~/icons'
import type { Itinerary, Offer } from '~/types'

const props = defineProps<{ offer: Offer | null, destination?: string | null, itineraries?: Itinerary[], adding?: boolean }>()
const emit = defineEmits<{ close: [], add: [itineraryId: number, dayId: number] }>()

const open = computed({ get: () => props.offer !== null, set: v => !v && emit('close') })
</script>

<template>
  <UiSheet v-model="open" :title="offer?.title ?? ''" :description="offer ? `${CATEGORY_META[offer.category].label} · ${KIND_LABELS[offer.kind]}` : ''">
    <div v-if="offer" class="space-y-4">
      <div class="relative overflow-hidden rounded-2xl">
        <OffersPhoto :offer="offer" :destination="destination" favorite class="aspect-[16/9]" />
      </div>

      <div class="flex flex-wrap gap-1.5">
        <SearchDataKindBadge :kind="offer.data_kind" />
        <UiBadge v-for="h in offer.highlights ?? []" :key="h" tone="accent">{{ HIGHLIGHT_LABELS[h] }}</UiBadge>
      </div>

      <ul class="space-y-1.5 text-sm">
        <template v-if="offer.category === 'transport'">
          <li class="flex items-center gap-2"><Clock class="size-4 text-muted" aria-hidden="true" /> {{ offer.origin_name }} → {{ offer.destination_name }} · {{ formatDateTime(offer.departure_at) }} → {{ formatDateTime(offer.arrival_at) }}</li>
          <li v-if="offer.duration_minutes" class="flex items-center gap-2"><Timer class="size-4 text-muted" aria-hidden="true" /> {{ formatDuration(offer.duration_minutes) }} de viagem</li>
        </template>
        <li v-if="offer.address" class="flex items-center gap-2"><MapPin class="size-4 text-muted" aria-hidden="true" /> {{ offer.address }}</li>
        <li v-if="offer.opens_at" class="flex items-center gap-2"><Clock class="size-4 text-muted" aria-hidden="true" /> Funciona das {{ formatTime(offer.opens_at) }} às {{ formatTime(offer.closes_at) }}</li>
        <li v-if="offer.rating"><OffersStars :rating="offer.rating" :count="offer.rating_count" size="md" /></li>
      </ul>

      <div class="rounded-2xl bg-surface-2 p-4">
        <SearchPriceTag :offer="offer" />
        <p class="mt-1 text-xs text-muted">{{ offer.provider_label }} · consultado em {{ formatDateTime(offer.retrieved_at) }}</p>
      </div>

      <div v-if="itineraries?.length" class="border-t border-line pt-4">
        <SearchAddToItinerary :itineraries="itineraries" :pending="adding" @add="(i, d) => emit('add', i, d)" />
      </div>
      <a
        v-if="offer.booking_url"
        :href="offer.booking_url"
        target="_blank"
        rel="noopener noreferrer nofollow"
        class="tap flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-brand font-bold text-brand hover:bg-brand-soft"
      >Reservar no site do fornecedor <ExternalLink class="size-4" aria-hidden="true" /></a>
      <p v-else class="text-center text-xs text-muted">Sem link de compra{{ offer.data_kind === 'demo' ? ' (dados de demonstração)' : '' }}.</p>
    </div>
  </UiSheet>
</template>
