<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Card vertical (modelo desktop "Hospedagens" e "Onde comer"): foto com coração,
 * nome, estrelas, preço e botão verde suave "Ver detalhes" — ou etiquetas para restaurantes.
 */
import type { Offer } from '~/types'

const props = defineProps<{ offer: Offer, destination?: string | null }>()
defineEmits<{ open: [] }>()

const priceLevel = computed(() => {
  const price = Number(props.offer.price ?? 0)
  return price <= 50 ? '$' : price <= 120 ? '$$' : '$$$'
})
</script>

<template>
  <article class="card relative flex h-full flex-col overflow-hidden">
    <OffersPhoto :offer="offer" :destination="destination" favorite class="z-10 aspect-[16/10]" />
    <div class="flex flex-1 flex-col p-3">
      <h3 class="truncate font-display font-extrabold">{{ offer.title }}</h3>
      <OffersStars :rating="offer.rating" :count="offer.rating_count" class="mt-0.5" />

      <template v-if="offer.category === 'restaurant'">
        <div class="mt-2 flex flex-wrap gap-1.5">
          <span v-if="offer.cuisine" class="rounded-md bg-brand-soft px-2 py-0.5 text-[0.72rem] font-semibold text-brand-soft-fg">{{ offer.cuisine }}</span>
          <span v-if="offer.price !== null" class="rounded-md bg-go-soft px-2 py-0.5 text-[0.72rem] font-bold text-go-soft-fg" :title="t('Faixa de preço estimada: {a} por pessoa', { a: formatMoney(offer.price, offer.currency) })">{{ priceLevel }}</span>
        </div>
      </template>
      <template v-else>
        <p class="mt-2 font-display text-lg leading-tight font-extrabold">
          <UiMoney :value="offer.price" :currency="offer.currency" />
          <span v-if="offer.price !== null" class="text-sm font-semibold text-muted"> /{{ offer.price_unit === 'per_night' ? t('diária') : PRICE_UNIT_LABELS[offer.price_unit ?? 'per_person'] }}</span>
        </p>
      </template>
      <div v-if="offer.category !== 'restaurant'" class="mt-auto pt-3"><UiButton variant="soft-go" size="sm" block @click="$emit('open')">{{ t('Ver detalhes') }}</UiButton></div>
      <button v-else type="button" class="absolute inset-0 rounded-(--radius-card)" :aria-label="t('Ver detalhes de {a}', { a: offer.title })" @click="$emit('open')" />
    </div>
  </article>
</template>
