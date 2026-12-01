<script setup lang="ts">
/** "Seu roteiro": hero com foto, abas Roteiro/Custos, dias coloridos, total e assistente (em breve). */
import { CalendarDays, Check, Coins, EllipsisVertical, Heart, Pencil, Share2, Trash2 } from '~/icons'
import type { ItineraryItem, ItineraryItemPatch } from '~/types'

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

useHead(() => ({ title: data.value?.itinerary.name ?? 'Roteiro' }))

const tab = ref<'roteiro' | 'custos'>(route.query.aba === 'custos' ? 'custos' : 'roteiro')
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
const { run: save } = useAction((patch: ItineraryItemPatch) => mutate(() => api.itineraries.updateItem(selected.value!.id, patch), 'Item atualizado.'), { notifyError: true })
const { run: remove } = useAction(async () => {
  const item = selected.value!
  const ok = await dialogs.confirm({ title: 'Remover este item?', message: `“${item.offer.title}” sai do roteiro e do orçamento.`, confirmLabel: 'Remover', danger: true })
  if (ok) await mutate(() => api.itineraries.removeItem(item.id), 'Item removido.')
}, { notifyError: true })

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
  notifications.notify('Roteiro salvo.')
}, { notifyError: true })
const { run: removeItinerary } = useAction(async () => {
  menuOpen.value = false
  const ok = await dialogs.confirm({ title: 'Excluir este roteiro?', message: 'Não é possível desfazer.', confirmLabel: 'Excluir roteiro', danger: true })
  if (!ok) return
  const tripId = data.value!.itinerary.trip
  await api.itineraries.remove(id)
  clearNuxtData(`trip-dashboard-${tripId}`)
  notifications.notify('Roteiro excluído.', 'info')
  await navigateTo(`/viagens/${tripId}`)
}, { notifyError: true })

const { run: share } = useShare()
function shareItinerary() {
  if (!data.value) return
  const { itinerary, trip } = data.value
  const lines = itinerary.days.map(d => `Dia ${d.number} (${formatShortDay(d.date)}): ${d.items.map(i => i.offer.title).join(', ') || 'livre'}`)
  void share(`${itinerary.name} — ${trip.destination}`, [...lines, '', `Custo estimado: ${formatMoneyShort(itinerary.summary.total)}`, `Planejado com ${BRAND.name}`].join('\n'))
}
</script>

<template>
  <UiAsyncState :pending="pending && !data" :error="error" skeleton="detail" @retry="refresh">
    <div v-if="data" class="space-y-4">
      <Teleport to="#topbar-actions" defer>
        <NuxtLink to="/favoritos" class="tap flex size-11 items-center justify-center rounded-xl" aria-label="Favoritos"><Heart class="size-6" aria-hidden="true" /></NuxtLink>
        <button class="tap flex size-11 items-center justify-center rounded-xl" aria-label="Mais opções" @click="menuOpen = true"><EllipsisVertical class="size-6" aria-hidden="true" /></button>
      </Teleport>

      <!-- Hero -->
      <MediaHeroBanner :destination="data.trip.destination" scene="lighthouse" size="compact" class="md:min-h-56!">
        <div class="flex flex-wrap items-end justify-between gap-3 pt-6 pb-8 md:pt-0 md:pb-0">
          <div>
            <h1 class="font-display text-[2.1rem] leading-tight font-extrabold md:text-4xl">Seu roteiro</h1>
            <p class="font-semibold text-white/95">{{ data.trip.destination }} • {{ pluralize(data.itinerary.days.length, 'dia') }} / {{ pluralize(data.trip.nights, 'noite') }}</p>
            <p class="text-sm text-white/80">{{ data.itinerary.name }}</p>
          </div>
          <div class="hidden gap-2 md:flex">
            <UiButton variant="light" size="sm" :icon="Share2" @click="shareItinerary">Compartilhar</UiButton>
            <UiButton variant="light" size="sm" :icon="Pencil" @click="startRename">Renomear</UiButton>
            <UiButton variant="light" size="sm" :icon="Trash2" @click="removeItinerary()">Excluir</UiButton>
          </div>
        </div>
      </MediaHeroBanner>

      <!-- Abas -->
      <div class="relative z-10 -mt-8 grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1.5 shadow-card md:mx-auto md:mt-0 md:max-w-md" role="tablist">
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

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <!-- Roteiro -->
        <div v-show="tab === 'roteiro'" class="space-y-3 lg:block!">
          <ItinerariesDayAccordion
            v-for="day in data.itinerary.days"
            :key="day.id"
            :day="day"
            :add-href="searchHref"
            @select="item => (selected = item)"
          />
        </div>

        <!-- Custos e resumo (no computador fica sempre visível ao lado) -->
        <aside :class="['space-y-4 lg:sticky lg:top-24 lg:block!', tab === 'custos' ? 'block' : 'hidden']">
          <DashboardCostSummary :trip="data.trip" :summary="data.itinerary.summary" :results-link="`${searchHref}?aba=accommodation&ordem=price`" />
          <ItinerariesAlertsList :alerts="data.itinerary.alerts" />
        </aside>
      </div>

      <!-- Total + assistente (modelo) -->
      <div class="grid grid-cols-2 gap-3 lg:max-w-[calc(100%-24.25rem)]">
        <div class="rounded-(--radius-card) border border-brand/15 bg-brand-soft p-4">
          <Coins class="size-7 text-brand" aria-hidden="true" />
          <p class="mt-1 font-display font-extrabold text-brand-soft-fg">Custo estimado total</p>
          <p class="font-display text-3xl leading-tight font-extrabold text-navy-2 dark:text-brand">{{ formatMoneyShort(data.itinerary.summary.total, data.itinerary.summary.currency) }}</p>
          <p class="text-xs text-muted">Por pessoa: {{ formatMoneyShort(data.itinerary.summary.per_person) }} • {{ pluralize(data.itinerary.days.length, 'dia') }} / {{ pluralize(data.trip.nights, 'noite') }}</p>
        </div>
        <ItinerariesAssistantTeaser />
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

      <UiSheet v-model="menuOpen" title="Roteiro">
        <div class="grid gap-2">
          <UiButton variant="secondary" :icon="Share2" block @click="menuOpen = false; shareItinerary()">Compartilhar roteiro</UiButton>
          <UiButton variant="secondary" :icon="Pencil" block @click="startRename">Renomear</UiButton>
          <UiButton variant="danger" :icon="Trash2" block @click="removeItinerary()">Excluir roteiro</UiButton>
        </div>
      </UiSheet>

      <UiSheet v-model="renaming" title="Renomear roteiro">
        <form class="space-y-4" @submit.prevent="rename()">
          <label for="itinerary-name" class="field-label">Nome</label>
          <input id="itinerary-name" v-model.trim="name" maxlength="120" required class="field-control">
          <UiButton type="submit" block :loading="savingName" :icon="Check">Salvar</UiButton>
        </form>
      </UiSheet>
    </div>
  </UiAsyncState>
</template>
