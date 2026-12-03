<script setup lang="ts">
import { t as tr } from '~/i18n'
/** "Seu roteiro": hero com foto, abas Roteiro/Custos, dias coloridos, total e assistente de IA. */
import { CalendarDays, Check, Coins, EllipsisVertical, Heart, List, Map as MapIcon, Pencil, Share2, Trash2 } from '~/icons'
import type { ItineraryItem, ItineraryItemPatch } from '~/types'
import type { MapStop } from '~/types/map'

definePageMeta({ middleware: 'auth', topBar: 'overlay', back: '/viagens' })

const api = useApi()
const route = useRoute()
const notifications = useNotificationsStore()
const dialogs = useDialogsStore()
const id = Number(route.params.id)

const { data, pending, error, refresh } = useAsyncData(`itinerary-${id}`, async () => {
  const itinerary = await api.itineraries.get(id)
  const trip = await api.trips.get(itinerary.trip)
  return { itinerary, trip }
}, { server: false })

useHead(() => ({ title: data.value?.itinerary.name ?? tr('Roteiro') }))

const tab = ref<'roteiro' | 'custos'>(route.query.aba === 'custos' ? 'custos' : 'roteiro')
// Link "Ver custos detalhados": no celular abre a aba Custos; no computador rola até o resumo e o destaca por instantes.
const highlightCosts = ref(false)
watch(() => data.value?.itinerary.id, async (loaded) => {
  if (!loaded || route.query.aba !== 'custos' || !window.matchMedia('(min-width: 1024px)').matches) return
  await nextTick()
  document.getElementById('custos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  highlightCosts.value = true
  window.setTimeout(() => (highlightCosts.value = false), 2500)
}, { immediate: true })
// ---- mapa ----
const view = ref<'lista' | 'mapa'>('lista')
const mapDay = ref<number | 'all'>('all')
const mapSelectedId = ref<number | null>(null)
const allStops = computed<MapStop[]>(() => {
  let label = 0
  return (data.value?.itinerary.days ?? []).flatMap(day => day.items.flatMap((item) => {
    if (item.offer.latitude == null || item.offer.longitude == null) return []
    const lat = Number(item.offer.latitude)
    const lng = Number(item.offer.longitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return []
    return [{ id: item.id, lat, lng, title: item.offer.title, label: ++label, day: day.number }]
  }))
})
const mapStops = computed(() => (mapDay.value === 'all' ? allStops.value : allStops.value.filter(s => s.day === mapDay.value)))
const itemsById = computed(() => new Map((data.value?.itinerary.days ?? []).flatMap(d => d.items).map(i => [i.id, i])))
const mapSelected = computed(() => {
  const stop = mapStops.value.find(s => s.id === mapSelectedId.value)
  const item = stop && itemsById.value.get(stop.id)
  if (!stop || !item) return null
  const index = mapStops.value.indexOf(stop)
  const previous = index > 0 && mapStops.value[index - 1]!.day === stop.day ? mapStops.value[index - 1]! : null
  return { stop, item, distance: previous ? distanceKm(previous, stop) : null }
})
const missingCoordinates = computed(() => (data.value?.itinerary.days.reduce((n, d) => n + d.items.length, 0) ?? 0) - allStops.value.length)
function distanceKm(a: { lat: number, lng: number }, b: { lat: number, lng: number }) {
  const rad = (v: number) => (v * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
const formatDistance = (km: number) => (km < 1 ? `${Math.max(10, Math.round(km * 100) * 10)} m` : `${km.toFixed(1).replace('.', ',')} km`)

const searchHref = computed(() => (data.value ? `/viagens/${data.value.trip.id}/pesquisa` : '#'))
const dayRefs = computed(() => data.value?.itinerary.days.map(({ id, number, date }) => ({ id, number, date })) ?? [])

// ---- ações de item ----
const selected = ref<ItineraryItem | null>(null)
const selectedDayItems = computed(() =>
  data.value?.itinerary.days.find(d => d.items.some(i => i.id === selected.value?.id))?.items ?? [],
)
const busy = ref(false)
async function mutate(action: () => Promise<unknown>, message?: string, close = true) {
  busy.value = true
  try {
    await action()
    clearNuxtData(`trip-dashboard-${data.value!.itinerary.trip}`)
    await refresh()
    if (message) notifications.notify(message)
    if (close) selected.value = null
    else if (selected.value) {
      // mantém o painel aberto com o item atualizado
      const currentId = selected.value.id
      selected.value = data.value?.itinerary.days.flatMap(d => d.items).find(i => i.id === currentId) ?? null
    }
  }
  finally {
    busy.value = false
  }
}
const { run: move } = useAction((direction: 'up' | 'down') => mutate(() => api.itineraries.moveItem(selected.value!.id, direction), undefined, false), { notifyError: true })
const { run: save } = useAction((patch: ItineraryItemPatch) => mutate(() => api.itineraries.updateItem(selected.value!.id, patch), tr('Item atualizado.')), { notifyError: true })
const { run: remove } = useAction(async () => {
  const item = selected.value!
  const ok = await dialogs.confirm({ title: tr('Remover este item?'), message: tr('“{a}” sai do roteiro e do orçamento.', { a: item.offer.title }), confirmLabel: tr('Remover'), danger: true })
  if (ok) await mutate(() => api.itineraries.removeItem(item.id), tr('Item removido.'))
}, { notifyError: true })

const { run: reloadItinerary } = useAction(() => mutate(async () => {}, undefined, false), { notifyError: true })

// ---- roteiro ----
const menuOpen = ref(false)
const renaming = ref(false)
const name = ref('')
function startRename() {
  name.value = data.value?.itinerary.name ?? ''
  menuOpen.value = false
  renaming.value = true
}
const { run: rename, pending: savingName } = useAction(async () => {
  await api.itineraries.rename(id, name.value)
  clearNuxtData(`trip-dashboard-${data.value!.itinerary.trip}`)
  await refresh()
  renaming.value = false
  notifications.notify(tr('Roteiro salvo.'))
}, { notifyError: true })
const { run: removeItinerary } = useAction(async () => {
  menuOpen.value = false
  const ok = await dialogs.confirm({ title: tr('Excluir este roteiro?'), message: tr('Não é possível desfazer.'), confirmLabel: tr('Excluir roteiro'), danger: true })
  if (!ok) return
  const tripId = data.value!.itinerary.trip
  await api.itineraries.remove(id)
  clearNuxtData(`trip-dashboard-${tripId}`)
  notifications.notify(tr('Roteiro excluído.'), 'info')
  await navigateTo(`/viagens/${tripId}`)
}, { notifyError: true })

const { run: share } = useShare()
const { run: shareItinerary } = useAction(async () => {
  if (!data.value) return
  const { itinerary, trip } = data.value
  let url = itinerary.share_url
  if (!url) {
    const ok = await dialogs.confirm({
      title: tr('Criar link público?'),
      message: tr('Quem tiver o link vê o destino, as datas, os itens e o custo estimado. Seu nome, origem, orçamento e observações não aparecem.'),
      confirmLabel: tr('Criar link'),
    })
    if (!ok) return
    url = (await api.itineraries.share(id)).share_url
    await refresh()
  }
  await share(`${itinerary.name} — ${trip.destination}`, tr('Meu roteiro para {a}, planejado com {b}.', { a: trip.destination, b: BRAND.name }), url)
}, { notifyError: true })
const { run: unshare } = useAction(async () => {
  menuOpen.value = false
  await api.itineraries.unshare(id)
  await refresh()
  notifications.notify(tr('Link público desativado.'), 'info')
}, { notifyError: true })
</script>

<template>
  <UiAsyncState :pending="pending && !data" :error="error" skeleton="detail" @retry="refresh">
    <div v-if="data" class="space-y-4">
      <Teleport to="#topbar-actions" defer>
        <NuxtLink to="/favoritos" class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="tr('Favoritos')"><Heart class="size-6" aria-hidden="true" /></NuxtLink>
        <button class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="tr('Mais opções')" @click="menuOpen = true"><EllipsisVertical class="size-6" aria-hidden="true" /></button>
      </Teleport>

      <!-- Hero -->
      <MediaHeroBanner :destination="data.trip.destination" scene="lighthouse" size="compact" class="md:min-h-56!">
        <div class="flex flex-wrap items-end justify-between gap-3 pt-6 pb-8 md:pt-0 md:pb-0">
          <div>
            <h1 class="font-display text-[2.1rem] leading-tight font-extrabold md:text-4xl">{{ tr('Seu roteiro') }}</h1>
            <p class="font-semibold text-white/95">{{ data.trip.destination }} • {{ pluralize(data.itinerary.days.length, tr('dia')) }} / {{ pluralize(data.trip.nights, tr('noite')) }}</p>
            <p class="text-sm text-white/80">{{ data.itinerary.name }}</p>
          </div>
          <div class="hidden gap-2 md:flex">
            <UiButton variant="light" size="sm" :icon="Share2" @click="shareItinerary()">{{ tr('Compartilhar') }}</UiButton>
            <UiButton variant="light" size="sm" :icon="Pencil" @click="startRename">{{ tr('Renomear') }}</UiButton>
            <UiButton variant="light" size="sm" :icon="Trash2" @click="removeItinerary()">{{ tr('Excluir') }}</UiButton>
          </div>
        </div>
      </MediaHeroBanner>

      <!-- Abas (celular e tablet). No computador roteiro e custos aparecem lado a lado, então não há o que alternar. -->
      <div class="relative z-10 -mt-8 grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1.5 shadow-card md:mx-auto md:mt-0 md:max-w-md lg:hidden" role="tablist" :aria-label="tr('Roteiro ou custos')">
        <button
          v-for="t in ([['roteiro', 'Roteiro', CalendarDays], ['custos', 'Custos', Coins]] as const)"
          :key="t[0]"
          role="tab"
          :aria-selected="tab === t[0]"
          :class="['tap flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold', tab === t[0] ? 'bg-brand text-on-brand shadow-md' : 'text-fg hover:bg-surface-2']"
          @click="tab = t[0]"
        >
          <component :is="t[2]" class="size-5" aria-hidden="true" /> {{ t[1] }}
        </button>
      </div>

      <!-- Mapa / Lista (celular e tablet; no computador os dois aparecem lado a lado) -->
      <div v-show="tab === 'roteiro'" class="flex justify-center lg:hidden">
        <div class="grid w-full max-w-xs grid-cols-2 gap-1 rounded-full bg-surface-2 p-1" role="tablist" :aria-label="tr('Visualização do roteiro')">
          <button
            v-for="v in ([['mapa', 'Mapa', MapIcon], ['lista', 'Lista', List]] as const)"
            :key="v[0]"
            role="tab"
            :aria-selected="view === v[0]"
            :class="['tap flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-bold', view === v[0] ? 'bg-brand text-on-brand shadow' : 'text-fg']"
            @click="view = v[0]"
          >
            <component :is="v[2]" class="size-4" aria-hidden="true" /> {{ v[1] }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,40rem)]">
        <!-- Roteiro -->
        <div v-show="tab === 'roteiro' && view === 'lista'" class="space-y-3 lg:block!">
          <ItinerariesDayAccordion
            v-for="day in data.itinerary.days"
            :key="day.id"
            :day="day"
            :add-href="searchHref"
            @select="item => (selected = item)"
          />
        </div>

        <!-- Custos e resumo (no computador fica sempre visível ao lado) -->
        <aside :class="['space-y-4 lg:sticky lg:top-24 lg:block!', tab === 'custos' || (tab === 'roteiro' && view === 'mapa') ? 'block' : 'hidden']">
          <ItinerariesMapPanel
            :class="[tab === 'roteiro' && view === 'mapa' ? 'block' : 'hidden', 'lg:block!']"
            :stops="mapStops"
            :selected="mapSelected"
            :days="data.itinerary.days.map(d => d.number)"
            :day="mapDay"
            :missing="missingCoordinates"
            :distance-label="formatDistance"
            @select="mapSelectedId = $event"
            @day="mapDay = $event"
            @details="item => (selected = item)"
          />
          <DashboardCostSummary id="custos" :class="[tab === 'custos' ? 'block' : 'hidden lg:block', 'scroll-mt-24 transition-shadow duration-500', highlightCosts && 'ring-4 ring-go/40']" :trip="data.trip" :summary="data.itinerary.summary" :results-link="`${searchHref}?aba=accommodation&ordem=price`" />
          <ItinerariesAlertsList :alerts="data.itinerary.alerts" />
        </aside>
      </div>

      <!-- Total + assistente de IA -->
      <div class="space-y-3 lg:max-w-[calc(100%-24.25rem)]">
        <div class="rounded-(--radius-card) border border-brand/15 bg-brand-soft p-4">
          <Coins class="size-7 text-brand" aria-hidden="true" />
          <p class="mt-1 font-display font-extrabold text-brand-soft-fg">{{ tr('Custo estimado total') }}</p>
          <p class="font-display text-3xl leading-tight font-extrabold text-navy-2 dark:text-brand">{{ formatMoneyShort(data.itinerary.summary.total, data.itinerary.summary.currency) }}</p>
          <p class="text-xs text-muted">{{ tr('Por pessoa: {a} • {b} / {c}', { a: formatMoneyShort(data.itinerary.summary.per_person), b: pluralize(data.itinerary.days.length, tr('dia')), c: pluralize(data.trip.nights, tr('noite')) }) }}</p>
        </div>
        <ItinerariesAiAssistant :itinerary-id="id" @applied="reloadItinerary()" />
      </div>

      <ItinerariesItemActionsSheet
        :item="selected"
        :days="dayRefs"
        :day-items="selectedDayItems"
        :destination="data.trip.destination"
        :busy="busy"
        @close="selected = null"
        @move="move"
        @remove="remove()"
        @save="save"
      />

      <UiSheet v-model="menuOpen" :title="tr('Roteiro')">
        <div class="grid gap-2">
          <UiButton variant="secondary" :icon="Share2" block @click="menuOpen = false; shareItinerary()">{{ tr('Compartilhar roteiro') }}</UiButton>
          <UiButton v-if="data.itinerary.share_url" variant="secondary" block @click="unshare()">{{ tr('Desativar link público') }}</UiButton>
          <UiButton variant="secondary" :icon="Pencil" block @click="startRename">{{ tr('Renomear') }}</UiButton>
          <UiButton variant="danger" :icon="Trash2" block @click="removeItinerary()">{{ tr('Excluir roteiro') }}</UiButton>
        </div>
      </UiSheet>

      <UiSheet v-model="renaming" :title="tr('Renomear roteiro')">
        <form class="space-y-4" @submit.prevent="rename()">
          <label for="itinerary-name" class="field-label">{{ tr('Nome') }}</label>
          <input id="itinerary-name" v-model.trim="name" maxlength="120" required class="field-control">
          <UiButton type="submit" block :loading="savingName" :icon="Check">{{ tr('Salvar') }}</UiButton>
        </form>
      </UiSheet>
    </div>
  </UiAsyncState>
</template>
