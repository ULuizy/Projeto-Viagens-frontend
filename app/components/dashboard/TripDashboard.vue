<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Painel da viagem (modelo desktop): grade de 12 colunas no computador,
 * blocos empilhados no celular. Conectado à última pesquisa e ao roteiro da viagem.
 */
import { BedDouble, Camera, Plane, Search, Sparkles, UtensilsCrossed, WandSparkles } from '~/icons'
import type { Offer } from '~/types'

const props = defineProps<{ tripId: number }>()
const api = useApi()
const id = computed(() => props.tripId)
const { data, pending, error, refresh } = useTripDashboard(id)

const selected = ref<Offer | null>(null)
const results = (category: string) =>
  `/viagens/${props.tripId}/pesquisa?aba=${category}${data.value?.job ? `&pesquisa=${data.value.job.id}` : ''}`

const { run: add, pending: adding } = useAddToItinerary(() => {
  selected.value = null
  void refresh()
})

const actions = useTripActions(() => props.tripId)
const generating = actions.generate.pending
const generate = actions.generate.run
const progress = computed(() => tripProgress(data.value?.job, data.value?.itinerary ? 1 : 0))
const busy = computed(() => actions.search.pending.value || actions.generate.pending.value)
const primaryIcon = computed(() => ({ search: Search, watch: Search, generate: WandSparkles, itinerary: Sparkles })[progress.value.next.kind])

async function primary() {
  const next = progress.value.next
  const d = data.value
  if (next.kind === 'search') await actions.search.run()
  else if (next.kind === 'generate') await actions.generate.run()
  else if (next.kind === 'itinerary' && d?.itinerary) await navigateTo(`/roteiros/${d.itinerary.id}`)
  else if (next.kind === 'watch' && d?.job) await navigateTo({ path: `/viagens/${props.tripId}/pesquisa`, query: { pesquisa: d.job.id } })
}

const PLAN_TILES = [
  { icon: Plane, title: t('Voos'), text: t('Todas as companhias, com preço, duração e escalas.') },
  { icon: BedDouble, title: t('Hospedagens'), text: t('Diária, total da estadia, nota e preço em cada site.') },
  { icon: UtensilsCrossed, title: t('Restaurantes'), text: t('Bem avaliados e perto do seu destino.') },
  { icon: Camera, title: t('Passeios'), text: t('Atrações e experiências, com horários e valores.') },
]
</script>

<template>
  <UiAsyncState :pending="pending && !data" :error="error" skeleton="detail" @retry="refresh">
    <div v-if="data" class="space-y-4">
      <!-- Próximo passo: onde a viagem está e o que fazer agora -->
      <section class="card flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5" :aria-label="t('Próximo passo')">
        <div class="min-w-0 space-y-2.5 md:flex-1">
          <TripsProgressSteps :steps="progress.steps" />
          <p class="text-sm text-muted">{{ progress.next.hint }}</p>
        </div>
        <UiButton variant="go" size="lg" :icon="primaryIcon" :loading="busy" class="md:shrink-0" @click="primary">{{ progress.next.label }}</UiButton>
      </section>

      <!-- Ainda sem pesquisa: explica o que será pesquisado, em vez de uma grade de blocos vazios -->
      <section v-if="!data.job" class="card p-5 md:p-7" aria-labelledby="o-que-pesquisar">
        <h2 id="o-que-pesquisar" class="font-display text-2xl font-extrabold">{{ t('O que vamos pesquisar para {a}', { a: data.trip.destination }) }}</h2>
        <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="tile in PLAN_TILES" :key="tile.title" class="rounded-2xl bg-surface-2 p-4">
            <component :is="tile.icon" class="size-7 text-brand" aria-hidden="true" />
            <p class="mt-2 font-display font-extrabold">{{ tile.title }}</p>
            <p class="mt-0.5 text-sm text-muted">{{ tile.text }}</p>
          </li>
        </ul>
        <p class="mt-4 text-sm text-muted">{{ t('Orçamento de {a} para {b}. Você pode ajustar tudo em “Editar”.', { a: formatMoneyShort(data.trip.total_budget, data.trip.currency), b: pluralize(data.trip.travelers ?? 1, t('viajante')) }) }}</p>
      </section>

      <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <DashboardTransportCompare :offers="data.offers.transport" :trip-id="tripId" :job-id="data.job?.id" class="lg:col-span-4" />
      <DashboardStaysSection :offers="data.offers.accommodation" :destination="data.trip.destination" :results-link="results('accommodation')" class="lg:col-span-5" @open="o => (selected = o)" />
      <DashboardItineraryTimeline
        :trip="data.trip"
        :itinerary="data.itinerary"
        :can-generate="Boolean(data.job?.offers_count)"
        :generating="generating"
        class="lg:col-span-3 lg:row-span-2"
        @generate="generate()"
      />
      <DashboardCostSummary :trip="data.trip" :summary="data.itinerary?.summary ?? null" :itinerary-id="data.itinerary?.id" :results-link="`${results('accommodation')}&ordem=price`" class="lg:col-span-3" />
      <DashboardFoodSection :pending="data.job.pending_categories.includes('restaurant')" :offers="data.offers.restaurant" :destination="data.trip.destination" :results-link="results('restaurant')" class="lg:col-span-3" @open="o => (selected = o)" />
      <DashboardAttractionsSection :pending="data.job.pending_categories.includes('attraction')" :offers="data.offers.attraction" :destination="data.trip.destination" :results-link="results('attraction')" class="lg:col-span-3" @open="o => (selected = o)" />
      </div>
    </div>

    <OffersOfferDetailSheet
      :offer="selected"
      :destination="data?.trip.destination"
      :itineraries="data?.itineraries"
      :adding="adding"
      @close="selected = null"
      @add="(i, d) => selected && add(selected, i, d)"
    />
  </UiAsyncState>
</template>
