<script setup lang="ts">
import { t as tr } from '~/i18n'
/** "Opções para Salvador (BA)": comparação com abas, ordenação, filtros e resumo do orçamento. */
import { ArrowRight, ChevronDown, Heart, SearchX, Share2, SlidersHorizontal, WandSparkles } from '~/icons'
import { toApiError } from '~/services/api/client'
import type { Offer, OfferCategory, OfferFilters, OfferKind, OfferSort } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'solid', back: route => `/viagens/${route.params.id}` })
useHead({ title: tr('Opções') })

const api = useApi()
const route = useRoute()
const tripId = Number(route.params.id)
const { data: trip } = useAsyncData(`trip-${tripId}`, () => api.trips.get(tripId), { server: false })

// ---- pesquisa acompanhada (polling) ----
const jobId = ref<number | null>(Number(route.query.pesquisa) || null)
const loadError = ref<unknown>(null)
const polling = useSearchPolling(() => api.search.status(jobId.value!))
const job = polling.job

const { run: restartSearch, error: restartError } = useAction(async () => {
  const newJob = await api.search.start(tripId)
  jobId.value = newJob.id
  await navigateTo({ query: { ...route.query, pesquisa: newJob.id } }, { replace: true })
  await polling.start()
}, { notifyError: true })

onMounted(async () => {
  try {
    jobId.value ??= (await api.search.latest(tripId)).id
    await polling.start()
  }
  catch (e) {
    if (toApiError(e).status !== 404) {
      loadError.value = e
      return
    }
    await restartSearch()
    if (restartError.value) loadError.value = restartError.value // ex.: cota diária: mostra o motivo, sem carregar para sempre
  }
})

const { run: loadMore, pending: loadingMore } = useAction(async () => {
  // O total de ofertas muda e o `watch` abaixo recarrega a aba aberta.
  polling.job.value = await api.search.more(jobId.value!)
}, { notifyError: true })

// ---- abas e filtros ----
type Tab = 'summary' | OfferCategory
const TABS: { value: Tab, label: string }[] = [
  { value: 'summary', label: tr('Resumo') },
  { value: 'transport', label: tr('Transporte') },
  { value: 'accommodation', label: tr('Hospedagem') },
  { value: 'restaurant', label: tr('Restaurantes') },
  { value: 'attraction', label: tr('Passeios') },
]
const initialTab = TABS.find(t => t.value === route.query.aba)?.value ?? 'summary'
const tab = ref<Tab>(initialTab)
const sort = ref<OfferSort>((Object.keys(SORT_LABELS) as OfferSort[]).find(s => s === route.query.ordem) ?? (route.query.meio === 'flight' ? 'price' : 'best_value'))
const filters = ref<OfferFilters>({
  category: initialTab === 'summary' ? 'transport' : initialTab,
  kind: route.query.meio === 'flight' || route.query.meio === 'bus' ? route.query.meio : undefined,
})
const filtersOpen = ref(false)
const activeFilters = computed(() => [filters.value.kind, filters.value.direction, filters.value.max_price, filters.value.min_rating, filters.value.max_stops !== undefined, filters.value.airline, filters.value.max_duration].filter(Boolean).length)

function selectTab(value: Tab) {
  tab.value = value
  if (value !== 'summary') filters.value = { category: value }
}

// Tipo de hospedagem: filtra no servidor o que a pesquisa já trouxe (sem nova consulta à fonte).
const STAY_KINDS: { value: OfferKind | undefined, label: string }[] = [
  { value: undefined, label: tr('Todos') },
  ...(['hotel', 'pousada', 'hostel', 'apartment'] as const).map(value => ({ value, label: KIND_LABELS[value] })),
]

