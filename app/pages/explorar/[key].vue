<script setup lang="ts">
import { t as tr } from '~/i18n'
/** Detalhes de um destino: foto em destaque, sobre e o que a pesquisa compara em cada categoria. */
import { ArrowLeft, BedDouble, Camera, MapPin, Route, Share2, Sparkles, UtensilsCrossed } from '~/icons'

definePageMeta({ topBar: 'overlay', back: '/explorar' })

const route = useRoute()
const destination = DESTINATIONS.find(d => d.key === route.params.key)
if (!destination) throw createError({ statusCode: 404, statusMessage: tr('Destino não encontrado'), fatal: true })

useSeoMeta({
  title: `${destination.name} – ${destination.state}`,
  description: tr('{a} Planeje sua viagem para {b} e compare transporte, hospedagem, restaurantes e passeios.', { a: destination.text, b: destination.name }),
})

const label = `${destination.name} – ${destination.state}`
const planLink = { path: '/viagens/nova', query: { destino: `${destination.name} (${destination.state})` } }

const tabs = [
  { value: 'about', label: tr('Sobre'), icon: MapPin },
  { value: 'attractions', label: tr('Atrações'), icon: Camera, text: tr('Atrações e passeios da cidade, com horários de funcionamento e valores quando o fornecedor informa.') },
  { value: 'stays', label: tr('Hotéis'), icon: BedDouble, text: tr('Hotéis e pousadas com diária, total da estadia, avaliação e os preços de cada site de reserva.') },
  { value: 'food', label: tr('Restaurantes'), icon: UtensilsCrossed, text: tr('Restaurantes por tipo de comida, avaliação e faixa de preço, quando disponíveis.') },
  { value: 'tours', label: tr('Passeios'), icon: Route, text: tr('Passeios gratuitos e pagos para encaixar no roteiro de cada dia.') },
] as const
type TabKey = (typeof tabs)[number]['value']
const tab = ref<TabKey>('about')
const current = computed(() => tabs.find(t => t.value === tab.value)!)

const { run: share } = useShare()
const shareDestination = () => share(label, `${destination.text}\n${tr('Planeje sua viagem com {a}.', { a: BRAND.name })}`)
</script>

<template>
  <div v-if="destination" class="space-y-6">
    <MediaHeroBanner :destination="destination.name" scene="city" size="compact" class="md:min-h-72!">
      <div class="flex min-h-40 flex-col justify-end pb-9 md:pb-2">
        <NuxtLink to="/explorar" class="mb-4 hidden items-center gap-1.5 text-sm font-bold text-white/90 hover:underline md:inline-flex">
          <ArrowLeft class="size-4" aria-hidden="true" /> {{ tr('Explorar destinos') }}
        </NuxtLink>
        <h1 class="font-display text-4xl leading-tight font-extrabold md:text-5xl">{{ label }}</h1>
        <p class="mt-1 max-w-xl text-lg text-white/95">{{ destination.text }}</p>
        <p class="mt-1 text-sm font-semibold text-white/80">{{ destination.region }}</p>
      </div>
    </MediaHeroBanner>

    <Teleport to="#topbar-actions" defer>
      <button class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="tr('Compartilhar destino')" @click="shareDestination()">
        <Share2 class="size-6" aria-hidden="true" />
      </button>
    </Teleport>

    <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section class="card relative z-10 -mt-14 space-y-5 p-5 md:mt-0 md:p-6" :aria-label="tr('Sobre o destino')">
        <div class="-mx-1 overflow-x-auto px-1 no-scrollbar" role="tablist" :aria-label="tr('Seções do destino')">
          <div class="flex w-max gap-2">
            <button
              v-for="t in tabs"
              :id="`tab-${t.value}`"
              :key="t.value"
              role="tab"
              :aria-selected="tab === t.value"
              :aria-controls="`panel-${t.value}`"
              :class="['tap min-h-11 shrink-0 rounded-full px-4 text-sm font-bold transition-colors', tab === t.value ? 'bg-brand text-on-brand' : 'bg-surface-2 text-fg hover:bg-brand-soft']"
              @click="tab = t.value"
            >{{ t.label }}</button>
          </div>
        </div>

        <div :id="`panel-${tab}`" role="tabpanel" :aria-labelledby="`tab-${tab}`" class="space-y-4">
          <template v-if="tab === 'about'">
            <p class="leading-relaxed">{{ destination.text }}</p>
            <ul class="flex flex-wrap gap-2" :aria-label="tr('Temas do destino')">
              <li v-for="i in destination.interests" :key="i" class="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand-soft-fg">{{ INTEREST_LABELS[i] }}</li>
            </ul>
            <p class="text-sm text-muted">{{ tr('Preços, horários e avaliações aparecem quando você pesquisa a sua viagem, sempre com a fonte e a data da consulta.') }}</p>
          </template>
          <template v-else>
            <p class="leading-relaxed">{{ (current as { text: string }).text }}</p>
            <p class="text-sm text-muted">{{ tr('Ao planejar a viagem para {a}, a pesquisa compara essas opções nos fornecedores ativos.', { a: destination.name }) }}</p>
          </template>
        </div>
      </section>

      <aside class="card space-y-3 p-5 lg:sticky lg:top-24">
        <h2 class="font-display text-lg font-extrabold">{{ tr('Planeje sua viagem') }}</h2>
        <p class="text-sm text-muted">{{ tr('Informe datas, viajantes e orçamento e monte um roteiro para {a}.', { a: destination.name }) }}</p>
        <UiButton :to="planLink" variant="go" size="lg" block :icon="Sparkles">{{ tr('Planejar viagem para {a}', { a: destination.name }) }}</UiButton>
      </aside>
    </div>
  </div>
</template>
