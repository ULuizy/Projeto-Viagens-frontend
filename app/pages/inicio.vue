<script setup lang="ts">
import { t as tr } from '~/i18n'
/**
 * Início: planejar (hero com a busca), retomar a próxima viagem (um cartão com o próximo passo) e se inspirar.
 * O painel completo da viagem fica em /viagens/[id]; aqui só há um resumo, para as duas telas não se repetirem.
 */
import { ArrowRight, BadgeCheck, Flame, Map as MapIcon, Sparkles, Wallet } from '~/icons'
import type { Interest, Trip } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'overlay' })
useHead({ title: tr('Início') })

const auth = useAuthStore()
const api = useApi()
const { data: trips, pending } = useAsyncData('home-trips', () => api.trips.list(), { server: false })

const today = new Date().toISOString().slice(0, 10)
/** Próxima viagem (a mais próxima a partir de hoje) ou, se não houver, a mais recente. */
const sorted = computed<Trip[]>(() => {
  const list = trips.value?.results ?? []
  const upcoming = list.filter(t => t.end_date >= today).sort((a, b) => a.start_date.localeCompare(b.start_date))
  const past = list.filter(t => t.end_date < today).sort((a, b) => b.start_date.localeCompare(a.start_date))
  return [...upcoming, ...past]
})
const nextTrip = computed(() => sorted.value[0])
const otherTrips = computed(() => sorted.value.slice(1, 4))
const firstName = computed(() => {
  const name = auth.user?.username ?? ''
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : ''
})

// Inspire-se: filtro por interesse (só os que existem nos destinos).
const interest = ref<'all' | Interest>('all')
const interestOptions = computed(() => [
  { value: 'all' as const, label: tr('Todos') },
  ...INTEREST_OPTIONS.filter(o => DESTINATIONS.some(d => d.interests.includes(o.value))).slice(0, 6),
])
const inspiration = computed(() => {
  const chosen = interest.value
  return (chosen === 'all' ? DESTINATIONS : DESTINATIONS.filter(d => d.interests.includes(chosen))).slice(0, 8)
})

const benefits = [
  { icon: BadgeCheck, title: tr('Preços com fonte e data'), text: tr('Voos e hospedagens de fornecedores reais. O que é estimativa ou demonstração vem sempre sinalizado.') },
  { icon: Wallet, title: tr('Orçamento sob controle'), text: tr('Custo total, por pessoa e saldo atualizados a cada item. Valor desconhecido nunca vira zero.') },
  { icon: MapIcon, title: tr('Roteiro com mapa e IA'), text: tr('Dias organizados no mapa e sugestões da IA para personalizar, sem mudar nada sem você.') },
]
</script>

<template>
  <div class="space-y-9 md:space-y-12">
    <PlannerHomeHero />

    <section aria-labelledby="continue" class="space-y-4">
      <div class="flex items-end justify-between gap-3">
        <div>
          <p v-if="firstName" class="text-sm font-semibold text-muted">{{ tr('Olá, {a}', { a: firstName }) }}</p>
          <h2 id="continue" class="font-display text-2xl font-extrabold md:text-3xl">{{ nextTrip ? tr('Continue de onde parou') : tr('Comece por aqui') }}</h2>
        </div>
        <NuxtLink v-if="trips?.count" to="/viagens" class="flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold whitespace-nowrap text-brand hover:underline">
          {{ tr('Minhas viagens') }} <ArrowRight class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div v-if="pending && !trips" class="h-64 animate-pulse rounded-(--radius-card) bg-surface-2" aria-hidden="true" />
      <TripsNextTripCard v-else-if="nextTrip" :trip="nextTrip" />
      <TripsGettingStarted v-else />

      <ul v-if="otherTrips.length" class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" :aria-label="tr('Outras viagens')">
        <li v-for="trip in otherTrips" :key="trip.id" class="min-w-0">
          <NuxtLink :to="`/viagens/${trip.id}`" class="card card-interactive flex items-center gap-3 p-2.5 pr-4">
            <MediaPicture :destination="trip.destination" :alt="tr('Foto de {a}', { a: trip.destination })" scene="city" class="size-14 shrink-0 rounded-xl" />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-display font-extrabold">{{ trip.destination }}</span>
              <span class="block truncate text-sm text-muted">{{ formatDateRange(trip.start_date, trip.end_date) }}</span>
            </span>
            <ArrowRight class="size-4 shrink-0 text-muted" aria-hidden="true" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section aria-labelledby="inspire-se" class="space-y-3">
      <UiSectionHeader id="inspire-se" :title="tr('Inspire-se')" :icon="Flame" to="/explorar" :link-label="tr('Ver todos os destinos')" />
      <UiFilterChips v-model="interest" :legend="tr('Filtrar destinos por interesse')" :options="interestOptions" />
      <div class="-mx-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:px-0">
        <div class="flex w-max snap-x gap-4 md:w-auto md:grid md:grid-cols-3 lg:grid-cols-4">
          <ExploreDestinationCard v-for="d in inspiration" :key="d.key" :destination="d" variant="tile" class="md:w-auto!" />
        </div>
      </div>
    </section>

    <section aria-labelledby="diferenciais" class="space-y-3">
      <h2 id="diferenciais" class="sr-only">{{ tr('Por que usar o {a}', { a: BRAND.name }) }}</h2>
      <ul class="grid gap-3 md:grid-cols-3">
        <li v-for="b in benefits" :key="b.title" class="flex gap-3.5 rounded-(--radius-card) border border-line bg-surface p-4">
          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-go-soft text-go"><component :is="b.icon" class="size-6" aria-hidden="true" /></span>
          <div>
            <p class="font-display font-extrabold">{{ b.title }}</p>
            <p class="mt-0.5 text-sm text-muted">{{ b.text }}</p>
          </div>
        </li>
      </ul>
      <NuxtLink to="/roteiro-inteligente" class="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand hover:underline">
        <Sparkles class="size-4" aria-hidden="true" /> {{ tr('Saiba como funciona o roteiro inteligente') }} <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
    </section>
  </div>
</template>