// ---- categorias deixadas para depois: buscadas ao abrir a aba (mesma pesquisa, sem gastar outra) ----
const isPending = (category: string) => Boolean((job.value?.pending_categories as string[] | undefined)?.includes(category))
const pendingCategories = computed(() => (job.value?.pending_categories ?? []) as OfferCategory[])
const { run: fetchCategories, pending: fetchingCategories } = useAction(async (categories: OfferCategory[]) => {
  if (!jobId.value) return
  polling.job.value = await api.search.fetchCategories(jobId.value, categories)
  await polling.start()
  await loadCurrent()
}, { notifyError: true })
// Uma tentativa automática por pesquisa e aba; depois disso, só pelo botão.
const requested = new Set<string>()
watch([tab, () => job.value?.is_finished], () => {
  const category = tab.value
  const key = `${jobId.value}-${category}`
  if (category === 'summary' || !job.value?.is_finished || !isPending(category) || requested.has(key)) return
  requested.add(key)
  void fetchCategories([category])
}, { immediate: true })

// ---- ofertas (por categoria; a aba Resumo usa as quatro) ----
const offers = reactive<Record<OfferCategory, Offer[]>>({ transport: [], accommodation: [], restaurant: [], attraction: [] })
const loading = ref(false)
const offersError = ref<unknown>(null)
const visible = computed<Offer[]>(() => (tab.value === 'summary' ? [] : offers[tab.value]))

async function load(category: OfferCategory, params: Partial<OfferFilters> = {}) {
  if (!jobId.value) return
  if (isPending(category)) return
  const response = await api.search.offers(jobId.value, { category, sort: sort.value, ...params })
  offers[category] = response.results
}

async function loadCurrent() {
  if (!jobId.value) return
  loading.value = tab.value !== 'summary' && !visible.value.length
  offersError.value = null
  try {
    if (tab.value === 'summary') {
      await Promise.all((['transport', 'accommodation', 'restaurant', 'attraction'] as const)
        .map(c => load(c, { sort: c === 'transport' ? 'price' : 'best_value' })))
    }
    else {
      await load(tab.value, { ...filters.value, category: tab.value })
    }
  }
  catch (e) {
    offersError.value = e
  }
  finally {
    loading.value = false
  }
}

watch(() => job.value?.offers_count, loadCurrent)
watch([tab, sort, filters], loadCurrent, { deep: true })

// Resumo: destaques reais de cada categoria.
function cheapest(kind: string, direction: string) {
  return offers.transport
    .filter(o => o.kind === kind && o.direction === direction && o.price !== null)
    .sort((a, b) => Number(a.estimated_total) - Number(b.estimated_total))[0]
}
const transportKind = computed(() => {
  const flight = cheapest('flight', 'outbound')
  const bus = cheapest('bus', 'outbound')
  if (flight && bus) return Number(flight.estimated_total) <= Number(bus.estimated_total) ? 'flight' : 'bus'
  return flight ? 'flight' : 'bus'
})
const summaryPicks = computed(() => [
  cheapest('flight', 'outbound'),
  cheapest('bus', 'outbound'),
  offers.accommodation[0],
  offers.attraction[0],
  offers.restaurant[0],
].filter(Boolean) as Offer[])

// Passagem informada ou excluída: atualiza as contagens e a aba aberta (sem pesquisar de novo).
const { run: reloadOffers } = useAction(async () => {
  if (jobId.value) polling.job.value = await api.search.status(jobId.value)
  await loadCurrent()
}, { notifyError: true })

// ---- detalhes, roteiro, compartilhar ----
const { data: itineraries, refresh: refreshItineraries } = useAsyncData(`trip-itineraries-${tripId}`, () => api.itineraries.listByTrip(tripId), { server: false })
const selected = ref<Offer | null>(null)
const { run: addToItinerary, pending: adding } = useAddToItinerary(() => (selected.value = null))

const { run: generate, pending: generating } = useAction(async () => {
  await completeSearch(api, tripId)
  const itinerary = await api.itineraries.create(tripId, { generate: true })
  useNotificationsStore().notify(tr('Roteiro pronto! Revise os horários e o orçamento. ✨'))
  await refreshItineraries()
  await navigateTo(`/roteiros/${itinerary.id}`)
}, { notifyError: true })

const { run: share } = useShare()
function shareResults() {
  if (!trip.value) return
  const picks = summaryPicks.value.slice(0, 3).map(o => `• ${o.title}: ${o.price === null ? 'preço não informado' : formatMoneyShort(o.price)}`)
  void share(
    tr('Opções para {a}', { a: trip.value.destination }),
    [`${formatDateRange(trip.value.start_date, trip.value.end_date)} · ${pluralize(trip.value.travelers ?? 1, 'pessoa')}`, ...picks, '', tr('Planejado com {a}', { a: BRAND.name })].join('\n'),
  )
}
</script>

