<script setup lang="ts">
/**
 * Painel da viagem (modelo desktop): grade de 12 colunas no computador,
 * blocos empilhados no celular. Conectado à última pesquisa e ao roteiro da viagem.
 */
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

const { run: generate, pending: generating } = useAction(async () => {
  const itinerary = await api.itineraries.create(props.tripId, { generate: true })
  useNotificationsStore().notify('Roteiro pronto! Revise os horários e o orçamento. ✨')
  await navigateTo(`/roteiros/${itinerary.id}`)
}, { notifyError: true })
</script>

<template>
  <UiAsyncState :pending="pending && !data" :error="error" skeleton="detail" @retry="refresh">
    <div v-if="data" class="grid grid-cols-1 gap-4 lg:grid-cols-12">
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
      <DashboardFoodSection :offers="data.offers.restaurant" :destination="data.trip.destination" :results-link="results('restaurant')" class="lg:col-span-3" @open="o => (selected = o)" />
      <DashboardAttractionsSection :offers="data.offers.attraction" :destination="data.trip.destination" :results-link="results('attraction')" class="lg:col-span-3" @open="o => (selected = o)" />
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
