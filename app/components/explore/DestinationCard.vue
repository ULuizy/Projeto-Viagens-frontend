<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Card de destino com foto grande.
 * - "feature" (Explorar): foto, nome/UF, descrição curta, interesses e botões "Ver detalhes" e "Planejar".
 * - "tile" (Início, "Inspire-se"): cartão compacto de rolagem horizontal.
 * O cartão inteiro leva à página do destino; "Planejar" abre o planejador com o destino preenchido.
 */
import { ArrowRight } from '~/icons'
import type { Destination } from '~/design/destinations'

const props = withDefaults(defineProps<{ destination: Destination, variant?: 'feature' | 'tile' }>(), { variant: 'feature' })
const detailLink = computed(() => `/explorar/${props.destination.key}`)
const planLink = computed(() => ({ path: '/viagens/nova', query: { destino: `${props.destination.name} (${props.destination.state})` } }))
const tagline = computed(() => INTEREST_LABELS[props.destination.interests[0]!])
</script>

<template>
  <article v-if="variant === 'tile'" class="card card-interactive group relative w-64 shrink-0 snap-start overflow-hidden sm:w-72">
    <div class="relative aspect-[16/10] overflow-hidden">
      <MediaPicture :destination="destination.name" :alt="t('Foto de {a}', { a: destination.name })" scene="city" class="size-full transition-transform duration-500 group-hover:scale-105" />
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" aria-hidden="true" />
      <div class="absolute inset-x-3.5 bottom-3 text-white">
        <h3 class="font-display text-lg leading-tight font-extrabold">
          <NuxtLink :to="detailLink" class="after:absolute after:inset-0 focus-visible:outline-none">{{ destination.name }} – {{ destination.state }}</NuxtLink>
        </h3>
        <p class="text-sm text-white/90">{{ tagline }}</p>
      </div>
    </div>
  </article>

  <article v-else class="card card-interactive group relative flex h-full flex-col overflow-hidden">
    <div class="relative aspect-[16/10] overflow-hidden">
      <MediaPicture :destination="destination.name" :alt="t('Foto de {a}', { a: destination.name })" scene="city" class="size-full transition-transform duration-500 group-hover:scale-105" />
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" aria-hidden="true" />
      <span class="absolute top-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-bold text-white">{{ destination.region }}</span>
      <div class="absolute inset-x-4 bottom-3 text-white">
        <h3 class="font-display text-xl leading-tight font-extrabold">
          <NuxtLink :to="detailLink" class="after:absolute after:inset-0 focus-visible:outline-none">{{ destination.name }} – {{ destination.state }}</NuxtLink>
        </h3>
        <p class="line-clamp-2 text-sm text-white/90">{{ destination.text }}</p>
      </div>
    </div>
    <div class="flex flex-1 items-center gap-3 p-3.5">
      <ul class="flex min-w-0 flex-1 flex-wrap gap-1.5">
        <li v-for="i in destination.interests.slice(0, 3)" :key="i" class="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-soft-fg">{{ INTEREST_LABELS[i] }}</li>
      </ul>
      <UiButton :to="planLink" variant="soft-go" size="sm" class="relative z-10 shrink-0" :icon-right="ArrowRight">{{ t('Planejar') }}</UiButton>
    </div>
  </article>
</template>
