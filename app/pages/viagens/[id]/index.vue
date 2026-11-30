<script setup lang="ts">
import { CalendarDays, Pencil, RotateCw, Users, Wallet } from '~/icons'

definePageMeta({ middleware: 'auth', topBar: 'overlay', back: '/viagens' })

const api = useApi()
const id = Number(useRoute().params.id)
const { data: trip } = useAsyncData(`trip-${id}`, () => api.trips.get(id), { server: false })
useHead(() => ({ title: trip.value ? `${trip.value.origin} → ${trip.value.destination}` : 'Viagem' }))

const { run: searchAgain, pending: searching } = useAction(async () => {
  const job = await api.search.start(id)
  await navigateTo({ path: `/viagens/${id}/pesquisa`, query: { pesquisa: job.id } })
}, { notifyError: true })
</script>

<template>
  <div class="space-y-5">
    <MediaHeroBanner :destination="trip?.destination" scene="city" size="compact" class="md:min-h-60!">
      <div v-if="trip" class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-white/85">{{ trip.origin }} →</p>
          <h1 class="font-display text-4xl leading-tight font-extrabold md:text-5xl">{{ trip.destination }}</h1>
          <ul class="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
            <li class="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur"><CalendarDays class="size-4" aria-hidden="true" /> {{ formatDateRange(trip.start_date, trip.end_date) }}</li>
            <li class="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur"><Users class="size-4" aria-hidden="true" /> {{ pluralize(trip.travelers ?? 1, 'viajante') }}</li>
            <li class="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur"><Wallet class="size-4" aria-hidden="true" /> {{ formatMoneyShort(trip.total_budget) }}</li>
          </ul>
        </div>
        <div class="flex gap-2">
          <UiButton variant="light" size="sm" :icon="RotateCw" :loading="searching" @click="searchAgain()">Pesquisar de novo</UiButton>
          <UiButton variant="light" size="sm" :icon="Pencil" :to="`/viagens/${id}/editar`">Editar</UiButton>
        </div>
      </div>
    </MediaHeroBanner>

    <DashboardTripDashboard :trip-id="id" />
  </div>
</template>
