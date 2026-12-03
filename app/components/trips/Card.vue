<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Card de viagem (Minhas viagens): foto com status (próxima, em andamento ou concluída),
 * destino, datas, viajantes, orçamento e acesso rápido para continuar o planejamento.
 */
import { ArrowRight, CalendarDays, Users, Wallet } from '~/icons'
import type { Trip } from '~/types'

/** `highlight`: só a viagem mais próxima leva o selo "Próxima viagem"; as demais futuras são "Planejadas". */
const props = defineProps<{ trip: Trip, highlight?: boolean }>()
const today = new Date().toISOString().slice(0, 10)
const status = computed(() => {
  if (props.trip.end_date < today) return { label: t('Concluída'), tone: 'bg-neutral-soft text-neutral-soft-fg', done: true }
  if (props.trip.start_date <= today) return { label: t('Em andamento'), tone: 'bg-brand text-on-brand', done: false }
  if (props.highlight) return { label: t('Próxima viagem'), tone: 'bg-go text-on-go', done: false }
  return { label: t('Planejada'), tone: 'bg-surface text-fg', done: false }
})
</script>

<template>
  <article :class="['card card-interactive group relative flex h-full flex-col overflow-hidden', status.done && 'opacity-90']">
    <div class="relative aspect-[16/9] overflow-hidden">
      <MediaPicture :destination="trip.destination" :alt="t('Foto de {a}', { a: trip.destination })" scene="city" :class="['size-full transition-transform duration-500 group-hover:scale-105', status.done && 'grayscale-[40%]']" />
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/15 to-transparent" aria-hidden="true" />
      <span :class="['absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold', status.tone]">{{ status.label }}</span>
      <div class="absolute inset-x-4 bottom-3 text-white">
        <h2 class="font-display text-2xl leading-tight font-extrabold">
          {{ trip.destination }}
        </h2>
        <p class="text-sm font-semibold text-white/90">{{ t('de {a}', { a: trip.origin }) }}</p>
      </div>
    </div>
    <div class="flex flex-1 flex-col gap-3 p-4">
      <ul class="space-y-1.5 text-sm">
        <li class="flex items-center gap-2"><CalendarDays class="size-4 text-brand" aria-hidden="true" /> {{ formatDateRange(trip.start_date, trip.end_date) }}</li>
        <li class="flex items-center gap-2 text-muted"><Users class="size-4 text-brand" aria-hidden="true" /> {{ pluralize(trip.travelers ?? 1, t('viajante')) }} · {{ pluralize(trip.nights, t('noite')) }}</li>
      </ul>
      <div class="flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-2.5">
        <Wallet class="size-6 shrink-0 text-brand" aria-hidden="true" />
        <p class="text-xs text-muted">{{ t('Orçamento') }} <span class="block font-display text-lg leading-tight font-extrabold text-fg">{{ formatMoneyShort(trip.total_budget, trip.currency) }}</span></p>
      </div>
      <!-- `after:inset-0` estica o link para o card inteiro; por isso ele não pode ficar dentro de um elemento posicionado. -->
      <NuxtLink
        :to="`/viagens/${trip.id}`"
        :aria-label="`${status.done ? 'Ver viagem' : 'Continuar planejamento'}: ${trip.destination}`"
        :class="['mt-auto flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 text-sm font-bold after:absolute after:inset-0', status.done ? 'border-line text-muted' : 'border-brand text-brand']"
      >
        {{ status.done ? t('Ver viagem') : t('Continuar planejamento') }} <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
    </div>
  </article>
</template>
