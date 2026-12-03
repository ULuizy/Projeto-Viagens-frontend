<script setup lang="ts">
import { t } from '~/i18n'
/**
 * "Continue de onde parou" (Início): a próxima viagem em um cartão só, com a contagem regressiva, as etapas e UM botão
 * com o próximo passo. O painel completo fica na tela da viagem, para o Início não repetir essa tela.
 */
import { ArrowRight, CalendarDays, Search, Sparkles, Users, WandSparkles } from '~/icons'
import { toApiError } from '~/services/api/client'
import type { Trip } from '~/types'

const props = defineProps<{ trip: Trip }>()
const api = useApi()
const tripId = computed(() => props.trip.id)

const { data, pending } = useAsyncData(
  () => `next-trip-progress-${tripId.value}`,
  async () => {
    const id = tripId.value
    const [job, itineraries] = await Promise.all([
      api.search.latest(id).catch((e) => {
        if (toApiError(e).status === 404) return null
        throw e
      }),
      api.itineraries.listByTrip(id),
    ])
    return { job, itinerary: itineraries.results[0] ?? null }
  },
  { server: false, watch: [tripId] },
)

const progress = computed(() => tripProgress(data.value?.job, data.value?.itinerary ? 1 : 0))
const countdown = computed(() => {
  const days = daysUntil(props.trip.start_date)
  if (props.trip.end_date < new Date().toISOString().slice(0, 10)) return t('Viagem concluída')
  if (days < 0) return t('Em andamento')
  if (days === 0) return t('É hoje!')
  return days === 1 ? t('Falta 1 dia') : t('Faltam {a} dias', { a: days })
})

const actions = useTripActions(tripId)
const busy = computed(() => actions.search.pending.value || actions.generate.pending.value)

async function primary() {
  const next = progress.value.next
  if (next.kind === 'search') await actions.search.run()
  else if (next.kind === 'generate') await actions.generate.run()
  else if (next.kind === 'itinerary' && data.value?.itinerary) await navigateTo(`/roteiros/${data.value.itinerary.id}`)
  else if (next.kind === 'watch' && data.value?.job) await navigateTo({ path: `/viagens/${props.trip.id}/pesquisa`, query: { pesquisa: data.value.job.id } })
}
const icon = computed(() => ({ search: Search, watch: Search, generate: WandSparkles, itinerary: Sparkles })[progress.value.next.kind])
</script>

<template>
  <article class="card overflow-hidden md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <NuxtLink :to="`/viagens/${trip.id}`" class="group relative block min-h-48 overflow-hidden md:min-h-full" :aria-label="t('Abrir a viagem para {a}', { a: trip.destination })">
      <MediaPicture :destination="trip.destination" :alt="t('Foto de {a}', { a: trip.destination })" scene="city" class="absolute inset-0 transition-transform duration-500 group-hover:scale-105" />
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" aria-hidden="true" />
      <span class="absolute top-3 left-3 rounded-full bg-go px-3 py-1 text-xs font-bold text-on-go">{{ countdown }}</span>
      <div class="absolute inset-x-4 bottom-3 text-white">
        <p class="text-sm font-semibold text-white/90">{{ trip.origin }} →</p>
        <h3 class="font-display text-3xl leading-tight font-extrabold">{{ trip.destination }}</h3>
      </div>
    </NuxtLink>

    <div class="flex flex-col gap-4 p-4 md:p-6">
      <ul class="flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold">
        <li class="flex items-center gap-1.5"><CalendarDays class="size-4 text-brand" aria-hidden="true" /> {{ formatDateRange(trip.start_date, trip.end_date) }}</li>
        <li class="flex items-center gap-1.5 text-muted"><Users class="size-4 text-brand" aria-hidden="true" /> {{ pluralize(trip.travelers ?? 1, t('viajante')) }} · {{ pluralize(trip.nights, t('noite')) }}</li>
        <li class="text-muted">{{ t('Orçamento') }} <strong class="text-fg">{{ formatMoneyShort(trip.total_budget, trip.currency) }}</strong></li>
      </ul>

      <div v-if="pending && !data" class="h-7 animate-pulse rounded-full bg-surface-2" aria-hidden="true" />
      <TripsProgressSteps v-else :steps="progress.steps" />

      <p v-if="data" class="text-sm text-muted">{{ progress.next.hint }}</p>

      <div class="mt-auto flex flex-wrap items-center gap-3">
        <UiButton variant="go" size="lg" :icon="icon" :loading="busy" :disabled="pending && !data" @click="primary">{{ progress.next.label }}</UiButton>
        <NuxtLink :to="`/viagens/${trip.id}`" class="flex min-h-11 items-center gap-1 text-sm font-bold text-brand hover:underline">
          {{ t('Abrir viagem') }} <ArrowRight class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>
  </article>
</template>
