<script setup lang="ts">
import { t } from '~/i18n'
import { UtensilsCrossed } from '~/icons'
import type { Offer } from '~/types'

defineProps<{ offers: Offer[], destination: string, resultsLink: string, pending?: boolean }>()
defineEmits<{ open: [Offer] }>()
</script>

<template>
  <DashboardSection
    :icon="UtensilsCrossed"
    icon-class="text-brand"
    :title="t('Onde comer em {a}', { a: destination })"
    :subtitle="t('Restaurantes bem avaliados e com a cara do destino.')"
    :link-to="resultsLink"
    :link-label="t('Ver mais')"
  >
    <div v-if="offers.length" class="-mx-1 grid snap-x auto-cols-[62%] grid-flow-col gap-3 overflow-x-auto px-1 pb-1 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 no-scrollbar">
      <OffersOfferTile v-for="offer in offers.slice(0, 3)" :key="offer.id" :offer="offer" :destination="destination" class="snap-start" @open="$emit('open', offer)" />
    </div>
    <p v-else class="text-sm text-muted">{{ pending ? t('Toque em “Ver mais” para buscar os restaurantes, sem gastar outra pesquisa.') : t('Nenhum restaurante pesquisado ainda.') }}</p>
  </DashboardSection>
</template>
