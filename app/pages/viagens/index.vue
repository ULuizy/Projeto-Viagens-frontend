<script setup lang="ts">
import { Luggage, Plus } from '~/icons'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: 'Minhas viagens' })

const api = useApi()
const page = ref(1)
const { data, pending, error, refresh } = useAsyncData('trips', () => api.trips.list(page.value), {
  watch: [page],
  server: false,
})
</script>

<template>
  <div class="space-y-6">
    <UiPageTitle title="Minhas viagens" subtitle="Seus planejamentos e roteiros.">
      <template #actions>
        <UiButton to="/viagens/nova" variant="go" :icon="Plus">Nova viagem</UiButton>
      </template>
    </UiPageTitle>

    <UiAsyncState :pending="pending" :error="error" :empty="data?.count === 0" @retry="refresh">
      <template #empty>
        <UiEmptyState :icon="Luggage" title="Nenhuma viagem ainda" text="Conte para onde quer ir, quando e quanto quer gastar. A gente monta o roteiro com você.">
          <UiButton to="/viagens/nova" variant="cta" size="lg" :icon="Plus">Planejar minha primeira viagem</UiButton>
        </UiEmptyState>
      </template>
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        <li v-for="(trip, index) in data?.results" :key="trip.id" class="animate-rise" :style="{ animationDelay: `${index * 50}ms` }">
          <TripsCard :trip="trip" />
        </li>
      </ul>
      <nav v-if="data && (data.next || data.previous)" class="mt-6 flex justify-center gap-2" aria-label="Paginação">
        <UiButton variant="secondary" size="sm" :disabled="!data.previous" @click="page--">Anterior</UiButton>
        <UiButton variant="secondary" size="sm" :disabled="!data.next" @click="page++">Próxima</UiButton>
      </nav>
    </UiAsyncState>
  </div>
</template>
