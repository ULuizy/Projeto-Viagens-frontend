<script setup lang="ts">
/** Card de viagem (Minhas viagens): foto do destino, rota, datas, viajantes e orçamento. */
import { CalendarDays, ChevronRight, Users, Wallet } from '~/icons'
import type { Trip } from '~/types'

const props = defineProps<{ trip: Trip }>()
const today = new Date().toISOString().slice(0, 10)
const status = computed(() =>
  props.trip.end_date < today ? 'Concluída' : props.trip.start_date <= today ? 'Em andamento' : 'Próxima',
)
</script>

<template>
  <NuxtLink :to="`/viagens/${trip.id}`" class="tap card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-float">
    <div class="relative aspect-[16/9] overflow-hidden">
      <MediaPicture :src="destinationPhoto(trip.destination)" :alt="`Foto de ${trip.destination}`" scene="city" class="size-full transition-transform duration-500 group-hover:scale-105" />
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" aria-hidden="true" />
      <span class="absolute top-3 left-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-bold text-fg">{{ status }}</span>
      <div class="absolute inset-x-4 bottom-3 text-white">
        <p class="text-sm font-semibold text-white/90">{{ trip.origin }} →</p>
        <h2 class="font-display text-2xl leading-tight font-extrabold">{{ trip.destination }}</h2>
      </div>
    </div>
    <div class="flex flex-1 items-center gap-3 p-4">
      <ul class="min-w-0 flex-1 space-y-1 text-sm">
        <li class="flex items-center gap-2"><CalendarDays class="size-4 text-brand" aria-hidden="true" /> {{ formatDateRange(trip.start_date, trip.end_date) }}</li>
        <li class="flex items-center gap-2 text-muted">
          <Users class="size-4 text-brand" aria-hidden="true" /> {{ pluralize(trip.travelers ?? 1, 'viajante') }}
          <Wallet class="ml-2 size-4 text-go" aria-hidden="true" /> <span class="font-semibold text-fg">{{ formatMoneyShort(trip.total_budget, trip.currency) }}</span>
        </li>
      </ul>
      <ChevronRight class="size-5 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </div>
  </NuxtLink>
</template>
