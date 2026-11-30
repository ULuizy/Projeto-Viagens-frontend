<script setup lang="ts">
import { ArrowRight, Luggage } from '~/icons'
import type { Trip } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'overlay' })
useHead({ title: 'Início' })

const api = useApi()
const { data: trips } = useAsyncData('home-trips', () => api.trips.list(), { server: false })

/** Próxima viagem (a mais próxima a partir de hoje) ou, se não houver, a mais recente. */
const nextTrip = computed<Trip | undefined>(() => {
  const list = trips.value?.results ?? []
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = list.filter(t => t.end_date >= today).sort((a, b) => a.start_date.localeCompare(b.start_date))
  return upcoming[0] ?? list[0]
})
const spotlight = computed(() => {
  const destination = findDestination(nextTrip.value?.destination) ?? findDestination('Salvador')!
  return { name: destination.name, label: `${destination.name} – ${destination.state}`, text: destination.text }
})
</script>

<template>
  <div class="space-y-6">
    <PlannerHomeHero :spotlight="spotlight" />

    <section v-if="nextTrip" aria-labelledby="proxima-viagem" class="space-y-4 pt-2">
      <div class="flex items-end justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-muted">Sua próxima viagem</p>
          <h2 id="proxima-viagem" class="font-display text-2xl font-extrabold">
            {{ nextTrip.origin }} → {{ nextTrip.destination }}
          </h2>
        </div>
        <NuxtLink :to="`/viagens/${nextTrip.id}`" class="flex items-center gap-1 text-sm font-bold text-go hover:underline">
          Abrir viagem <ArrowRight class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>
      <DashboardTripDashboard :trip-id="nextTrip.id" />
    </section>

    <UiEmptyState
      v-else-if="trips && !trips.count"
      :icon="Luggage"
      title="Sua primeira viagem começa aqui"
      text="Preencha origem, destino, datas e orçamento acima e toque em “Montar roteiro”."
    />
  </div>
</template>
