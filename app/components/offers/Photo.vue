<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Foto ou logotipo da oferta fornecido pela API.
 */
import type { Offer } from '~/types'

/** `full`: tela de detalhes, onde a foto sempre carrega. Em listas, `defer_image` poupa a consulta paga. */
const props = defineProps<{ offer: Offer, destination?: string | null, favorite?: boolean, full?: boolean }>()
const deferred = computed(() => Boolean(props.offer.defer_image) && !props.full)
const image = computed(() => (deferred.value ? { src: undefined, illustrative: false } : offerImage(props.offer, props.destination)))
</script>

<template>
  <MediaPicture class="relative" :src="image.src" :alt="offer.kind === 'flight' ? t('Companhia: {a}', { a: offer.title }) : t('Foto de {a}', { a: offer.title })" :scene="offerScene(offer)" :contain="offer.kind === 'flight'">
    <span
      v-if="offer.kind !== 'flight' && offer.image_credit && !deferred"
      class="absolute bottom-1.5 left-1.5 max-w-[85%] truncate rounded-md bg-black/60 px-1.5 py-0.5 text-[0.58rem] font-semibold text-white"
    >{{ t('Foto: {a}', { a: offer.image_credit }) }}</span>
    <span v-if="deferred" class="absolute inset-x-1 bottom-1.5 rounded-md bg-black/60 px-1 py-0.5 text-center text-[0.58rem] leading-tight font-semibold text-white">{{ t('Abra para ver a foto') }}</span>
    <OffersFavoriteButton v-if="favorite" :offer-id="offer.id" :title="offer.title" class="absolute top-2 right-2" />
  </MediaPicture>
</template>
