<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Card em linha (modelo "Opções para Salvador"): foto à esquerda, título com ícone,
 * detalhes, preço "A partir de" à direita e fita "Melhor custo-benefício".
 */
import { BedDouble, ChevronRight, ExternalLink, MapPin, Star, ThumbsUp } from '~/icons'
import type { Offer } from '~/types'

const props = defineProps<{ offer: Offer, destination?: string | null, travelers?: number }>()
defineEmits<{ open: [] }>()

const meta = computed(() => CATEGORY_META[props.offer.category])
const icon = computed(() => offerIcon(props.offer.category, props.offer.kind))
const best = computed(() => props.offer.highlights?.includes('best_value'))
const heading = computed(() => {
  if (props.offer.kind === 'flight') return t('Passagem aérea')
  if (props.offer.kind === 'bus') return t('Ônibus')
  return KIND_LABELS[props.offer.kind]
})
const isFree = computed(() => props.offer.price !== null && Number(props.offer.price) === 0)
const unitLabel = computed(() => {
  const o = props.offer
  if (o.category === 'transport') return `${o.direction === 'return' ? 'volta' : 'ida'}, ${PRICE_UNIT_LABELS[o.price_unit ?? 'per_person']}`
  if (o.price_unit === 'per_night') return '/noite'
  return PRICE_UNIT_LABELS[o.price_unit ?? 'per_person']
})
</script>

<template>
  <article class="relative">
    <span
      v-if="best"
      class="absolute -top-2.5 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-highlight px-3 py-1 text-xs font-bold text-highlight-fg shadow-sm"
    >
      <Star class="size-3.5" aria-hidden="true" /> {{ t('Melhor custo-benefício') }}
    </span>
    <button
      type="button"
      :class="['tap card flex w-full overflow-hidden text-left transition hover:shadow-float', best && 'ring-2 ring-highlight']"
      @click="$emit('open')"
    >
      <div :class="['w-[clamp(4.5rem,22vw,6rem)] shrink-0 self-stretch sm:w-36', offer.kind === 'flight' && 'bg-white']">
        <OffersPhoto :offer="offer" :destination="destination" class="size-full" />
      </div>
      <!-- Celular: o preço vai abaixo dos detalhes, para o título não ser cortado; em telas largas, fica à direita. -->
      <div class="flex min-w-0 flex-1 flex-col gap-2 p-3 min-[420px]:flex-row sm:p-3.5">
        <div class="min-w-0 flex-1">
          <h3 class="flex items-center gap-1.5 font-display text-base leading-tight font-extrabold">
            <component :is="icon" :class="['size-5 shrink-0', meta.text]" aria-hidden="true" />
            <span class="min-w-0">{{ heading }}</span>
          </h3>
          <template v-if="offer.category === 'transport'">
            <p class="mt-1 text-[0.8rem] leading-snug text-muted">{{ offer.origin_name }} → {{ offer.destination_name }}</p>
            <p class="text-[0.8rem] leading-snug text-muted">
              {{ offer.direction ? DIRECTION_LABELS[offer.direction] : t('Ida') }}: {{ offer.provider === 'serpapi_flights' ? formatLocalDateTime(offer.departure_local) : formatDateTime(offer.departure_at) }}
              <template v-if="offer.duration_minutes"> • ~{{ formatDuration(offer.duration_minutes) }}</template>
            </p>
            <p class="mt-1.5 text-[0.8rem] font-semibold">{{ offer.title }}</p>
            <p v-if="offer.kind === 'flight' && (offer.highlights?.includes('cheapest') || offer.highlights?.includes('fastest'))" class="mt-1.5 flex flex-wrap gap-1">
              <UiBadge v-if="offer.highlights?.includes('cheapest')" tone="success">{{ HIGHLIGHT_LABELS.cheapest }}</UiBadge>
              <UiBadge v-if="offer.highlights?.includes('fastest')" tone="info">{{ HIGHLIGHT_LABELS.fastest }}</UiBadge>
            </p>
          </template>
          <template v-else>
            <p class="mt-1 truncate text-[0.85rem] font-semibold">{{ offer.title }}</p>
            <p v-if="offer.address" class="flex items-center gap-1 truncate text-[0.8rem] text-muted">
              <MapPin class="size-3.5 shrink-0" aria-hidden="true" /> {{ offer.address }}
            </p>
            <p v-if="offer.cuisine" class="text-[0.8rem] text-muted">{{ offer.cuisine }}</p>
            <OffersStars :rating="offer.rating" :count="offer.rating_count" class="mt-1" />
            <div v-if="offer.category === 'accommodation'" class="mt-2 flex flex-wrap gap-1.5" aria-hidden="true">
              <span class="inline-flex items-center gap-1 rounded-md bg-go-soft px-2 py-0.5 text-[0.7rem] font-semibold text-go-soft-fg"><BedDouble class="size-3" /> {{ KIND_LABELS[offer.kind] }}</span>
              <span v-if="offer.rating && Number(offer.rating) >= 4.5" class="inline-flex items-center gap-1 rounded-md bg-go-soft px-2 py-0.5 text-[0.7rem] font-semibold text-go-soft-fg"><ThumbsUp class="size-3" /> {{ t('Bem avaliada') }}</span>
            </div>
          </template>
        </div>
        <div class="flex shrink-0 items-end justify-end text-right min-[420px]:flex-col min-[420px]:justify-between">
          <ChevronRight class="hidden size-5 text-muted min-[420px]:block" aria-hidden="true" />
          <div>
            <p v-if="!isFree && offer.price !== null" class="text-[0.7rem] text-muted">{{ t('A partir de') }}</p>
            <p v-if="isFree" class="font-display text-xl font-extrabold text-go">{{ t('Grátis') }}</p>
            <p v-else-if="offer.price === null" class="text-sm font-semibold text-muted">{{ t('Preço não') }}<br>{{ t('informado') }}</p>
            <p v-else class="font-display text-[1.4rem] leading-none font-extrabold tracking-tight whitespace-nowrap text-navy-2 sm:text-2xl dark:text-brand">
              {{ formatMoneyShort(offer.price, offer.currency) }}
            </p>
            <p v-if="offer.price !== null && !isFree" class="text-[0.7rem] leading-tight text-muted">{{ unitLabel }}</p>
          </div>
        </div>
      </div>
    </button>
    <!-- Hospedagem: sites comparados e reserva pelo parceiro (fora do botão do card, para não aninhar controles) -->
    <div v-if="offer.category === 'accommodation' && (offer.deals?.length || offer.booking_links?.length)" class="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
      <p v-if="offer.deals?.length" class="text-xs text-muted">
        {{ t('{a} {b} com preço', { a: offer.deals.length, b: offer.deals.length === 1 ? t('site') : t('sites') }) }}<template v-if="offer.deals.length > 1"> {{ t('· menor:') }} <strong class="text-fg">{{ offer.deals[0]!.source }}</strong></template>
      </p>
      <UiButton
        v-for="link in offer.booking_links"
        :key="link.partner"
        :to="link.url"
        variant="soft-go"
        size="sm"
        target="_blank"
        rel="sponsored noopener noreferrer nofollow"
        :icon-right="ExternalLink"
        class="ml-auto"
      >{{ t('{a} na {b}', { a: link.matches_property ? t('Reservar') : t('Consultar'), b: link.label }) }}</UiButton>
      <p v-if="offer.booking_links?.length" class="w-full text-right text-xs leading-snug text-muted">
        {{ offer.booking_links[0]!.disclosure }}
      </p>
    </div>
  </article>
</template>
