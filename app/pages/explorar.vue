<script setup lang="ts">
import { Search } from '~/icons'

definePageMeta({ topBar: 'solid' })
useSeoMeta({ title: 'Descobrir destinos', description: 'Inspire-se com destinos pelo Brasil e comece a planejar sua viagem.' })

const regions = ['Todos', 'Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste', 'Norte'] as const
const region = ref<(typeof regions)[number]>('Todos')
const query = ref('')

const filtered = computed(() => {
  const q = destinationKey(query.value)
  return DESTINATIONS.filter(d =>
    (region.value === 'Todos' || d.region === region.value) && (!q || d.key.includes(q)),
  )
})
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-1">
      <h1 class="font-display text-3xl font-extrabold">Descobrir destinos</h1>
      <p class="text-muted">Inspire-se e comece a planejar. Os preços aparecem quando você pesquisa a sua viagem.</p>
    </header>

    <div class="flex flex-col gap-3 md:flex-row md:items-center">
      <div class="relative md:w-80">
        <label for="dest-q" class="sr-only">Buscar destino</label>
        <Search class="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="dest-q" v-model="query" class="field-control pl-11" placeholder="Buscar destino" type="search">
      </div>
      <div class="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 no-scrollbar" role="radiogroup" aria-label="Região">
        <button
          v-for="r in regions"
          :key="r"
          role="radio"
          :aria-checked="region === r"
          :class="['tap min-h-10 shrink-0 rounded-full px-4 text-sm font-bold', region === r ? 'bg-brand text-on-brand' : 'border border-line bg-surface hover:bg-surface-2']"
          @click="region = r"
        >{{ r }}</button>
      </div>
    </div>

    <div v-if="filtered.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <ExploreDestinationCard v-for="d in filtered" :key="d.key" :destination="d" />
    </div>
    <UiEmptyState v-else :icon="Search" title="Nenhum destino encontrado" text="Você pode planejar qualquer cidade: é só digitá-la no planejador." >
      <UiButton to="/viagens/nova">Planejar viagem</UiButton>
    </UiEmptyState>
  </div>
</template>
