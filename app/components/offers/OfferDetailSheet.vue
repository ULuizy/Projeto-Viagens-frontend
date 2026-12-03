<script setup lang="ts">
import { t } from '~/i18n'
/** Detalhes da oferta em painel: foto, dados, preço, favoritar, adicionar ao roteiro e reservar. */
import { Clock, ExternalLink, MapPin, Timer } from '~/icons'
import type { Itinerary, Offer } from '~/types'

const props = defineProps<{ offer: Offer | null, destination?: string | null, itineraries?: Itinerary[], adding?: boolean }>()
const emit = defineEmits<{ close: [], add: [itineraryId: number, dayId: number], removed: [] }>()

const api = useApi()
const dialogs = useDialogsStore()
const { run: removeManual, pending: removing } = useAction(async () => {
  const id = props.offer!.id
  const ok = await dialogs.confirm({ title: t('Excluir esta passagem?'), message: t('Ela sai da comparação.'), confirmLabel: t('Excluir'), danger: true })
  if (!ok) return
  await api.search.removeManualOffer(id)
  emit('removed')
  emit('close')
}, { notifyError: true })

const open = computed({ get: () => props.offer !== null, set: v => !v && emit('close') })
</script>

<template>
  <UiSheet v-model="open" :title="offer?.title ?? ''" :description="offer ? `${CATEGORY_META[offer.category].label} · ${KIND_LABELS[offer.kind]}` : ''">
    <div v-if="offer" class="space-y-4">
      <div class="relative overflow-hidden rounded-2xl">
        <OffersGallery :offer="offer" :destination="destination" />
      </div>

      <div class="flex flex-wrap gap-1.5">
        <SearchDataKindBadge :kind="offer.data_kind" :priced="offer.price !== null" />
        <UiBadge v-if="offer.is_stale" tone="warning">{{ t('Consulta antiga: confirme o preço') }}</UiBadge>
        <UiBadge v-for="h in offer.highlights ?? []" :key="h" tone="accent">{{ HIGHLIGHT_LABELS[h] }}</UiBadge>
      </div>

      <ul class="space-y-1.5 text-sm">
        <template v-if="offer.category === 'transport'">
          <li class="flex items-center gap-2"><Clock class="size-4 text-muted" aria-hidden="true" /> {{ offer.origin_name }}<template v-if="offer.departure_airport"> ({{ offer.departure_airport }})</template> → {{ offer.destination_name }}<template v-if="offer.arrival_airport"> ({{ offer.arrival_airport }})</template> · {{ offer.provider === 'serpapi_flights' ? formatLocalDateTime(offer.departure_local) : formatDateTime(offer.departure_at) }} → {{ offer.provider === 'serpapi_flights' ? formatLocalDateTime(offer.arrival_local) : formatDateTime(offer.arrival_at) }}</li>
          <li v-if="offer.provider === 'serpapi_flights'" class="text-xs text-muted">{{ t('Horários locais dos aeroportos.') }}</li>
          <li v-if="offer.duration_minutes" class="flex items-center gap-2"><Timer class="size-4 text-muted" aria-hidden="true" /> {{ t('{a} de viagem', { a: formatDuration(offer.duration_minutes) }) }}</li>
        </template>
        <li v-if="offer.address" class="flex items-center gap-2"><MapPin class="size-4 text-muted" aria-hidden="true" /> {{ offer.address }}</li>
        <li v-if="offer.opens_at" class="flex items-center gap-2"><Clock class="size-4 text-muted" aria-hidden="true" /> {{ t('Funciona das {a} às {b}', { a: formatTime(offer.opens_at), b: formatTime(offer.closes_at) }) }}</li>
        <li v-if="offer.rating"><OffersStars :rating="offer.rating" :count="offer.rating_count" size="md" /></li>
      </ul>

      <div class="rounded-2xl bg-surface-2 p-4">
        <SearchPriceTag :offer="offer" />
        <p v-if="offer.price_note" class="mt-1 text-xs text-muted">{{ offer.price_note }}</p>
        <p class="mt-1 text-xs text-muted">{{ t('Fonte: {a} · consultado em {b}', { a: offer.provider_label, b: formatDateTime(offer.retrieved_at) }) }}</p>
        <p v-if="offer.image_credit && (offer.images?.length ?? 0) < 2" class="mt-1 text-xs text-muted">
          {{ t('Foto:') }}
          <a v-if="offer.image_credit_url" :href="offer.image_credit_url" target="_blank" rel="noopener noreferrer nofollow" class="underline">{{ offer.image_credit }}</a>
          <template v-else>{{ offer.image_credit }}</template>
        </p>
      </div>

      <ul v-if="offer.amenities?.length" class="flex flex-wrap gap-1.5" :aria-label="t('Comodidades')">
        <li v-for="amenity in offer.amenities" :key="amenity" class="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">{{ amenity }}</li>
      </ul>

      <OffersStayDeals v-if="offer.category === 'accommodation'" :offer="offer" />
      <OffersFlightOptions v-if="offer.has_booking_options" :offer="offer" />

      <div v-if="itineraries?.length" class="border-t border-line pt-4">
        <SearchAddToItinerary :itineraries="itineraries" :pending="adding" @add="(i, d) => emit('add', i, d)" />
      </div>
      <a
        v-if="offer.booking_url"
        :href="offer.booking_url"
        target="_blank"
        rel="noopener noreferrer nofollow"
        class="tap flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-brand font-bold text-brand hover:bg-brand-soft"
      >{{ offer.provider === 'serpapi_flights' ? t('Ver pesquisa no Google Flights') : offer.provider === 'serpapi_hotels' ? t('Site do estabelecimento') : offer.is_manual ? t('Abrir o link que você informou') : t('Reservar no site do fornecedor') }} <ExternalLink class="size-4" aria-hidden="true" /></a>
      <p v-if="offer.booking_url && offer.provider === 'serpapi_flights'" class="text-center text-xs text-muted">{{ t('Este link abre a pesquisa geral de voos.') }}</p>
      <p v-if="offer.booking_url && offer.is_affiliate" class="text-center text-xs text-muted">
        {{ t('Link de parceiro: o TripRoteiro pode receber uma comissão se você reservar, sem custo extra para você.') }}
      </p>
      <p v-else-if="!offer.booking_url && !offer.has_booking_options && !offer.is_manual" class="text-center text-xs text-muted">{{ t('Sem link de reserva{a}.', { a: offer.data_kind === 'demo' ? t(' (dados de demonstração)') : t(' disponível nesta fonte') }) }}</p>
      <UiButton v-if="offer.is_manual" variant="secondary" size="sm" block :loading="removing" @click="removeManual()">{{ t('Excluir passagem informada') }}</UiButton>
    </div>
  </UiSheet>
</template>
