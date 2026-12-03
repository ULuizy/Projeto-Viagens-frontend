<script setup lang="ts">
import { t as tr } from '~/i18n'
import { Luggage, Plus } from '~/icons'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: tr('Minhas viagens') })

const api = useApi()
const page = ref(1)
const { data, pending, error, refresh } = useAsyncData('trips', () => api.trips.list(page.value), {
  watch: [page],
  server: false,
})

// Só a viagem futura mais próxima é a "Próxima viagem".
const nextTripId = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = (data.value?.results ?? []).filter(t => t.end_date >= today && t.start_date > today).sort((a, b) => a.start_date.localeCompare(b.start_date))
  return upcoming[0]?.id
})
</script>

<template>
  <div class="space-y-6">
    <UiPageTitle :title="tr('Minhas viagens')" :subtitle="tr('Continue planejando ou confira suas viagens.')">
      <template #actions>
        <UiButton to="/viagens/nova" variant="go" :icon="Plus">{{ tr('Nova viagem') }}</UiButton>
      </template>
    </UiPageTitle>

    <UiAsyncState :pending="pending" :error="error" :empty="data?.count === 0" @retry="refresh">
      <template #empty>
        <UiEmptyState :icon="Luggage" :title="tr('Nenhuma viagem ainda')" :text="tr('Conte para onde quer ir, quando e quanto quer gastar. A gente monta o roteiro com você.')">
          <UiButton to="/viagens/nova" variant="cta" size="lg" :icon="Plus">{{ tr('Planejar minha primeira viagem') }}</UiButton>
        </UiEmptyState>
      </template>
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        <li v-for="(trip, index) in data?.results" :key="trip.id" class="animate-rise" :style="{ animationDelay: `${index * 50}ms` }">
          <TripsCard :trip="trip" :highlight="trip.id === nextTripId" />
        </li>
      </ul>
      <nav v-if="data && (data.next || data.previous)" class="mt-6 flex justify-center gap-2" :aria-label="tr('Paginação')">
        <UiButton variant="secondary" size="sm" :disabled="!data.previous" @click="page--">{{ tr('Anterior') }}</UiButton>
        <UiButton variant="secondary" size="sm" :disabled="!data.next" @click="page++">{{ tr('Próxima') }}</UiButton>
      </nav>
    </UiAsyncState>
  </div>
</template>
