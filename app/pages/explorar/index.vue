<script setup lang="ts">
import { t } from '~/i18n'
import { Camera, Landmark, Mountain, Palette, Search, TreePalm, UtensilsCrossed } from '~/icons'
import type { Interest } from '~/types'

definePageMeta({ topBar: 'solid' })
useSeoMeta({ title: t('Explorar destinos'), description: t('Descubra lugares incríveis pelo Brasil e comece a planejar sua viagem.') })

type Filter = 'all' | Extract<Interest, 'beach' | 'nature' | 'history' | 'gastronomy' | 'adventure' | 'culture'>
const categories = [
  { value: 'all', label: t('Todos'), icon: Camera },
  { value: 'beach', label: t('Praias'), icon: TreePalm },
  { value: 'nature', label: t('Natureza'), icon: Mountain },
  { value: 'history', label: t('História'), icon: Landmark },
  { value: 'gastronomy', label: t('Gastronomia'), icon: UtensilsCrossed },
  { value: 'adventure', label: t('Aventura'), icon: Mountain },
  { value: 'culture', label: t('Cultura'), icon: Palette },
] satisfies { value: Filter, label: string, icon: unknown }[]

const route = useRoute()
const category = ref<Filter>(categories.some(c => c.value === route.query.categoria) ? route.query.categoria as Filter : 'all')
const query = ref('')

const filtered = computed(() => {
  const q = destinationKey(query.value)
  return DESTINATIONS.filter(d =>
    (category.value === 'all' || d.interests.includes(category.value)) && (!q || d.key.includes(q) || destinationKey(d.state) === q),
  )
})
</script>

<template>
  <div class="space-y-6">
    <UiPageTitle :title="t('Explorar destinos')" :subtitle="t('Descubra lugares incríveis pelo Brasil. Os preços aparecem quando você pesquisa a sua viagem.')" />

    <div class="space-y-4 md:flex md:items-center md:gap-4 md:space-y-0">
      <UiSearchField id="dest-q" v-model="query" :label="t('Buscar destino')" :placeholder="t('Buscar destino ou estado')" class="md:w-96 md:shrink-0" />
      <UiFilterChips v-model="category" :legend="t('Categoria')" :options="categories" />
    </div>

    <p class="sr-only" aria-live="polite">{{ t('{a} destinos encontrados', { a: filtered.length }) }}</p>
    <div v-if="filtered.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      <ExploreDestinationCard v-for="d in filtered" :key="d.key" :destination="d" />
    </div>
    <UiEmptyState v-else :icon="Search" :title="t('Nenhum destino encontrado')" :text="t('Você pode planejar qualquer cidade: é só digitá-la no planejador.')">
      <UiButton to="/viagens/nova">{{ t('Planejar viagem') }}</UiButton>
    </UiEmptyState>
  </div>
</template>
