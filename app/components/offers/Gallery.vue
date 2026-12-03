<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Galeria de fotos do lugar (1 a 3 ou mais, vindas das APIs), com rolagem por toque, indicadores e o crédito de cada foto.
 * Com 0 ou 1 foto, mostra a foto única (ou a ilustração) como antes. Foto que falha ao carregar vira a ilustração.
 */
import type { Offer } from '~/types'

const props = defineProps<{ offer: Offer, destination?: string | null }>()
const images = computed(() => props.offer.images ?? [])
const failed = ref(new Set<number>())
const current = ref(0)
const track = ref<HTMLElement | null>(null)
// Só recebem `src` as fotos que o usuário chegou a ver: as vizinhas na rolagem lateral não são pedidas.
const seen = ref(new Set([0]))
watch(current, index => seen.value.add(index))
watch(() => props.offer.id, () => {
  current.value = 0
  failed.value = new Set()
  seen.value = new Set([0])
  track.value?.scrollTo({ left: 0 })
})

function onScroll() {
  const el = track.value
  if (el && el.clientWidth) current.value = Math.round(el.scrollLeft / el.clientWidth)
}
function go(index: number) {
  track.value?.scrollTo({ left: index * (track.value.clientWidth || 0), behavior: 'smooth' })
}
</script>

<template>
  <OffersPhoto v-if="images.length < 2" :offer="offer" :destination="destination" favorite full class="aspect-[16/9]" />
  <div v-else class="relative aspect-[16/9] overflow-hidden bg-surface-2" role="group" :aria-label="t('Fotos de {a}', { a: offer.title })">
    <div ref="track" class="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto scroll-smooth" @scroll.passive="onScroll">
      <figure v-for="(image, i) in images" :key="image.url" :class="['relative size-full shrink-0 snap-center', offer.kind === 'flight' && 'flex items-center justify-center bg-white']">
        <img
          v-if="!failed.has(i) && seen.has(i)"
          :src="image.url"
          :alt="offer.kind === 'flight' ? t('Companhia {a}: {b}', { a: i + 1, b: offer.title }) : t('Foto {a} de {b}: {c}', { a: i + 1, b: images.length, c: offer.title })"
          :loading="i === 0 ? 'eager' : 'lazy'"
          decoding="async"
          :class="['size-full', offer.kind === 'flight' ? 'max-h-[70px] max-w-[70px] object-contain' : 'object-cover']"
          @error="failed.add(i)"
        >
        <MediaScene v-else-if="failed.has(i)" :variant="offerScene(offer)" />
        <figcaption v-if="offer.kind !== 'flight' && image.credit && !failed.has(i)" class="absolute right-1.5 bottom-1.5 left-1.5 max-w-[80%] truncate rounded-md bg-black/60 px-1.5 py-0.5 text-[0.62rem] font-semibold text-white">
          <a v-if="image.credit_url" :href="image.credit_url" target="_blank" rel="noopener noreferrer nofollow" class="hover:underline">{{ t('Foto: {a}', { a: image.credit }) }}</a>
          <template v-else>{{ t('Foto: {a}', { a: image.credit }) }}</template>
        </figcaption>
      </figure>
    </div>
    <div class="absolute inset-x-0 bottom-7 flex justify-center gap-1.5" role="tablist" :aria-label="t('Escolher foto')">
      <button
        v-for="(image, i) in images"
        :key="image.url"
        type="button"
        role="tab"
        :aria-selected="current === i"
        :aria-label="t('Foto {a}', { a: i + 1 })"
        :class="['size-2 rounded-full ring-1 ring-black/30 transition', current === i ? 'w-5 bg-white' : 'bg-white/60']"
        @click="go(i)"
      />
    </div>
    <OffersFavoriteButton :offer-id="offer.id" :title="offer.title" class="absolute top-2 right-2" />
  </div>
</template>
