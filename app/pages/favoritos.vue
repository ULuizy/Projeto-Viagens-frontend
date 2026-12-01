<script setup lang="ts">
import { Heart } from '~/icons'
import type { Favorite, Offer } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: 'Favoritos' })

const api = useApi()
const favorites = useFavoritesStore()
const { data, pending, error, refresh } = useAsyncData('favorites', () => api.favorites.list(), { server: false })

// Some da lista assim que é desfavoritado.
const visible = computed(() => (data.value?.results ?? []).filter(f => favorites.has(f.offer.id)))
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
    <header>
      <h1 class="font-display text-3xl font-extrabold">Favoritos</h1>
      <p class="text-muted">Opções que você salvou tocando no coração.</p>
    </header>

    <UiAsyncState :pending="pending" :error="error" :empty="!visible.length" skeleton="list" @retry="refresh">
      <template #empty>
        <UiEmptyState :icon="Heart" title="Nenhum favorito ainda" text="Toque no coração das hospedagens, restaurantes e passeios para guardá-los aqui.">
          <UiButton to="/viagens">Ver minhas viagens</UiButton>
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
