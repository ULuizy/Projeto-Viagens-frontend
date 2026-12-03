<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Hospedagem: preço de cada site de reservas e botões de reserva dos parceiros.
 *
 * Regras de transparência:
 * - os preços vêm do Google Hotels (fonte e data informadas) e cada um aparece com o nome do SEU site;
 * - o preço ao lado do botão de um parceiro é sempre o desse parceiro, nunca o de outro site;
 * - botão de parceiro é link de afiliado e vem acompanhado do aviso de comissão;
 * - o TripRoteiro não vende nem reserva: a compra termina no site do parceiro.
 */
import { BadgeCheck, ExternalLink } from '~/icons'
import type { BookingLink, Offer, PriceComparison } from '~/types'

const props = defineProps<{ offer: Offer }>()

interface Row {
  source: string
  price: string | null
  freeCancellation: boolean
  cheapest: boolean
  link?: BookingLink
  url?: string
}

// A pesquisa quase nunca traz o preço por site: a comparação é consultada sob demanda (custa uma chamada à fonte).
const api = useApi()
const comparison = ref<PriceComparison | null>(null)
const { run: compare, pending: comparing, error: compareError } = useAction(async () => {
  const id = props.offer.id
  const result = await api.search.compare(id)
  if (id === props.offer.id) comparison.value = result
})
watch(() => props.offer.id, () => {
  comparison.value = null
  compareError.value = null
})
const canCompare = computed(() => props.offer.provider === 'serpapi_hotels' && !comparison.value)

const deals = computed(() => (comparison.value?.deals ?? props.offer.deals ?? []) as { source: string, rate_per_night: string, free_cancellation: boolean, url?: string }[])
const links = computed(() => comparison.value?.booking_links ?? props.offer.booking_links ?? [])
const consultedAt = computed(() => comparison.value?.retrieved_at ?? props.offer.retrieved_at)

// O site da oferta casa com o parceiro pelo nome que a fonte usou (`listed_source`), nunca por semelhança de texto.
const linkFor = (source: string) => links.value.find(l => l.listed_source === source)

const rows = computed<Row[]>(() => {
  // Ao lado do botão do parceiro vai o preço que a API liberou para ele (nulo = não exibir); os demais sites seguem informativos.
  const list: Row[] = deals.value.map((d) => {
    const link = linkFor(d.source)
    return {
      source: d.source,
      price: link ? link.price_per_night : d.rate_per_night,
      freeCancellation: link ? link.free_cancellation : d.free_cancellation,
      cheapest: false,
      link,
      url: d.url,
    }
  })
  const prices = list.filter(r => r.price !== null).map(r => Number(r.price))
  const lowest = prices.length > 1 ? Math.min(...prices) : null
  // Com algum preço oculto (linha do parceiro), a comparação fica incompleta: nenhum site é marcado como o mais barato.
  const complete = list.every(r => r.price !== null)
  for (const row of list) row.cheapest = complete && lowest !== null && Number(row.price) === lowest
  // Parceiro sem preço na fonte: aparece só com o botão, sem inventar valor.
  for (const link of links.value) {
    if (!list.some(r => r.link === link)) list.push({ source: link.label, price: null, freeCancellation: false, cheapest: false, link })
  }
  return list
})
const bookingLabel = (link: BookingLink) => t('{a} na {b}', { a: link.matches_property ? t('Reservar') : t('Consultar'), b: link.label })
const disclosure = computed(() => links.value[0]?.disclosure ?? '')
</script>

<template>
  <section v-if="rows.length || canCompare" class="space-y-3" :aria-label="t('Preços por site de reservas')">
    <div>
      <h3 class="font-display text-lg font-extrabold">{{ t('Compare os sites de reserva') }}</h3>
      <p class="text-xs text-muted">
        {{ t('Diária por quarto, consultada no Google Hotels em {a}. O valor final e as condições são os do site escolhido.', { a: formatDateTime(consultedAt) }) }}
      </p>
    </div>
    <template v-if="canCompare">
      <UiButton variant="outline" size="sm" block :loading="comparing" @click="compare()">{{ t('Comparar preços nos sites') }}</UiButton>
      <p v-if="compareError" class="text-sm text-danger" role="alert">{{ compareError.message }}</p>
    </template>
    <p v-else-if="comparison && !comparison.deals.length" class="text-sm text-muted">{{ t('A fonte não informou preços por site para esta hospedagem.') }}</p>
    <ul v-if="rows.length" class="divide-y divide-line overflow-hidden rounded-2xl border border-line">
      <li v-for="row in rows" :key="row.source" class="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-1.5 font-semibold">
            {{ row.source }}
            <UiBadge v-if="row.cheapest" tone="success" :icon="BadgeCheck">{{ t('Mais barata') }}</UiBadge>
            <UiBadge v-if="row.link" tone="brand">{{ t('Parceiro') }}</UiBadge>
          </p>
          <p v-if="row.freeCancellation" class="text-xs text-go-soft-fg">{{ t('Cancelamento grátis informado') }}</p>
        </div>
        <p class="text-right">
          <UiMoney :value="row.price" :currency="offer.currency" :unknown-label="t('Preço no site')" class="font-display text-lg font-extrabold" />
          <span v-if="row.price" class="block text-[0.7rem] leading-tight text-muted">{{ t('por diária') }}</span>
        </p>
        <UiButton
          v-if="row.link"
          :to="row.link.url"
          variant="go"
          size="sm"
          target="_blank"
          rel="sponsored noopener noreferrer nofollow"
          :icon-right="ExternalLink"
        >{{ bookingLabel(row.link) }}</UiButton>
        <UiButton
          v-else-if="row.url"
          :to="row.url"
          variant="secondary"
          size="sm"
          target="_blank"
          rel="noopener noreferrer nofollow"
          :icon-right="ExternalLink"
        >{{ t('Ver no site') }}</UiButton>
      </li>
    </ul>
    <p v-if="offer.stay_total" class="text-sm">
      {{ t('Menor total da estadia encontrado:') }} <strong><UiMoney :value="offer.stay_total" :currency="offer.currency" /></strong>
      <span class="text-xs text-muted"> {{ t('(pode variar por site e taxas)') }}</span>
    </p>
    <p v-if="disclosure" class="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">
      {{ t('{a} Os preços dos demais sites são apenas informativos; a reserva é concluída no site do parceiro. "Consultar" abre uma página do parceiro que pode não trazer o seu destino, datas e hóspedes: confira-os lá. Não há garantia de que a hospedagem esteja listada ou com o mesmo preço.', { a: disclosure }) }}
    </p>
  </section>
</template>
