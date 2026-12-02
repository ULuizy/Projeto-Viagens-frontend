<script setup lang="ts">
import { BedDouble, Camera, Compass, Heart, UtensilsCrossed } from '~/icons'
import type { Component } from 'vue'
import type { Favorite, Offer } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: 'Favoritos' })

const api = useApi()
const favorites = useFavoritesStore()
const { data, pending, error, refresh } = useAsyncData('favorites', () => api.favorites.list(), { server: false })

// Some da lista assim que é desfavoritado.
const filter = ref<'all' | 'attraction' | 'accommodation' | 'restaurant'>('all')
const filters: { value: typeof filter.value, label: string, icon?: Component }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'attraction', label: 'Atrações', icon: Camera },
  { value: 'accommodation', label: 'Hotéis', icon: BedDouble },
  { value: 'restaurant', label: 'Restaurantes', icon: UtensilsCrossed },
]
const saved = computed(() => (data.value?.results ?? []).filter(f => favorites.has(f.offer.id)))
const visible = computed(() => saved.value.filter(f => filter.value === 'all' || f.offer.category === filter.value))
const groups = computed(() => {
  const map = new Map<number, { trip: Favorite['trip'], items: Favorite[] }>()
  for (const fav of visible.value) {
    if (!map.has(fav.trip.id)) map.set(fav.trip.id, { trip: fav.trip, items: [] })
    map.get(fav.trip.id)!.items.push(fav)
  }
  return [...map.values()]
})

const selected = ref<{ offer: Offer, destination: string } | null>(null)
</script>

<template>
  <div class="space-y-6">
    <UiPageTitle title="Favoritos" subtitle="Seus lugares preferidos em um só lugar." />
    <UiFilterChips v-if="saved.length" v-model="filter" legend="Tipo de favorito" :options="filters" />

    <UiAsyncState :pending="pending" :error="error" :empty="!visible.length" skeleton="list" @retry="refresh">
      <template #empty>
        <UiEmptyState
          :icon="Heart"
          :title="saved.length ? 'Nenhum favorito nesta categoria' : 'Nenhum favorito ainda'"
          :text="saved.length ? 'Escolha outra categoria para ver o que você salvou.' : 'Toque no coração das hospedagens, restaurantes e passeios dos resultados de pesquisa para guardá-los aqui.'"
        >
          <div class="flex flex-wrap justify-center gap-2">
            <UiButton to="/explorar" :icon="Compass">Descobrir destinos</UiButton>
            <UiButton to="/viagens" variant="secondary">Ver minhas viagens</UiButton>
          </div>
        </UiEmptyState>
      </template>
      <section v-for="group in groups" :key="group.trip.id" class="space-y-3">
        <h2 class="font-display text-xl font-extrabold">
          <NuxtLink :to="`/viagens/${group.trip.id}`" class="hover:underline">{{ group.trip.origin }} → {{ group.trip.destination }}</NuxtLink>
          <span class="ml-2 text-sm font-semibold text-muted">{{ formatDateRange(group.trip.start_date, group.trip.end_date) }}</span>
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          <OffersOfferTile
            v-for="fav in group.items"
            :key="fav.id"
            :offer="fav.offer"
            :destination="group.trip.destination"
            @open="selected = { offer: fav.offer, destination: group.trip.destination }"
          />
        </div>
      </section>
    </UiAsyncState>

    <OffersOfferDetailSheet :offer="selected?.offer ?? null" :destination="selected?.destination" @close="selected = null" />
  </div>
</template>
