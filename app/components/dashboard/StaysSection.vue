<script setup lang="ts">
import { t } from '~/i18n'
import { BedDouble } from '~/icons'
import type { Offer } from '~/types'

defineProps<{ offers: Offer[], destination: string, resultsLink: string }>()
defineEmits<{ open: [Offer] }>()
</script>

<template>
  <DashboardSection
    :icon="BedDouble"
    icon-class="text-brand"
    :title="t('Hospedagens em {a}', { a: destination })"
    :subtitle="t('Opções bem avaliadas dentro do seu orçamento.')"
    :link-to="resultsLink"
  >
    <div v-if="offers.length" class="-mx-1 grid snap-x auto-cols-[78%] grid-flow-col gap-3 overflow-x-auto px-1 pb-1 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 no-scrollbar">
      <OffersOfferTile v-for="offer in offers.slice(0, 3)" :key="offer.id" :offer="offer" :destination="destination" class="snap-start" @open="$emit('open', offer)" />
    </div>
    <p v-else class="text-sm text-muted">{{ t('Nenhuma hospedagem pesquisada ainda.') }}</p>
  </DashboardSection>
</template>
