<script setup lang="ts">
import { t } from '~/i18n'
/**
 * "Compare o transporte": avião x ônibus com preço a partir de (ida + volta, total do grupo),
 * duração aproximada e selos "Mais rápido" / "Mais econômico" calculados dos dados reais.
 */
import { Bus, Clock, Plane, Route } from '~/icons'
import type { Offer } from '~/types'

const props = defineProps<{ offers: Offer[], tripId: number, jobId?: number }>()

interface Mode { kind: 'flight' | 'bus', label: string, icon: typeof Plane, cta: string, price: number | null, duration: number | null, legs: number }

function cheapest(kind: string, direction: string) {
  return props.offers
    .filter(o => o.kind === kind && o.direction === direction && o.estimated_total != null)
    .sort((a, b) => Number(a.estimated_total) - Number(b.estimated_total))[0]
}

const modes = computed<Mode[]>(() => {
  const list: Mode[] = []
  for (const [kind, label, icon, cta] of [['flight', t('Avião'), Plane, t('Ver voos')], ['bus', t('Ônibus'), Bus, t('Ver passagens')]] as const) {
    const out = cheapest(kind, 'outbound')
    const back = cheapest(kind, 'return')
    if (!out && !back) continue
    const durations = props.offers.filter(o => o.kind === kind && o.duration_minutes).map(o => o.duration_minutes!)
    list.push({
      kind, label, icon, cta,
      price: (out ? Number(out.estimated_total) : 0) + (back ? Number(back.estimated_total) : 0) || null,
      duration: durations.length ? Math.min(...durations) : null,
      legs: (out ? 1 : 0) + (back ? 1 : 0),
    })
  }
  return list
})

const fastest = computed(() => [...modes.value].filter(m => m.duration).sort((a, b) => a.duration! - b.duration!)[0]?.kind)
const cheapestMode = computed(() => [...modes.value].filter(m => m.price).sort((a, b) => a.price! - b.price!)[0]?.kind)
const resultsLink = (kind: string) => ({ path: `/viagens/${props.tripId}/pesquisa`, query: { ...(props.jobId ? { pesquisa: props.jobId } : {}), aba: 'transport', meio: kind } })
</script>

<template>
  <DashboardSection :icon="Route" icon-class="text-brand" :title="t('Compare o transporte')" :subtitle="t('Veja as melhores opções de avião e ônibus para a sua viagem.')">
    <div v-if="modes.length" class="grid grid-cols-2 gap-3">
      <div v-for="mode in modes" :key="mode.kind" class="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-3.5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-1">
          <p class="flex items-center gap-2 font-display text-lg font-extrabold">
            <component :is="mode.icon" class="size-6 text-brand" aria-hidden="true" /> {{ mode.label }}
          </p>
          <span v-if="mode.kind === fastest && modes.length > 1" class="rounded-full bg-go-soft px-1.5 py-0.5 text-[0.62rem] leading-tight font-bold text-go-soft-fg">{{ t('Mais rápido') }}</span>
          <span v-else-if="mode.kind === cheapestMode && modes.length > 1" class="rounded-full bg-go-soft px-1.5 py-0.5 text-[0.62rem] leading-tight font-bold text-go-soft-fg">{{ t('Mais econômico') }}</span>
        </div>
        <p class="mt-3 text-sm text-muted">{{ t('A partir de') }}</p>
        <p class="font-display text-2xl leading-tight font-extrabold text-go">{{ formatMoneyShort(mode.price) }}</p>
        <p class="text-xs text-muted">{{ t('{a}, total do grupo', { a: mode.legs === 2 ? t('ida e volta') : t('um trecho') }) }}</p>
        <p v-if="mode.duration" class="mt-1 flex items-center gap-1.5 text-sm"><Clock class="size-4 text-muted" aria-hidden="true" /> ≈ {{ formatDuration(mode.duration) }}</p>
        <UiButton :to="resultsLink(mode.kind)" variant="outline" size="sm" block class="mt-3">{{ mode.cta }}</UiButton>
      </div>
    </div>
    <p v-else class="text-sm text-muted">{{ t('Pesquise a viagem para comparar avião e ônibus.') }}</p>
  </DashboardSection>
</template>
