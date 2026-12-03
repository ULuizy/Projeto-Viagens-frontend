<script setup lang="ts">
import { t } from '~/i18n'
/**
 * "Resumo de custos (estimado)": linhas por categoria com ícone, total em faixa verde e
 * aviso de orçamento (acima/dentro), tudo calculado pelo backend no roteiro.
 */
import { ArrowRight, Coins, Info } from '~/icons'
import type { CostSummary, OfferCategory, Trip } from '~/types'

const props = defineProps<{ trip: Trip, summary: CostSummary | null, itineraryId?: number, resultsLink: string }>()

const rows = computed(() => {
  if (!props.summary) return []
  const nights = props.trip.nights
  const labels: Record<OfferCategory, string> = {
    transport: t('Transporte (ida e volta)'),
    accommodation: t('Hospedagem ({a})', { a: pluralize(nights, t('diária')) }),
    restaurant: t('Alimentação'),
    attraction: t('Passeios e ingressos'),
  }
  return (Object.entries(props.summary.by_category) as [OfferCategory, string][]).map(([category, value]) => ({
    category, value, label: labels[category], meta: CATEGORY_META[category],
  }))
})
const overPercent = computed(() => {
  if (!props.summary || !props.summary.over_budget) return 0
  return Math.round(((Number(props.summary.total) - Number(props.summary.budget)) / Number(props.summary.budget)) * 100)
})
</script>

<template>
  <DashboardSection :icon="Coins" icon-class="text-go" :title="t('Resumo de custos')" :subtitle="t('Viagem para {a} ({b})', { a: trip.destination, b: pluralize(trip.nights + 1, t('dia')) })" class="bg-go-soft/30">
    <template #title>{{ t('Resumo de custos') }} <span class="text-base font-semibold text-muted">{{ t('(estimado)') }}</span></template>
    <template v-if="summary">
      <ul class="divide-y divide-line/70 text-sm">
        <li v-for="row in rows" :key="row.category" class="flex items-center gap-2.5 py-2">
          <component :is="row.meta.icon" :class="['size-5 shrink-0', row.meta.text]" aria-hidden="true" />
          <span class="flex-1">{{ row.label }}</span>
          <span class="font-bold tabular-nums">{{ formatMoneyShort(row.value, summary.currency) }}</span>
        </li>
      </ul>
      <div class="mt-3 flex items-center justify-between rounded-xl bg-go-soft px-4 py-3 text-go-soft-fg">
        <span class="font-display text-lg font-extrabold">{{ t('Total estimado da viagem') }}</span>
        <span class="font-display text-2xl font-extrabold tabular-nums">{{ formatMoneyShort(summary.total, summary.currency) }}</span>
      </div>
      <p class="mt-3 flex items-start gap-1.5 text-sm">
        <Info class="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
        <span v-if="summary.over_budget">{{ t('Fica {a}% acima do seu orçamento ({b}).', { a: overPercent, b: formatMoneyShort(summary.budget) }) }}</span>
        <span v-else>{{ t('Dentro do orçamento: sobram') }} <strong class="text-go">{{ formatMoneyShort(summary.balance) }}</strong>.</span>
      </p>
      <p v-if="!summary.is_complete" class="mt-1 text-xs font-semibold text-warning">{{ t('Alguns itens sem preço conhecido não entram no total.') }}</p>
      <NuxtLink v-if="summary.over_budget" :to="resultsLink" class="mt-1 inline-flex items-center gap-1 text-sm font-bold text-go hover:underline">
        {{ t('Ver sugestões para economizar') }} <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
      <NuxtLink v-else-if="itineraryId" :to="`/roteiros/${itineraryId}?aba=custos`" class="mt-1 inline-flex items-center gap-1 text-sm font-bold text-go hover:underline">
        {{ t('Ver custos detalhados') }} <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
    </template>
    <p v-else class="text-sm text-muted">{{ t('Os custos aparecem aqui quando você montar o roteiro.') }}</p>
  </DashboardSection>
</template>
