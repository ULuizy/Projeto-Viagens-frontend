<script setup lang="ts">
import { t } from '~/i18n'
/**
 * "Roteiro da Viagem": linha do tempo verde por dia (Dia 1 – Qui, 10/04) com o resumo
 * das atividades reais do roteiro e o botão "Ver roteiro completo e personalizar".
 */
import { CalendarDays, MapPinned, Pencil, WandSparkles } from '~/icons'
import type { ItineraryDetail, Trip } from '~/types'

const props = defineProps<{ trip: Trip, itinerary: ItineraryDetail | null, canGenerate: boolean, generating?: boolean }>()
defineEmits<{ generate: [] }>()

const days = computed(() =>
  (props.itinerary?.days ?? []).map((day) => {
    const items = day.items
    const main = items.find(i => i.offer.category === 'attraction') ?? items.find(i => i.offer.category !== 'transport') ?? items[0]
    const text = items.length
      ? items.filter(i => i.offer.category !== 'accommodation').slice(0, 3).map(i => i.offer.title).join(', ') || items[0]!.offer.title
      : t('Dia livre para explorar.')
    return { id: day.id, number: day.number, label: t('Dia {a} – {b}', { a: day.number, b: formatShortDay(day.date, true) }), text, icon: main ? offerIcon(main.offer.category, main.offer.kind) : CalendarDays }
  }),
)
</script>

<template>
  <section class="card flex h-full flex-col overflow-hidden">
    <header class="flex items-start gap-3 bg-go-soft/70 p-4 md:p-5">
      <MapPinned class="size-9 shrink-0 text-go" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        <h2 class="font-display text-xl leading-tight font-extrabold">{{ t('Roteiro da Viagem') }}</h2>
        <p class="text-sm text-muted">{{ trip.destination }} – {{ formatDateRange(trip.start_date, trip.end_date) }} ({{ pluralize(trip.nights + 1, t('dia')) }})</p>
      </div>
      <NuxtLink v-if="itinerary" :to="`/roteiros/${itinerary.id}`" class="tap flex size-10 items-center justify-center rounded-xl text-go hover:bg-surface" :aria-label="t('Editar roteiro')">
        <Pencil class="size-5" aria-hidden="true" />
      </NuxtLink>
    </header>

    <ol v-if="itinerary" class="relative flex-1 space-y-4 p-4 pl-5 md:p-5">
      <span class="absolute top-6 bottom-6 left-[1.6rem] w-0.5 bg-go/40 md:left-[1.85rem]" aria-hidden="true" />
      <li v-for="day in days" :key="day.id" class="relative flex gap-3">
        <span class="relative z-10 mt-1 size-5 shrink-0 rounded-full border-[3px] border-go bg-surface" aria-hidden="true" />
        <component :is="day.icon" class="mt-0.5 size-6 shrink-0 text-brand" aria-hidden="true" />
        <div class="min-w-0">
          <p class="font-display font-extrabold">{{ day.label }}</p>
          <p class="line-clamp-2 text-sm text-muted">{{ day.text }}</p>
        </div>
      </li>
    </ol>
    <div v-else class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <p class="text-sm text-muted">{{ canGenerate ? t('Monte um roteiro dia a dia com as opções pesquisadas.') : t('Pesquise as opções para montar o roteiro.') }}</p>
      <UiButton v-if="canGenerate" variant="go" :icon="WandSparkles" :loading="generating" @click="$emit('generate')">{{ t('Gerar roteiro') }}</UiButton>
    </div>

    <div v-if="itinerary" class="p-4 pt-0 md:p-5 md:pt-0">
      <UiButton :to="`/roteiros/${itinerary.id}`" variant="soft-go" block :icon="CalendarDays">{{ t('Ver roteiro completo e personalizar') }}</UiButton>
    </div>
  </section>
</template>
