<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Destaques dos voos de cada trecho: mais barato, mais rápido e melhor custo-benefício.
 * Os destaques vêm da API (critérios em `highlight_criteria`); aqui só são apresentados.
 */
import { Clock, Plane, Star, Wallet } from '~/icons'
import type { Highlight, Offer } from '~/types'

const props = defineProps<{ offers: Offer[] }>()
defineEmits<{ open: [offer: Offer] }>()

const ORDER: Highlight[] = ['cheapest', 'fastest', 'best_value']
const ICONS = { cheapest: Wallet, fastest: Clock, best_value: Star } as const

const groups = computed(() =>
  (['outbound', 'return'] as const)
    .map(direction => ({
      direction,
      picks: ORDER
        .map(highlight => ({ highlight, offer: props.offers.find(o => o.kind === 'flight' && o.direction === direction && o.highlights?.includes(highlight)) }))
        .filter((pick): pick is { highlight: Highlight, offer: Offer } => !!pick.offer),
    }))
    .filter(group => group.picks.length),
)
</script>

<template>
  <section v-if="groups.length" class="space-y-3" :aria-label="t('Destaques dos voos')">
    <div v-for="group in groups" :key="group.direction">
      <h2 class="mb-2 flex items-center gap-2 text-sm font-bold text-muted"><Plane class="size-4" aria-hidden="true" /> {{ DIRECTION_LABELS[group.direction] }}</h2>
      <ul class="grid gap-3 sm:grid-cols-3">
        <li v-for="pick in group.picks" :key="pick.highlight">
          <button type="button" class="tap card card-interactive flex h-full w-full flex-col gap-1 p-3.5 text-left" @click="$emit('open', pick.offer)">
            <span class="flex items-center gap-1.5 text-xs font-bold text-go-soft-fg">
              <component :is="ICONS[pick.highlight]" class="size-4 text-go" aria-hidden="true" /> {{ HIGHLIGHT_LABELS[pick.highlight] }}
            </span>
            <span class="font-display text-xl leading-tight font-extrabold text-navy-2 dark:text-brand">{{ formatMoneyShort(pick.offer.price, pick.offer.currency) }}</span>
            <span class="text-xs text-muted">{{ PRICE_UNIT_LABELS[pick.offer.price_unit ?? 'per_person'] }}</span>
            <span class="truncate text-sm font-semibold">{{ pick.offer.airlines.join(', ') || pick.offer.title }}</span>
            <span class="text-xs text-muted">
              {{ formatStops(pick.offer.stops) }}<template v-if="pick.offer.duration_minutes"> · {{ formatDuration(pick.offer.duration_minutes) }}</template>
            </span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