<template>
  <div class="space-y-4">
    <Teleport to="#topbar-actions" defer>
      <NuxtLink to="/favoritos" class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="tr('Favoritos')"><Heart class="size-6" aria-hidden="true" /></NuxtLink>
      <button class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="tr('Compartilhar')" @click="shareResults"><Share2 class="size-6" aria-hidden="true" /></button>
    </Teleport>

    <!-- Cabeçalho: foto do destino + título + datas -->
    <header v-if="trip" class="flex items-center gap-3 md:gap-4">
      <MediaPicture :destination="trip.destination" sizes="80px" :alt="tr('Foto de {a}', { a: trip.destination })" scene="lighthouse" class="size-16 shrink-0 rounded-xl md:size-20" />
      <div class="min-w-0 flex-1">
        <h1 class="font-display text-2xl leading-tight font-extrabold md:text-3xl">{{ tr('Opções para {a}', { a: trip.destination }) }}</h1>
        <p class="text-sm text-muted">
          {{ formatDateRange(trip.start_date, trip.end_date) }} • {{ pluralize(trip.nights, tr('noite')) }} • {{ pluralize(trip.travelers ?? 1, tr('pessoa')) }}
        </p>
      </div>
      <div class="hidden gap-2 md:flex">
        <UiButton variant="secondary" size="sm" :icon="Share2" @click="shareResults">{{ tr('Compartilhar') }}</UiButton>
      </div>
    </header>

    <SearchJobStatus v-if="job && !job.is_finished" :job="job" class="card p-4" />
    <SearchDemoNotice v-if="job?.contains_demo" />

    <p v-if="tab === 'transport' && filters.kind === 'flight'" class="text-sm text-muted">{{ tr('Compare os voos por preço, horário e duração. Os preços consideram os viajantes da pesquisa (grupos acima de 9 são estimados). Abra um voo para ver onde comprar.') }}</p>

    <!-- Abas (pílulas) -->
    <div class="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 no-scrollbar" role="tablist" :aria-label="tr('Categorias')">
      <button
        v-for="t in TABS"
        :key="t.value"
        role="tab"
        :aria-selected="tab === t.value"
        :class="['tap min-h-11 shrink-0 rounded-full px-5 text-[0.95rem] font-semibold transition-colors',
                 tab === t.value ? 'bg-brand text-on-brand shadow-md shadow-brand/25' : 'bg-surface-2 text-fg hover:bg-line']"
        @click="selectTab(t.value)"
      >
        {{ t.label }}<span v-if="t.value !== 'summary' && job && !isPending(t.value)" class="ml-1.5 text-xs opacity-75">{{ job.category_counts[t.value] }}</span>
      </button>
    </div>

    <!-- Ordenar + Filtros -->
    <div v-if="tab !== 'summary'" class="flex items-center justify-between gap-2">
      <label class="relative flex min-h-11 min-w-0 items-center rounded-full border border-line bg-surface pr-9 pl-4 text-sm">
        <span class="shrink-0 text-muted">{{ tr('Ordenar por:') }}&nbsp;</span>
        <select v-model="sort" class="min-w-0 cursor-pointer appearance-none truncate bg-transparent font-bold outline-none" :aria-label="tr('Ordenar por')">
          <option v-for="(label, value) in SORT_LABELS" :key="value" :value="value">{{ label }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute right-3 size-4" aria-hidden="true" />
      </label>
      <button class="tap flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold" @click="filtersOpen = true">
        <SlidersHorizontal class="size-4" aria-hidden="true" /> {{ tr('Filtros') }}
        <span v-if="activeFilters" class="rounded-full bg-brand px-1.5 text-xs text-on-brand">{{ activeFilters }}</span>
      </button>
    </div>

    <div v-if="tab === 'accommodation'" class="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 no-scrollbar" role="group" :aria-label="tr('Tipo de hospedagem')">
      <button
        v-for="k in STAY_KINDS"
        :key="k.label"
        type="button"
        :aria-pressed="filters.kind === k.value"
        :class="['tap min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors',
                 filters.kind === k.value ? 'border-brand bg-brand-soft text-brand-soft-fg' : 'border-line bg-surface text-fg hover:bg-surface-2']"
        @click="filters.kind = k.value"
      >
        {{ k.label }}
      </button>
    </div>

    <SearchManualBus v-if="tab === 'transport' && job?.is_finished" :trip-id="tripId" @added="reloadOffers()" />

    <UiAsyncState :pending="(!job && !loadError) || loading" :error="loadError || offersError" skeleton="list" @retry="loadCurrent">
      <!-- Resumo -->
      <div v-if="tab === 'summary'" class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <ul class="space-y-4 pt-2">
          <li v-for="offer in summaryPicks" :key="offer.id">
            <OffersOfferRow :offer="offer" :destination="trip?.destination" @open="selected = offer" />
          </li>
          <li v-if="job?.is_finished && pendingCategories.length">
            <UiButton variant="outline" block :loading="fetchingCategories" @click="fetchCategories(pendingCategories)">{{ tr('Buscar restaurantes e passeios (não gasta outra pesquisa)') }}</UiButton>
          </li>
          <li v-if="!summaryPicks.length && job?.is_finished">
            <UiEmptyState :icon="SearchX" :title="tr('Nenhuma opção encontrada')" :text="tr('Tente pesquisar novamente ou ajuste a viagem.')" />
          </li>
        </ul>
        <aside v-if="trip" class="space-y-4 lg:sticky lg:top-24">
          <SearchBudgetPreview
            :trip="trip"
            :outbound="cheapest(transportKind, 'outbound')"
            :back="cheapest(transportKind, 'return')"
            :stay="offers.accommodation[0]"
          />
          <UiButton
            v-if="itineraries?.results.length"
            :to="`/roteiros/${itineraries.results[0]!.id}`"
            variant="cta"
            size="lg"
            block
            :icon-right="ArrowRight"
          >{{ tr('Ver meu roteiro') }}</UiButton>
          <UiButton v-else variant="cta" size="lg" block :icon="WandSparkles" :loading="generating" :disabled="!job?.offers_count" @click="generate()">
            {{ tr('Montar roteiro') }}
          </UiButton>
        </aside>
      </div>

      <!-- Categoria -->
      <template v-else>
        <SearchFlightPicks v-if="tab === 'transport' && visible.length" :offers="visible" class="pt-2" @open="selected = $event" />
        <ul v-if="visible.length" class="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-2">
          <li v-for="(offer, index) in visible" :key="offer.id" class="animate-rise" :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }">
            <OffersOfferRow :offer="offer" :destination="trip?.destination" @open="selected = offer" />
          </li>
        </ul>
        <div v-else-if="job?.is_finished && isPending(tab)" class="pt-2">
          <UiButton variant="outline" block :loading="fetchingCategories" @click="fetchCategories([tab as OfferCategory])">{{ tr('Buscar nesta categoria (não gasta outra pesquisa)') }}</UiButton>
        </div>
        <UiEmptyState
          v-else
          :icon="SearchX"
          :title="job?.is_finished ? tr('Nenhuma opção por aqui') : tr('Buscando nesta categoria…')"
          :text="job?.is_finished ? tr('Ajuste os filtros ou pesquise novamente.') : tr('Os resultados aparecem assim que cada fonte responder.')"
        />
        <UiButton v-if="tab === 'accommodation' && job?.has_more_accommodations" variant="outline" block :loading="loadingMore" @click="loadMore()">
          {{ tr('Carregar mais hotéis e pousadas') }}
        </UiButton>
      </template>
    </UiAsyncState>

    <SearchFiltersSheet v-model="filters" v-model:open="filtersOpen" />
    <OffersOfferDetailSheet
      :offer="selected"
      :destination="trip?.destination"
      :itineraries="itineraries?.results"
      :adding="adding"
      @close="selected = null"
      @removed="reloadOffers()"
      @add="(i, d) => selected && addToItinerary(selected, i, d)"
    />
  </div>
</template>
