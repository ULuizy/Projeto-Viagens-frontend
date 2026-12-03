<script setup lang="ts">
import { t as tr } from '~/i18n'
/** "Passeios imperdíveis": lista com miniatura, nome, tipo e seta (como no modelo). */
import { Camera, ChevronRight } from '~/icons'
import type { Offer } from '~/types'

defineProps<{ offers: Offer[], destination: string, resultsLink: string, pending?: boolean }>()
defineEmits<{ open: [Offer] }>()

function subtitle(offer: Offer) {
  const tags = (offer.tags as string[] | undefined ?? []).map(t => INTEREST_LABELS[t as keyof typeof INTEREST_LABELS]).filter(Boolean)
  const price = offer.price !== null && Number(offer.price) === 0 ? tr('Gratuito') : null
  return [tags.slice(0, 2).join(' e '), price].filter(Boolean).join(' · ')
}
</script>

<template>
  <DashboardSection
    :icon="Camera"
    icon-class="text-brand"
    :title="tr('Passeios imperdíveis')"
    :subtitle="tr('Experiências que não podem ficar de fora do seu roteiro.')"
    :link-to="resultsLink"
    :link-label="tr('Ver mais')"
  >
    <ul v-if="offers.length" class="-mx-1 divide-y divide-line/70">
      <li v-for="offer in offers.slice(0, 3)" :key="offer.id">
        <button type="button" class="tap flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left hover:bg-surface-2" @click="$emit('open', offer)">
          <OffersPhoto :offer="offer" :destination="destination" class="h-14 w-20 shrink-0 rounded-lg" />
          <span class="min-w-0 flex-1">
            <span class="block truncate font-bold">{{ offer.title }}</span>
            <span class="block truncate text-sm text-muted">{{ subtitle(offer) }}</span>
          </span>
          <ChevronRight class="size-5 shrink-0 text-muted" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <p v-else class="text-sm text-muted">{{ pending ? tr('Toque em “Ver mais” para buscar os passeios, sem gastar outra pesquisa.') : tr('Nenhum passeio pesquisado ainda.') }}</p>
  </DashboardSection>
</template>
