<script setup lang="ts">
/**
 * Foto da oferta: do fornecedor (real) ou ilustrativa, com o aviso "Imagem ilustrativa".
 * Sem foto disponível, mostra a ilustração vetorial equivalente.
 */
import type { Offer } from '~/types'

const props = defineProps<{ offer: Offer, destination?: string | null, favorite?: boolean }>()
const image = computed(() => offerImage(props.offer, props.destination))
</script>

<template>
  <MediaPicture class="relative" :src="image.src" :alt="image.illustrative ? '' : `Foto de ${offer.title}`" :scene="offerScene(offer)">
    <span
      v-if="image.illustrative && image.src"
      class="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.58rem] font-semibold whitespace-nowrap text-white"
    >Imagem ilustrativa</span>
    <OffersFavoriteButton v-if="favorite" :offer-id="offer.id" :title="offer.title" class="absolute top-2 right-2" />
  </MediaPicture>
</template>
